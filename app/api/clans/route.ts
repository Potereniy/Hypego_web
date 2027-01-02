import {NextRequest,NextResponse} from 'next/server';
import {sql} from '../../../lib/db';
import {currentUserId} from '../../../lib/auth';
export const dynamic='force-dynamic';
const err=(m:string,s=400)=>NextResponse.json({error:m},{status:s});

// 5 ролей клана: участник < оператор < менеджер < заместитель < глава
const ORDER:Record<string,number>={member:0,operator:1,manager:2,deputy:3,leader:4};
const rk=(r?:string|null)=>ORDER[String(r)]??0;
// что может роль
const perms=(r:number)=>({
 kick:r>=1,          // оператор и выше: исключать тех, кто ниже рангом
 setRank:r>=2,       // менеджер и выше: менять роли тех, кто ниже рангом
 editText:r>=2,      // менеджер и выше: описание и девиз
 editLook:r>=3,      // заместитель и выше: аватарка, баннер, цвет, режим вступления
 editBase:r>=4,      // глава: название и тег
 transfer:r>=4,      // глава: передать клан
});
const noPerms=perms(-1);
// картинки клана хранятся только в нашем Vercel Blob
const blobUrl=(u:string):string|null=>{if(!u)return '';try{const x=new URL(u);return x.protocol==='https:'&&x.hostname.endsWith('.public.blob.vercel-storage.com')?u:null}catch{return null}};

let ready=false;
async function ensure(db:any){
 if(ready)return;
 await db`ALTER TABLE clan_members ADD COLUMN IF NOT EXISTS rank TEXT NOT NULL DEFAULT 'member'`;
 await db`ALTER TABLE clans ADD COLUMN IF NOT EXISTS description TEXT`;
 await db`ALTER TABLE clans ADD COLUMN IF NOT EXISTS tag VARCHAR(5)`;
 await db`ALTER TABLE clans ADD COLUMN IF NOT EXISTS join_mode TEXT NOT NULL DEFAULT 'open'`;
 await db`ALTER TABLE clans ADD COLUMN IF NOT EXISTS avatar_url TEXT`;
 await db`ALTER TABLE clans ADD COLUMN IF NOT EXISTS banner_url TEXT`;
 await db`ALTER TABLE clans ADD COLUMN IF NOT EXISTS color VARCHAR(9)`;
 await db`ALTER TABLE clans ADD COLUMN IF NOT EXISTS slogan VARCHAR(80)`;
 await db`UPDATE clan_members SET rank='deputy' WHERE rank='officer'`;   // старый «офицер» стал заместителем
 ready=true;
}
// клан + роль игрока в нём (-1, если не участник)
async function ctx(db:any,cid:string,uid:string){
 const c=(await db`SELECT c.id,c.owner_id,c.name,c.tag,c.description,c.slogan,c.color,c.join_mode,c.avatar_url,c.banner_url,
   CASE WHEN c.owner_id=${uid} THEN 'leader' ELSE COALESCE((SELECT rank FROM clan_members WHERE clan_id=c.id AND user_id=${uid}),'') END AS myrank
   FROM clans c WHERE c.id=${cid} LIMIT 1`.catch(()=>[]))[0];
 if(!c)return null;
 return {clan:c,rank:c.myrank?rk(c.myrank):-1};
}

export async function GET(req:NextRequest){
 try{const db=sql(),id=await currentUserId(),q=req.nextUrl.searchParams,cid=q.get('id');await ensure(db);
  const mineRow=id?(await db`SELECT clan_id FROM clan_members WHERE user_id=${id} LIMIT 1`)[0]:null,mine=mineRow?.clan_id||null;
  if(cid){
   const c=(await db`SELECT c.id,c.name,c.owner_id,c.created_at,c.description,c.tag,c.join_mode,c.avatar_url,c.banner_url,c.color,c.slogan,u.username AS owner FROM clans c JOIN users u ON u.id=c.owner_id WHERE c.id=${cid} LIMIT 1`.catch(()=>[]))[0];if(!c)return err('Клан не найден',404);
   const members=await db`SELECT u.id,u.username,u.display_name,u.avatar_url,u.avatar_frame,u.nickname_color,u.nickname_effect,cm.joined_at,
     CASE WHEN u.id=${c.owner_id} THEN 'leader' ELSE cm.rank END AS rank,
     COALESCE((SELECT r.title FROM user_roles ur JOIN roles r ON r.id=ur.role_id WHERE ur.user_id=u.id AND r.id<>'chsp' ORDER BY r.rank DESC LIMIT 1),'Игрок') AS site_role
     FROM clan_members cm JOIN users u ON u.id=cm.user_id WHERE cm.clan_id=${cid}
     ORDER BY CASE WHEN u.id=${c.owner_id} THEN 0 WHEN cm.rank='deputy' THEN 1 WHEN cm.rank='manager' THEN 2 WHEN cm.rank='operator' THEN 3 ELSE 4 END,cm.joined_at LIMIT 200`;
   const myRank=id?(c.owner_id===id?'leader':(members.find((m:any)=>m.id===id)?.rank||null)):null;
   return NextResponse.json({clan:c,members,
    stats:{members:members.length,officers:members.filter((m:any)=>['deputy','manager','operator'].includes(m.rank)).length,days:Math.max(0,Math.floor((Date.now()-new Date(c.created_at).getTime())/864e5))},
    me:id,mine,isOwner:!!id&&c.owner_id===id,myRank,perms:myRank?perms(rk(myRank)):noPerms})}
  const name=(q.get('q')||'').slice(0,24),sort=q.get('sort')==='new'?'new':'top';
  const like='%'+name+'%';
  const clans=sort==='new'
   ?await db`SELECT c.id,c.name,c.tag,c.join_mode,c.avatar_url,c.color,c.slogan,c.created_at,u.username AS owner,(SELECT COUNT(*)::int FROM clan_members m WHERE m.clan_id=c.id) AS members FROM clans c JOIN users u ON u.id=c.owner_id WHERE c.name ILIKE ${like} ORDER BY c.created_at DESC LIMIT 100`
   :await db`SELECT c.id,c.name,c.tag,c.join_mode,c.avatar_url,c.color,c.slogan,c.created_at,u.username AS owner,(SELECT COUNT(*)::int FROM clan_members m WHERE m.clan_id=c.id) AS members FROM clans c JOIN users u ON u.id=c.owner_id WHERE c.name ILIKE ${like} ORDER BY members DESC,c.created_at LIMIT 100`;
  return NextResponse.json({clans,mine,authed:!!id})
 }catch{return err('Кланы недоступны: выполните npm run db:setup',500)}}

export async function POST(req:NextRequest){const id=await currentUserId();if(!id)return err('Войдите в аккаунт',401);
 const db=sql();let b:any={};try{b=await req.json()}catch{}
 try{await ensure(db);
  const inClan=(await db`SELECT 1 FROM clan_members WHERE user_id=${id}`).length>0;
  if(b.action==='create'){const name=String(b.name||'').trim();
   if(!/^[A-Za-zА-Яа-я0-9_ -]{3,24}$/.test(name))return err('Название: 3–24 символа, буквы, цифры, _ и -');
   if(inClan)return err('Сначала выйдите из текущего клана');
   try{const c=await db`INSERT INTO clans(name,owner_id) VALUES(${name},${id}) RETURNING id`;await db`INSERT INTO clan_members(clan_id,user_id,rank) VALUES(${c[0].id},${id},'leader')`;return NextResponse.json({ok:true,id:c[0].id})}catch{return err('Такое название уже занято',409)}}
  if(b.action==='join'){if(inClan)return err('Вы уже в клане');const c=await db`SELECT id,join_mode FROM clans WHERE id=${String(b.clan_id||'')} LIMIT 1`.catch(()=>[]);if(!c.length)return err('Клан не найден',404);
   if(c[0].join_mode==='closed')return err('Клан закрыт для вступления. Договоритесь с главой клана.',403);
   await db`INSERT INTO clan_members(clan_id,user_id) VALUES(${c[0].id},${id})`;return NextResponse.json({ok:true})}
  if(b.action==='leave'){const own=await db`SELECT id FROM clans WHERE owner_id=${id}`;if(own.length)await db`DELETE FROM clans WHERE owner_id=${id}`;else await db`DELETE FROM clan_members WHERE user_id=${id}`;return NextResponse.json({ok:true})}

  const cid=String(b.clan_id||'');
  if(['set_rank','kick','update_settings','update_look','transfer'].includes(b.action)){
   const x=await ctx(db,cid,id);
   if(!x)return err('Клан не найден',404);
   if(x.rank<0)return err('Вы не состоите в этом клане',403);
   const P=perms(x.rank);
   const uid=String(b.user_id||'');
   let target:any=null;
   if(uid){
    if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(uid))return err('Некорректный игрок');
    target=(await db`SELECT cm.rank AS rank FROM clan_members cm WHERE cm.clan_id=${cid} AND cm.user_id=${uid}`)[0]||null;
    if(target&&uid===x.clan.owner_id)target={rank:'leader'};
   }

   if(b.action==='set_rank'){
    if(!P.setRank)return err('Менять роли могут менеджер, заместитель и глава',403);
    if(!target)return err('Игрок не состоит в клане',404);
    if(uid===id)return err('Свою роль менять нельзя');
    const newRank=String(b.rank||'');
    if(!(newRank in ORDER)||newRank==='leader')return err('Неизвестная роль');
    if(rk(target.rank)>=x.rank)return err('Нельзя менять роль тому, кто не ниже вас по рангу',403);
    if(rk(newRank)>=x.rank)return err('Можно назначать только роли ниже своей',403);
    await db`UPDATE clan_members SET rank=${newRank} WHERE clan_id=${cid} AND user_id=${uid}`;return NextResponse.json({ok:true})}

   if(b.action==='kick'){
    if(!P.kick)return err('Исключать участников могут оператор и выше',403);
    if(!target)return err('Игрок не состоит в клане',404);
    if(uid===id||target.rank==='leader')return err('Этого участника исключить нельзя');
    if(rk(target.rank)>=x.rank)return err('Нельзя исключить того, кто не ниже вас по рангу',403);
    await db`DELETE FROM clan_members WHERE clan_id=${cid} AND user_id=${uid}`;return NextResponse.json({ok:true})}

   if(b.action==='update_settings'){
    if(!P.editText)return err('Настройки клана доступны менеджеру и выше',403);
    const c=x.clan;
    let {description,slogan,join_mode,color,name,tag}=c as any;
    if(P.editText){
     if(b.description!==undefined)description=String(b.description).trim().slice(0,200)||null;
     if(b.slogan!==undefined)slogan=String(b.slogan).replace(/\s+/g,' ').trim().slice(0,80)||null;
    }
    if(P.editLook){
     if(b.join_mode!==undefined)join_mode=b.join_mode==='closed'?'closed':'open';
     if(b.color!==undefined){const col=String(b.color).trim();if(col&&!/^#[0-9a-fA-F]{6}$/.test(col))return err('Цвет должен быть вида #ff7a00');color=col||null}
    }
    if(P.editBase){
     if(b.name!==undefined){name=String(b.name).trim();if(!/^[A-Za-zА-Яа-я0-9_ -]{3,24}$/.test(name))return err('Название: 3–24 символа, буквы, цифры, _ и -')}
     if(b.tag!==undefined){tag=String(b.tag).trim();if(tag&&!/^[A-Za-zА-Яа-я0-9]{2,5}$/.test(tag))return err('Тег: 2–5 букв или цифр');tag=tag||null}
    }
    try{await db`UPDATE clans SET name=${name},tag=${tag},description=${description},slogan=${slogan},join_mode=${join_mode},color=${color} WHERE id=${cid}`}catch{return err('Такое название уже занято',409)}
    return NextResponse.json({ok:true})}

   if(b.action==='update_look'){
    if(!P.editLook)return err('Менять аватарку и баннер могут заместитель и глава',403);
    let {avatar_url,banner_url}=x.clan as any;
    if(b.avatar_url!==undefined){const u=blobUrl(String(b.avatar_url));if(u===null)return err('Некорректная ссылка на аватарку');avatar_url=u||null}
    if(b.banner_url!==undefined){const u=blobUrl(String(b.banner_url));if(u===null)return err('Некорректная ссылка на баннер');banner_url=u||null}
    await db`UPDATE clans SET avatar_url=${avatar_url},banner_url=${banner_url} WHERE id=${cid}`;return NextResponse.json({ok:true})}

   if(b.action==='transfer'){
    if(!P.transfer)return err('Передать клан может только глава',403);
    if(uid===id)return err('Вы уже глава клана');
    if(!target)return err('Игрок не состоит в клане',404);
    await db`UPDATE clans SET owner_id=${uid} WHERE id=${cid}`;
    await db`UPDATE clan_members SET rank='leader' WHERE clan_id=${cid} AND user_id=${uid}`;
    await db`UPDATE clan_members SET rank='deputy' WHERE clan_id=${cid} AND user_id=${id}`;
    return NextResponse.json({ok:true})}
  }
  return err('Неизвестное действие')
 }catch{return err('Не удалось выполнить действие',500)}}

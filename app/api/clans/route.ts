import {NextRequest,NextResponse} from 'next/server';
import {sql} from '../../../lib/db';
import {currentUserId} from '../../../lib/auth';
export const dynamic='force-dynamic';
const err=(m:string,s=400)=>NextResponse.json({error:m},{status:s});
async function ensure(db:any){await db`ALTER TABLE clan_members ADD COLUMN IF NOT EXISTS rank TEXT NOT NULL DEFAULT 'member'`}
export async function GET(req:NextRequest){
 try{const db=sql(),id=await currentUserId(),q=req.nextUrl.searchParams,cid=q.get('id');await ensure(db);
  const mineRow=id?(await db`SELECT clan_id FROM clan_members WHERE user_id=${id} LIMIT 1`)[0]:null,mine=mineRow?.clan_id||null;
  if(cid){
   const c=(await db`SELECT c.id,c.name,c.owner_id,c.created_at,u.username AS owner FROM clans c JOIN users u ON u.id=c.owner_id WHERE c.id=${cid} LIMIT 1`.catch(()=>[]))[0];if(!c)return err('Клан не найден',404);
   const members=await db`SELECT u.id,u.username,u.display_name,u.avatar_url,u.avatar_frame,u.nickname_color,u.nickname_effect,cm.joined_at,
     CASE WHEN u.id=${c.owner_id} THEN 'leader' ELSE cm.rank END AS rank,
     COALESCE((SELECT r.title FROM user_roles ur JOIN roles r ON r.id=ur.role_id WHERE ur.user_id=u.id AND r.id<>'chsp' ORDER BY r.rank DESC LIMIT 1),'Игрок') AS site_role
     FROM clan_members cm JOIN users u ON u.id=cm.user_id WHERE cm.clan_id=${cid}
     ORDER BY CASE WHEN u.id=${c.owner_id} THEN 0 WHEN cm.rank='officer' THEN 1 ELSE 2 END,cm.joined_at LIMIT 200`;
   return NextResponse.json({clan:c,members,stats:{members:members.length,officers:members.filter((m:any)=>m.rank==='officer').length,days:Math.max(0,Math.floor((Date.now()-new Date(c.created_at).getTime())/864e5))},me:id,mine,isOwner:!!id&&c.owner_id===id})}
  const name=(q.get('q')||'').slice(0,24),sort=q.get('sort')==='new'?'new':'top';
  const like='%'+name+'%';
  const clans=sort==='new'
   ?await db`SELECT c.id,c.name,c.created_at,u.username AS owner,(SELECT COUNT(*)::int FROM clan_members m WHERE m.clan_id=c.id) AS members FROM clans c JOIN users u ON u.id=c.owner_id WHERE c.name ILIKE ${like} ORDER BY c.created_at DESC LIMIT 100`
   :await db`SELECT c.id,c.name,c.created_at,u.username AS owner,(SELECT COUNT(*)::int FROM clan_members m WHERE m.clan_id=c.id) AS members FROM clans c JOIN users u ON u.id=c.owner_id WHERE c.name ILIKE ${like} ORDER BY members DESC,c.created_at LIMIT 100`;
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
  if(b.action==='join'){if(inClan)return err('Вы уже в клане');const c=await db`SELECT id FROM clans WHERE id=${String(b.clan_id||'')} LIMIT 1`.catch(()=>[]);if(!c.length)return err('Клан не найден',404);
   await db`INSERT INTO clan_members(clan_id,user_id) VALUES(${c[0].id},${id})`;return NextResponse.json({ok:true})}
  if(b.action==='leave'){const own=await db`SELECT id FROM clans WHERE owner_id=${id}`;if(own.length)await db`DELETE FROM clans WHERE owner_id=${id}`;else await db`DELETE FROM clan_members WHERE user_id=${id}`;return NextResponse.json({ok:true})}
  if(b.action==='set_rank'){const rank=b.rank==='officer'?'officer':'member';const c=await db`SELECT id FROM clans WHERE id=${String(b.clan_id||'')} AND owner_id=${id} LIMIT 1`.catch(()=>[]);if(!c.length)return err('Только глава клана может менять ранги',403);
   await db`UPDATE clan_members SET rank=${rank} WHERE clan_id=${c[0].id} AND user_id=${String(b.user_id||'')} AND user_id<>${id}`;return NextResponse.json({ok:true})}
  return err('Неизвестное действие')
 }catch{return err('Не удалось выполнить действие',500)}}

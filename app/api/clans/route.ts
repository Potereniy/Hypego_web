import {NextRequest,NextResponse} from 'next/server';
import {sql} from '../../../lib/db';
import {currentUserId} from '../../../lib/auth';
export const dynamic='force-dynamic';
export async function GET(){const db=sql();const id=await currentUserId();
 const clans=await db`SELECT c.id,c.name,u.username AS owner,(SELECT COUNT(*)::int FROM clan_members m WHERE m.clan_id=c.id) AS members FROM clans c JOIN users u ON u.id=c.owner_id ORDER BY members DESC,c.created_at LIMIT 100`;
 const mine=id?(await db`SELECT clan_id FROM clan_members WHERE user_id=${id}`)[0]?.clan_id||null:null;
 return NextResponse.json({clans,mine,authed:!!id})}
export async function POST(req:NextRequest){const id=await currentUserId();if(!id)return NextResponse.json({error:'Войдите в аккаунт'},{status:401});
 const db=sql();let b:any={};try{b=await req.json()}catch{}
 const inClan=(await db`SELECT 1 FROM clan_members WHERE user_id=${id}`).length>0;
 if(b.action==='create'){const name=String(b.name||'').trim();
  if(!/^[A-Za-zА-Яа-я0-9_ -]{3,24}$/.test(name))return NextResponse.json({error:'Название: 3–24 символа, буквы, цифры, _ и -'},{status:400});
  if(inClan)return NextResponse.json({error:'Сначала выйдите из текущего клана'},{status:400});
  try{const c=await db`INSERT INTO clans(name,owner_id) VALUES(${name},${id}) RETURNING id`;await db`INSERT INTO clan_members(clan_id,user_id) VALUES(${c[0].id},${id})`}catch{return NextResponse.json({error:'Такое название уже занято'},{status:409})}
  return NextResponse.json({ok:true})}
 if(b.action==='join'){if(inClan)return NextResponse.json({error:'Вы уже в клане'},{status:400});
  const c=await db`SELECT id FROM clans WHERE id=${String(b.clan_id||'')} LIMIT 1`.catch(()=>[]);if(!c.length)return NextResponse.json({error:'Клан не найден'},{status:404});
  await db`INSERT INTO clan_members(clan_id,user_id) VALUES(${c[0].id},${id})`;return NextResponse.json({ok:true})}
 if(b.action==='leave'){const own=await db`SELECT id FROM clans WHERE owner_id=${id}`;
  if(own.length)await db`DELETE FROM clans WHERE owner_id=${id}`;else await db`DELETE FROM clan_members WHERE user_id=${id}`;return NextResponse.json({ok:true})}
 return NextResponse.json({error:'Неизвестное действие'},{status:400})}

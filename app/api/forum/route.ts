import {NextRequest,NextResponse} from 'next/server';
import {sql} from '../../../lib/db';
import {currentUserId} from '../../../lib/auth';
export const dynamic='force-dynamic';
const STAFF=['owner','deputy','management','curator','tech_admin','moderator'];
const err=(m:string,s=400)=>NextResponse.json({error:m},{status:s});
async function isStaff(db:any,id:string|null){if(!id)return false;const r=await db`SELECT 1 FROM user_roles WHERE user_id=${id} AND role_id=ANY(${STAFF}) LIMIT 1`;return r.length>0}
export async function GET(req:NextRequest){const db=sql(),q=req.nextUrl.searchParams,id=await currentUserId(),staff=await isStaff(db,id);
 try{const t=q.get('topic'),s=q.get('section');
  if(t){const top=await db`SELECT t.id,t.title,t.pinned,t.locked,t.section_id,u.username AS author FROM forum_topics t JOIN users u ON u.id=t.author_id WHERE t.id=${t} LIMIT 1`;if(!top.length)return err('Тема не найдена',404);
   const posts=await db`SELECT p.id,p.body,p.created_at,p.author_id,u.username AS author FROM forum_posts p JOIN users u ON u.id=p.author_id WHERE p.topic_id=${t} ORDER BY p.created_at LIMIT 300`;
   return NextResponse.json({topic:top[0],posts,me:id,staff,authed:!!id})}
  if(s){const sec=await db`SELECT id,title FROM forum_sections WHERE slug=${s} LIMIT 1`;if(!sec.length)return err('Раздел не найден',404);
   const topics=await db`SELECT t.id,t.title,t.pinned,t.locked,t.last_post_at,u.username AS author,(SELECT COUNT(*)::int FROM forum_posts p WHERE p.topic_id=t.id) AS posts FROM forum_topics t JOIN users u ON u.id=t.author_id WHERE t.section_id=${sec[0].id} ORDER BY t.pinned DESC,t.last_post_at DESC LIMIT 100`;
   return NextResponse.json({section:sec[0],topics,authed:!!id,staff})}
  const sections=await db`SELECT s.slug,s.title,s.descr,(SELECT COUNT(*)::int FROM forum_topics t WHERE t.section_id=s.id) AS topics FROM forum_sections s ORDER BY s.sort`;
  return NextResponse.json({sections,authed:!!id})}catch{return err('Форум недоступен: примените миграции (npm run db:setup)',500)}}
export async function POST(req:NextRequest){const id=await currentUserId();if(!id)return err('Войдите в аккаунт',401);
 const db=sql();let b:any={};try{b=await req.json()}catch{}const body=String(b.body||'').trim(),staff=await isStaff(db,id);
 try{
  if(b.action==='topic'){const title=String(b.title||'').trim();if(title.length<3||title.length>120)return err('Заголовок: 3–120 символов');if(!body||body.length>5000)return err('Текст: 1–5000 символов');
   const sec=await db`SELECT id,slug FROM forum_sections WHERE slug=${String(b.section||'')} LIMIT 1`;if(!sec.length)return err('Раздел не найден',404);
   if(sec[0].slug==='news'&&!staff)return err('В новостях публикует только персонал',403);
   const t=await db`INSERT INTO forum_topics(section_id,author_id,title) VALUES(${sec[0].id},${id},${title}) RETURNING id`;await db`INSERT INTO forum_posts(topic_id,author_id,body) VALUES(${t[0].id},${id},${body})`;return NextResponse.json({ok:true,id:t[0].id})}
  if(b.action==='post'){if(!body||body.length>5000)return err('Сообщение: 1–5000 символов');const t=await db`SELECT locked FROM forum_topics WHERE id=${String(b.topic_id||'')} LIMIT 1`;if(!t.length)return err('Тема не найдена',404);if(t[0].locked&&!staff)return err('Тема закрыта',403);
   await db`INSERT INTO forum_posts(topic_id,author_id,body) VALUES(${b.topic_id},${id},${body})`;await db`UPDATE forum_topics SET last_post_at=NOW() WHERE id=${b.topic_id}`;return NextResponse.json({ok:true})}
  if(b.action==='delete_post'){const p=await db`SELECT author_id FROM forum_posts WHERE id=${String(b.post_id||'')} LIMIT 1`;if(!p.length)return err('Не найдено',404);if(p[0].author_id!==id&&!staff)return err('Нет прав',403);await db`DELETE FROM forum_posts WHERE id=${b.post_id}`;return NextResponse.json({ok:true})}
  if(['pin','lock','delete_topic'].includes(b.action)){if(!staff)return err('Нет прав',403);const tid=String(b.topic_id||'');
   if(b.action==='pin')await db`UPDATE forum_topics SET pinned=NOT pinned WHERE id=${tid}`;else if(b.action==='lock')await db`UPDATE forum_topics SET locked=NOT locked WHERE id=${tid}`;else await db`DELETE FROM forum_topics WHERE id=${tid}`;return NextResponse.json({ok:true})}
  return err('Неизвестное действие')}catch{return err('Не удалось выполнить действие',500)}}

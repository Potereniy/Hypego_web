import {NextRequest,NextResponse} from 'next/server';
import {sql} from '../../../lib/db';
import {currentUserId} from '../../../lib/auth';
export const dynamic='force-dynamic';
const iso=(v:string|null)=>{const d=v?new Date(v):null;return d&&!isNaN(+d)?d.toISOString():new Date(Date.now()-7*864e5).toISOString()};
export async function GET(req:NextRequest){
 const id=await currentUserId();if(!id)return NextResponse.json({error:'unauthorized'},{status:401});
 const db=sql(),q=req.nextUrl.searchParams,sp=iso(q.get('p')),sn=iso(q.get('n'));
 const me=(await db`SELECT username FROM users WHERE id=${id} LIMIT 1`)[0];if(!me)return NextResponse.json({error:'unauthorized'},{status:401});
 const punishments=await db`SELECT id,kind,reason,expires_at,created_at FROM punishments WHERE lower(target_username)=lower(${me.username}) AND created_at>${sp} ORDER BY created_at DESC LIMIT 10`;
 const news=await db`SELECT id,title,created_at FROM news_posts WHERE created_at>${sn} ORDER BY created_at DESC LIMIT 10`;
 const dm=await db`SELECT COUNT(*)::int AS n FROM direct_messages WHERE recipient_id=${id} AND read_at IS NULL`;
 const fr=await db`SELECT COUNT(*)::int AS n FROM friendships WHERE friend_id=${id} AND status='pending'`;
 return NextResponse.json({punishments,news,dm_unread:dm[0].n,friend_requests:fr[0].n});
}

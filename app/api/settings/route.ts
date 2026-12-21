import {NextRequest,NextResponse} from 'next/server';
import {sql} from '../../../lib/db';
import {currentUserId} from '../../../lib/auth';
export const dynamic='force-dynamic';
const STAFF=['owner','deputy','management','curator','tech_admin'];
async function ensure(db:any){await db`CREATE TABLE IF NOT EXISTS site_settings(key TEXT PRIMARY KEY,value TEXT NOT NULL,updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`}
export async function GET(){try{const db=sql();await ensure(db);const r=await db`SELECT value FROM site_settings WHERE key='newyear' LIMIT 1`;return NextResponse.json({newyear:r[0]?.value==='1'})}catch{return NextResponse.json({newyear:false})}}
export async function POST(req:NextRequest){const id=await currentUserId();if(!id)return NextResponse.json({error:'Войдите в аккаунт'},{status:401});
 const db=sql();const ok=await db`SELECT 1 FROM user_roles WHERE user_id=${id} AND role_id=ANY(${STAFF}) LIMIT 1`;
 const owner=await db`SELECT 1 FROM users WHERE id=${id} AND is_project_owner=TRUE LIMIT 1`.catch(()=>[]);
 if(!ok.length&&!owner.length)return NextResponse.json({error:'Нет прав'},{status:403});
 let b:any={};try{b=await req.json()}catch{}
 try{await ensure(db);await db`INSERT INTO site_settings(key,value) VALUES('newyear',${b.newyear?'1':'0'}) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value,updated_at=NOW()`;return NextResponse.json({ok:true,newyear:!!b.newyear})}
 catch{return NextResponse.json({error:'Не удалось сохранить'},{status:500})}}

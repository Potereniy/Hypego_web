import { sql } from './db';
import { currentUserId } from './auth';
export class HttpError extends Error { status:number; constructor(status:number,message:string){super(message);this.status=status;} }
export async function requireUser() { const id=await currentUserId(); if(!id) throw new HttpError(401,'Требуется авторизация'); const db=sql(); const rows=await db`SELECT id,username,email,display_name,avatar_url,banner_url,nickname_color,nickname_effect,avatar_frame,bio,birth_date,vk_url,telegram_username,is_project_owner,donation_balance_rub_kopecks,hp_balance,is_banned,created_at FROM users WHERE id=${id} LIMIT 1`; if(!rows.length||rows[0].is_banned) throw new HttpError(401,'Аккаунт недоступен'); const chsp=await db`SELECT 1 FROM user_roles WHERE user_id=${id} AND role_id='chsp' LIMIT 1`; if(chsp.length) throw new HttpError(403,'Доступ закрыт: роль ЧСП'); return rows[0] as any; }
// Магазин персонала должен быть доступен всем штатным ролям. Выдаём право shop.staff один раз на запуск сервера:
// по id роли и по названию (на случай, если id в вашей БД отличаются от схемы). Операция безопасна и повторяема.
let staffShopSeeded=false;
async function seedStaffShopPermission(db:any){
  if(staffShopSeeded)return; staffShopSeeded=true;
  try{
    await db`INSERT INTO permissions(id,description) VALUES('shop.staff','Доступ к магазину персонала') ON CONFLICT DO NOTHING`;
    await db`INSERT INTO role_permissions(role_id,permission_id)
      SELECT r.id,'shop.staff' FROM roles r
      WHERE r.id=ANY(${['trainee','moderator','support','tech_admin','curator','management','deputy','owner']})
         OR r.title ILIKE ANY(${['%стаж%','%модератор%','%поддерж%','%админ%','%куратор%','%руковод%','%заместит%','%владел%']})
      ON CONFLICT DO NOTHING`;
  }catch{ staffShopSeeded=false; }
}
export async function hasPermission(userId:string, permission:string) { const db=sql(); if(permission==='shop.staff') await seedStaffShopPermission(db); const owner=await db`SELECT 1 FROM users WHERE id=${userId} AND is_project_owner=TRUE LIMIT 1`; if(owner.length) return true; const rows=await db`SELECT 1 FROM user_roles ur JOIN role_permissions rp ON rp.role_id=ur.role_id WHERE ur.user_id=${userId} AND rp.permission_id=${permission} LIMIT 1`; return rows.length>0; }
export async function requirePermission(permission:string) { const user=await requireUser(); if(!await hasPermission(user.id,permission)) throw new HttpError(403,'Недостаточно прав'); return user; }
export async function audit(actorId:string|undefined|null, action:string, targetType?:string, targetId?:string, details:Record<string,unknown>={}) { const db=sql(); await db`INSERT INTO audit_logs(actor_id,action,target_type,target_id,details) VALUES(${actorId??null},${action},${targetType??null},${targetId??null},${JSON.stringify(details)}::jsonb)`; }
export function jsonError(e:unknown) { const err=e as any; return Response.json({error:err?.message||'Внутренняя ошибка сервера'},{status:err?.status||500}); }
export async function bodyJson(req:Request) { try { return await req.json(); } catch { throw new HttpError(400,'Некорректный JSON'); } }

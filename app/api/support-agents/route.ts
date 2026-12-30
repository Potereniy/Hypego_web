import { NextResponse } from 'next/server';
import { sql } from '../../../lib/db';
import { currentUserId } from '../../../lib/auth';
export const dynamic = 'force-dynamic';

// Список тех, кому можно передать обращение: агенты и стажёры техподдержки (и старшие роли). Только для сотрудников ТП.
const SUPPORT_ROLES = ['owner', 'deputy', 'management', 'curator', 'tech_admin', 'support', 'support_trainee'];
export async function GET() {
  try {
    const id = await currentUserId();
    if (!id) return NextResponse.json({ error: 'Войдите в аккаунт' }, { status: 401 });
    const db = sql();
    const me = await db`SELECT EXISTS(SELECT 1 FROM users x WHERE x.id=${id} AND (x.is_project_owner=TRUE OR EXISTS(SELECT 1 FROM user_roles ur WHERE ur.user_id=x.id AND ur.role_id=ANY(${SUPPORT_ROLES})))) AS ok`;
    if (!me[0]?.ok) return NextResponse.json({ error: 'Нет доступа' }, { status: 403 });
    const rows = await db`SELECT u.id,u.username,u.display_name,
        (SELECT r.title FROM user_roles ur JOIN roles r ON r.id=ur.role_id WHERE ur.user_id=u.id AND r.id=ANY(${SUPPORT_ROLES}) ORDER BY r.rank DESC LIMIT 1) AS role_title
      FROM users u
      WHERE u.is_project_owner=TRUE OR EXISTS(SELECT 1 FROM user_roles ur WHERE ur.user_id=u.id AND ur.role_id=ANY(${SUPPORT_ROLES}))
      ORDER BY u.username LIMIT 200`;
    return NextResponse.json({ agents: rows, me: id });
  } catch {
    return NextResponse.json({ agents: [] });
  }
}

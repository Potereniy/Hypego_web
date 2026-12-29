import { NextRequest, NextResponse } from 'next/server';
import { sql } from '../../../lib/db';
import { requirePermission, audit, HttpError, jsonError, bodyJson } from '../../../lib/security';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// Ручная корректировка основного (рублёвого) баланса. Каждая операция пишется в журнал balance_adjustments.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_KOPECKS = 1_000_000_000; // 10 000 000 ₽

let ready = false;
async function ensure(db: any) {
  if (ready) return;
  await db`CREATE TABLE IF NOT EXISTS balance_adjustments(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
    mode TEXT NOT NULL,
    amount_kopecks BIGINT NOT NULL,
    balance_before_kopecks BIGINT NOT NULL,
    balance_after_kopecks BIGINT NOT NULL,
    reason TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  await db`CREATE INDEX IF NOT EXISTS balance_adjustments_user_idx ON balance_adjustments(user_id, created_at DESC)`;
  ready = true;
}

export async function GET(req: NextRequest) {
  try {
    await requirePermission('payments.manage');
    const db = sql();
    await ensure(db);
    const id = req.nextUrl.searchParams.get('user_id') || '';
    if (id) {
      if (!UUID.test(id)) throw new HttpError(400, 'Некорректный игрок');
      const u = await db`SELECT id,username,display_name,donation_balance_rub_kopecks AS balance FROM users WHERE id=${id} LIMIT 1`;
      if (!u.length) throw new HttpError(404, 'Игрок не найден');
      const history = await db`SELECT a.id,a.mode,a.amount_kopecks,a.balance_before_kopecks,a.balance_after_kopecks,a.reason,a.created_at,x.username AS actor_username
        FROM balance_adjustments a LEFT JOIN users x ON x.id=a.actor_id WHERE a.user_id=${id} ORDER BY a.created_at DESC LIMIT 20`;
      return NextResponse.json({ user: u[0], history });
    }
    const q = (req.nextUrl.searchParams.get('q') || '').trim().slice(0, 40);
    if (q.length < 2) return NextResponse.json({ users: [] });
    const users = await db`SELECT id,username,display_name,donation_balance_rub_kopecks AS balance FROM users WHERE username ILIKE ${'%' + q.replace(/[%_]/g, '') + '%'} ORDER BY username LIMIT 10`;
    return NextResponse.json({ users });
  } catch (e) { return jsonError(e); }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await requirePermission('payments.manage');
    const b = await bodyJson(req);
    const id = String(b.user_id || '');
    const mode = String(b.mode || '');
    const reason = String(b.reason || '').trim();
    const rub = Number(String(b.amount ?? '').replace(',', '.'));
    if (!UUID.test(id)) throw new HttpError(400, 'Выберите игрока');
    if (!['add', 'sub', 'set'].includes(mode)) throw new HttpError(400, 'Выберите действие');
    if (reason.length < 3 || reason.length > 200) throw new HttpError(400, 'Укажите причину (3–200 символов): кто пополнил, способ, номер платежа');
    if (!Number.isFinite(rub)) throw new HttpError(400, 'Некорректная сумма');
    const k = Math.round(rub * 100);
    if (k < 0 || k > MAX_KOPECKS || (mode !== 'set' && k < 1)) throw new HttpError(400, 'Сумма должна быть от 0,01 до 10 000 000 ₽');

    const db = sql();
    await ensure(db);
    const target = await db`SELECT id FROM users WHERE id=${id} LIMIT 1`;
    if (!target.length) throw new HttpError(404, 'Игрок не найден');
    if (id === actor.id) {
      const me = await db`SELECT is_project_owner FROM users WHERE id=${actor.id}`;
      if (!me[0]?.is_project_owner) throw new HttpError(403, 'Свой баланс менять нельзя. Попросите другого администратора.');
    }

    // Одним запросом: меняем баланс и пишем журнал. Если журнал не записался, баланс тоже не изменится.
    let rows: any[];
    if (mode === 'add') {
      rows = await db`WITH old AS (SELECT donation_balance_rub_kopecks AS b FROM users WHERE id=${id}),
        upd AS (UPDATE users SET donation_balance_rub_kopecks=donation_balance_rub_kopecks+${k} WHERE id=${id} RETURNING donation_balance_rub_kopecks AS a)
        INSERT INTO balance_adjustments(user_id,actor_id,mode,amount_kopecks,balance_before_kopecks,balance_after_kopecks,reason)
        SELECT ${id}::uuid,${actor.id}::uuid,${mode}::text,${k}::bigint,old.b,upd.a,${reason}::text FROM old,upd
        RETURNING balance_before_kopecks,balance_after_kopecks`;
    } else if (mode === 'sub') {
      rows = await db`WITH old AS (SELECT donation_balance_rub_kopecks AS b FROM users WHERE id=${id}),
        upd AS (UPDATE users SET donation_balance_rub_kopecks=donation_balance_rub_kopecks-${k} WHERE id=${id} AND donation_balance_rub_kopecks>=${k} RETURNING donation_balance_rub_kopecks AS a)
        INSERT INTO balance_adjustments(user_id,actor_id,mode,amount_kopecks,balance_before_kopecks,balance_after_kopecks,reason)
        SELECT ${id}::uuid,${actor.id}::uuid,${mode}::text,${k}::bigint,old.b,upd.a,${reason}::text FROM old,upd
        RETURNING balance_before_kopecks,balance_after_kopecks`;
      if (!rows.length) throw new HttpError(400, 'У игрока недостаточно средств. Баланс не изменён.');
    } else {
      rows = await db`WITH old AS (SELECT donation_balance_rub_kopecks AS b FROM users WHERE id=${id}),
        upd AS (UPDATE users SET donation_balance_rub_kopecks=${k} WHERE id=${id} RETURNING donation_balance_rub_kopecks AS a)
        INSERT INTO balance_adjustments(user_id,actor_id,mode,amount_kopecks,balance_before_kopecks,balance_after_kopecks,reason)
        SELECT ${id}::uuid,${actor.id}::uuid,${mode}::text,${k}::bigint,old.b,upd.a,${reason}::text FROM old,upd
        RETURNING balance_before_kopecks,balance_after_kopecks`;
    }
    if (!rows.length) throw new HttpError(500, 'Не удалось изменить баланс');
    try { await audit(actor.id, 'billing.balance.adjust', 'user', id, { mode, amount_kopecks: k, before: rows[0].balance_before_kopecks, after: rows[0].balance_after_kopecks, reason }); } catch {}
    return NextResponse.json({ ok: true, before: Number(rows[0].balance_before_kopecks), after: Number(rows[0].balance_after_kopecks) });
  } catch (e) { return jsonError(e); }
}

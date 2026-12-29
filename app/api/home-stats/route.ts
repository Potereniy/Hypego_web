import { NextRequest, NextResponse } from 'next/server';
import { sql } from '../../../lib/db';
export const dynamic = 'force-dynamic';

// Публичные данные для главной: топ донатеров и последние покупки в основном магазине (рубли).
// Магазин персонала (HP) сюда не попадает. Данные кэшируются на 30 секунд.
const HEADERS = { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60' };

export async function GET(req: NextRequest) {
  try {
    const db = sql();
    const kind = req.nextUrl.searchParams.get('kind');
    if (kind === 'donors') {
      const rows = await db`SELECT u.id,u.username,u.display_name,u.avatar_url,u.avatar_frame,u.nickname_color,u.nickname_effect,SUM(o.amount_cents)::bigint AS total_kopecks,COUNT(*)::int AS orders
        FROM orders o JOIN users u ON u.id=o.user_id
        WHERE o.currency='RUB' AND o.status IN ('paid','fulfilled') AND COALESCE(u.is_banned,FALSE)=FALSE
        GROUP BY u.id ORDER BY total_kopecks DESC, MIN(o.created_at) ASC LIMIT 10`;
      return NextResponse.json({ donors: rows }, { headers: HEADERS });
    }
    if (kind === 'purchases') {
      const rows = await db`SELECT o.id,o.created_at,p.name AS product_name,u.username,u.display_name,u.avatar_url,u.avatar_frame,u.nickname_color,u.nickname_effect
        FROM orders o JOIN users u ON u.id=o.user_id JOIN products p ON p.id=o.product_id
        WHERE o.currency='RUB' AND o.status IN ('paid','fulfilled') AND COALESCE(u.is_banned,FALSE)=FALSE
        ORDER BY o.created_at DESC LIMIT 30`;
      return NextResponse.json({ purchases: rows }, { headers: HEADERS });
    }
    return NextResponse.json({ error: 'Неизвестный тип' }, { status: 400 });
  } catch {
    return NextResponse.json({ donors: [], purchases: [] }, { status: 200 });
  }
}

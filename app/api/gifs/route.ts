import { NextRequest, NextResponse } from 'next/server';
import { currentUserId } from '../../../lib/auth';
export const dynamic = 'force-dynamic';

// Поиск GIF и стикеров через GIPHY. Ключ GIPHY_API_KEY хранится только на сервере (Vercel → Environment Variables).
export async function GET(req: NextRequest) {
  const id = await currentUserId();
  if (!id) return NextResponse.json({ error: 'Войдите в аккаунт' }, { status: 401 });
  const key = process.env.GIPHY_API_KEY;
  if (!key) return NextResponse.json({ error: 'not_configured', items: [] }, { status: 503 });

  const q = (req.nextUrl.searchParams.get('q') || '').trim().slice(0, 60);
  const type = req.nextUrl.searchParams.get('type') === 'stickers' ? 'stickers' : 'gifs';
  const offset = Math.min(Math.max(Number(req.nextUrl.searchParams.get('offset')) || 0, 0), 200);
  const u = new URL(`https://api.giphy.com/v1/${type}/${q ? 'search' : 'trending'}`);
  u.searchParams.set('api_key', key);
  u.searchParams.set('limit', '18');
  u.searchParams.set('offset', String(offset));
  u.searchParams.set('rating', 'pg-13');
  u.searchParams.set('lang', 'ru');
  if (q) u.searchParams.set('q', q);

  try {
    const r = await fetch(u, { cache: 'no-store' });
    if (!r.ok) return NextResponse.json({ error: 'GIPHY недоступен', items: [] }, { status: 502 });
    const j: any = await r.json();
    const clean = (x: string) => String(x || '').split('?')[0];
    const items = (j.data || []).map((d: any) => ({
      id: d.id,
      title: d.title || '',
      preview: clean(d.images?.fixed_width?.webp || d.images?.fixed_width?.url),
      still: clean(d.images?.fixed_width_still?.url),
      url: clean(d.images?.fixed_height?.url || d.images?.original?.url),
    })).filter((x: any) => x.preview && x.url);
    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ error: 'Нет связи с GIPHY', items: [] }, { status: 502 });
  }
}

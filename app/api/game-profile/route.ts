import { NextRequest, NextResponse } from 'next/server';
import { sql } from '../../../lib/db';
import { currentUserId } from '../../../lib/auth';
export const dynamic = 'force-dynamic';

// Доп. поля профиля: ник на сервере и соцсети. Таблица создаётся сама при первом запросе.
let ready = false;
async function ensure(db: any) {
  if (ready) return;
  await db`CREATE TABLE IF NOT EXISTS user_game_profile(
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    minecraft_nick VARCHAR(24),
    discord VARCHAR(40),
    youtube_url TEXT,
    twitch_url TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  ready = true;
}
const pick = (r: any) => ({
  minecraft_nick: r?.minecraft_nick || '',
  discord: r?.discord || '',
  youtube_url: r?.youtube_url || '',
  twitch_url: r?.twitch_url || '',
});
const err = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function GET(req: NextRequest) {
  try {
    const db = sql();
    await ensure(db);
    const username = (req.nextUrl.searchParams.get('username') || '').trim();
    if (username) {
      if (!/^[A-Za-z0-9_]{3,24}$/.test(username)) return NextResponse.json(pick(null));
      const r = await db`SELECT g.minecraft_nick,g.discord,g.youtube_url,g.twitch_url FROM user_game_profile g JOIN users u ON u.id=g.user_id WHERE u.username ILIKE ${username} LIMIT 1`;
      return NextResponse.json(pick(r[0]));
    }
    const id = await currentUserId();
    if (!id) return err('Войдите в аккаунт', 401);
    const r = await db`SELECT minecraft_nick,discord,youtube_url,twitch_url FROM user_game_profile WHERE user_id=${id} LIMIT 1`;
    return NextResponse.json(pick(r[0]));
  } catch {
    return NextResponse.json(pick(null));
  }
}

export async function PUT(req: NextRequest) {
  try {
    const id = await currentUserId();
    if (!id) return err('Войдите в аккаунт', 401);
    let b: any = {};
    try { b = await req.json(); } catch {}
    const nick = String(b.minecraft_nick ?? '').trim();
    const discord = String(b.discord ?? '').trim().replace(/^@/, '');
    const yt = String(b.youtube_url ?? '').trim();
    const tw = String(b.twitch_url ?? '').trim();
    if (nick && !/^[A-Za-z0-9_. ]{3,24}$/.test(nick)) return err('Ник на сервере: 3–24 символа, латиница, цифры, пробел, _ или .');
    if (discord && !/^[A-Za-z0-9_.]{2,32}$/.test(discord)) return err('Discord: 2–32 символа, латиница, цифры, _ или .');
    if (yt && !/^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\/[^\s]{1,200}$/i.test(yt)) return err('YouTube: ссылка вида https://youtube.com/@channel');
    if (tw && !/^https:\/\/(www\.)?twitch\.tv\/[A-Za-z0-9_]{2,40}\/?$/i.test(tw)) return err('Twitch: ссылка вида https://twitch.tv/username');
    const db = sql();
    await ensure(db);
    await db`INSERT INTO user_game_profile(user_id,minecraft_nick,discord,youtube_url,twitch_url)
      VALUES(${id},${nick || null},${discord || null},${yt || null},${tw || null})
      ON CONFLICT (user_id) DO UPDATE SET minecraft_nick=EXCLUDED.minecraft_nick,discord=EXCLUDED.discord,
        youtube_url=EXCLUDED.youtube_url,twitch_url=EXCLUDED.twitch_url,updated_at=NOW()`;
    return NextResponse.json({ ok: true, ...pick({ minecraft_nick: nick, discord, youtube_url: yt, twitch_url: tw }) });
  } catch {
    return err('Не удалось сохранить', 500);
  }
}

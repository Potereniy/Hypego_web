import { NextRequest, NextResponse } from 'next/server';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { sql } from '../../../../lib/db';
import { currentUserId } from '../../../../lib/auth';
export const dynamic = 'force-dynamic';

// Загрузка аватарки и баннера клана. Доступна главе и заместителям этого клана.
export async function POST(req: NextRequest) {
  const id = await currentUserId();
  if (!id) return NextResponse.json({ error: 'Войдите в аккаунт' }, { status: 401 });
  if (!process.env.BLOB_READ_WRITE_TOKEN) return NextResponse.json({ error: 'Загрузка недоступна: настройте BLOB_READ_WRITE_TOKEN в Vercel' }, { status: 503 });
  try {
    const body = (await req.json()) as HandleUploadBody;
    const result = await handleUpload({
      body, request: req,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        if (!/^clan-(avatar|banner)-[a-zA-Z0-9._-]+$/.test(pathname)) throw new Error('Некорректное имя файла');
        let p: any = {};
        try { p = JSON.parse(clientPayload || '{}'); } catch {}
        const row = (await sql()`SELECT CASE WHEN c.owner_id=${id} THEN 'leader' ELSE COALESCE((SELECT rank FROM clan_members WHERE clan_id=c.id AND user_id=${id}),'') END AS myrank
          FROM clans c WHERE c.id=${String(p.clan_id || '')} LIMIT 1`.catch(() => []))[0];
        if (!row || !['leader', 'deputy'].includes(row.myrank)) throw new Error('Менять оформление клана могут глава и заместители');
        const banner = pathname.startsWith('clan-banner');
        return {
          allowedContentTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
          maximumSizeInBytes: (banner ? 6 : 3) * 1024 * 1024,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ userId: id }),
        };
      },
      onUploadCompleted: async () => {},
    });
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Ошибка загрузки' }, { status: 400 });
  }
}

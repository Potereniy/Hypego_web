import { NextRequest, NextResponse } from 'next/server';
import { sql } from '../../../lib/db';
import { currentUserId } from '../../../lib/auth';

export const dynamic = 'force-dynamic';

const STAFF = ['owner', 'deputy', 'management', 'curator', 'tech_admin', 'moderator'];
const err = (message: string, status = 400) =>
  NextResponse.json({ error: message }, { status });

async function isStaff(db: any, id: string | null) {
  if (!id) return false;
  const result = await db`
    SELECT 1 FROM user_roles
    WHERE user_id = ${id} AND role_id = ANY(${STAFF})
    LIMIT 1
  `;
  return result.length > 0;
}

export async function GET(req: NextRequest) {
  try {
    const db = sql();
    const query = req.nextUrl.searchParams;
    const id = await currentUserId();
    const staff = await isStaff(db, id);
    const topicId = query.get('topic');
    const sectionSlug = query.get('section');

    if (topicId) {
      const topics = await db`
        SELECT t.id, t.title, t.pinned, t.locked, t.author_id,
               s.slug AS section_slug, u.username AS author
        FROM forum_topics t
        JOIN forum_sections s ON s.id = t.section_id
        JOIN users u ON u.id = t.author_id
        WHERE t.id = ${topicId}
        LIMIT 1
      `;
      if (!topics.length) return err('Тема не найдена', 404);

      const posts = await db`
        SELECT p.id, p.body, p.created_at, p.author_id, u.username AS author
        FROM forum_posts p
        JOIN users u ON u.id = p.author_id
        WHERE p.topic_id = ${topicId}
        ORDER BY p.created_at ASC
        LIMIT 300
      `;

      return NextResponse.json({
        topic: topics[0], posts, me: id, staff, authed: !!id,
      });
    }

    if (sectionSlug) {
      const sections = await db`
        SELECT id, slug, title, descr
        FROM forum_sections
        WHERE slug = ${sectionSlug}
        LIMIT 1
      `;
      if (!sections.length) return err('Раздел не найден', 404);

      const topics = await db`
        SELECT t.id, t.title, t.pinned, t.locked, t.last_post_at,
               u.username AS author,
               (SELECT COUNT(*)::int FROM forum_posts p WHERE p.topic_id = t.id) AS posts
        FROM forum_topics t
        JOIN users u ON u.id = t.author_id
        WHERE t.section_id = ${sections[0].id}
        ORDER BY t.pinned DESC, t.last_post_at DESC
        LIMIT 100
      `;

      return NextResponse.json({
        section: sections[0], topics, authed: !!id, staff,
      });
    }

    const sections = await db`
      SELECT s.slug, s.title, s.descr,
             (SELECT COUNT(*)::int FROM forum_topics t WHERE t.section_id = s.id) AS topics
      FROM forum_sections s
      ORDER BY s.sort
    `;
    return NextResponse.json({ sections, authed: !!id, staff });
  } catch (error) {
    console.error('Forum GET error:', error);
    return err('Форум временно недоступен. Проверьте подключение к базе данных.', 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const id = await currentUserId();
    if (!id) return err('Войдите в аккаунт', 401);

    const db = sql();
    const payload: any = await req.json().catch(() => ({}));
    const body = String(payload.body ?? '').trim();
    const staff = await isStaff(db, id);

    if (payload.action === 'topic') {
      const title = String(payload.title ?? '').trim();
      if (title.length < 3 || title.length > 120) return err('Заголовок: 3–120 символов');
      if (!body || body.length > 5000) return err('Текст: 1–5000 символов');

      const sections = await db`
        SELECT id, slug FROM forum_sections
        WHERE slug = ${String(payload.section ?? '')}
        LIMIT 1
      `;
      if (!sections.length) return err('Раздел не найден', 404);
      if (sections[0].slug === 'news' && !staff) {
        return err('В новостях публикует только персонал', 403);
      }

      const created = await db`
        INSERT INTO forum_topics(section_id, author_id, title)
        VALUES (${sections[0].id}, ${id}, ${title})
        RETURNING id
      `;
      await db`
        INSERT INTO forum_posts(topic_id, author_id, body)
        VALUES (${created[0].id}, ${id}, ${body})
      `;
      return NextResponse.json({ ok: true, id: created[0].id });
    }

    if (payload.action === 'post') {
      if (!body || body.length > 5000) return err('Сообщение: 1–5000 символов');
      const topicId = String(payload.topic_id ?? '');
      const topics = await db`SELECT locked FROM forum_topics WHERE id = ${topicId} LIMIT 1`;
      if (!topics.length) return err('Тема не найдена', 404);
      if (topics[0].locked && !staff) return err('Тема закрыта', 403);

      await db`
        INSERT INTO forum_posts(topic_id, author_id, body)
        VALUES (${topicId}, ${id}, ${body})
      `;
      await db`UPDATE forum_topics SET last_post_at = NOW() WHERE id = ${topicId}`;
      return NextResponse.json({ ok: true });
    }

    if (payload.action === 'edit_topic') {
      const topicId = String(payload.topic_id ?? '');
      const title = String(payload.title ?? '').trim();
      if (title.length < 3 || title.length > 120) return err('Заголовок: 3–120 символов');
      const topics = await db`SELECT author_id FROM forum_topics WHERE id = ${topicId} LIMIT 1`;
      if (!topics.length) return err('Тема не найдена', 404);
      if (topics[0].author_id !== id && !staff) return err('Нет прав', 403);
      await db`UPDATE forum_topics SET title = ${title} WHERE id = ${topicId}`;
      return NextResponse.json({ ok: true });
    }

    if (payload.action === 'edit_post') {
      const postId = String(payload.post_id ?? '');
      if (!body || body.length > 5000) return err('Сообщение: 1–5000 символов');
      const posts = await db`SELECT author_id FROM forum_posts WHERE id = ${postId} LIMIT 1`;
      if (!posts.length) return err('Сообщение не найдено', 404);
      if (posts[0].author_id !== id && !staff) return err('Нет прав', 403);
      await db`UPDATE forum_posts SET body = ${body} WHERE id = ${postId}`;
      return NextResponse.json({ ok: true });
    }

    if (payload.action === 'delete_post') {
      const postId = String(payload.post_id ?? '');
      const posts = await db`SELECT author_id FROM forum_posts WHERE id = ${postId} LIMIT 1`;
      if (!posts.length) return err('Сообщение не найдено', 404);
      if (posts[0].author_id !== id && !staff) return err('Нет прав', 403);
      await db`DELETE FROM forum_posts WHERE id = ${postId}`;
      return NextResponse.json({ ok: true });
    }

    if (['pin', 'lock', 'delete_topic'].includes(payload.action)) {
      if (!staff) return err('Нет прав', 403);
      const topicId = String(payload.topic_id ?? '');
      const exists = await db`SELECT id FROM forum_topics WHERE id = ${topicId} LIMIT 1`;
      if (!exists.length) return err('Тема не найдена', 404);

      if (payload.action === 'pin') {
        await db`UPDATE forum_topics SET pinned = NOT pinned WHERE id = ${topicId}`;
      } else if (payload.action === 'lock') {
        await db`UPDATE forum_topics SET locked = NOT locked WHERE id = ${topicId}`;
      } else {
        await db`DELETE FROM forum_topics WHERE id = ${topicId}`;
      }
      return NextResponse.json({ ok: true });
    }

    return err('Неизвестное действие');
  } catch (error) {
    console.error('Forum POST error:', error);
    return err('Не удалось выполнить действие. Проверьте подключение к базе данных.', 500);
  }
}

'use client';

import { useEffect, useState } from 'react';

type View = { t: 'home' | 'sec' | 'topic'; k?: string };
const dt = (s: string) =>
  new Date(s).toLocaleString('ru-RU', {
    day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
  });

export default function ForumTab() {
  const [v, setV] = useState<View>({ t: 'home' });
  const [d, setD] = useState<any>(null);
  const [err, setErr] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [editingTopic, setEditingTopic] = useState(false);
  const [editingPost, setEditingPost] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async (view: View = v) => {
    setErr('');
    const query = view.t === 'sec'
      ? `?section=${encodeURIComponent(view.k || '')}`
      : view.t === 'topic'
        ? `?topic=${encodeURIComponent(view.k || '')}`
        : '';
    try {
      const r = await fetch(`/api/forum${query}`, { cache: 'no-store' });
      const j = await r.json();
      if (!r.ok) {
        setD(null);
        setErr(j.error || 'Не удалось загрузить форум');
        return;
      }
      setD(j);
    } catch {
      setD(null);
      setErr('Нет связи с сервером');
    }
  };

  useEffect(() => {
    setD(null);
    setEditingTopic(false);
    setEditingPost(null);
    load(v);
    // Navigation state is the only trigger for loading a view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.t, v.k]);

  const act = async (payload: any, after?: () => void) => {
    if (busy) return;
    setBusy(true);
    setErr('');
    try {
      const r = await fetch('/api/forum', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const j = await r.json();
      if (!r.ok) {
        setErr(j.error || 'Не удалось выполнить действие');
        return;
      }
      setTitle('');
      setBody('');
      setEditingTopic(false);
      setEditingPost(null);
      after ? after() : await load(v);
    } catch {
      setErr('Не удалось связаться с сервером');
    } finally {
      setBusy(false);
    }
  };

  const canEditTopic = !!d && v.t === 'topic' &&
    (d.topic?.author_id === d.me || d.staff);

  return (
    <section className="section">
      <div className="sectionHead">
        <div>
          <div className="eyebrow">HYPEGO / FORUM</div>
          <h2>Форум <em>проекта</em></h2>
        </div>
      </div>

      {v.t !== 'home' && (
        <div style={{ marginBottom: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="outline" type="button" onClick={() => setV({ t: 'home' })}>
            ← Все разделы
          </button>
          {v.t === 'topic' && d?.topic?.section_slug && (
            <button
              className="outline"
              type="button"
              onClick={() => setV({ t: 'sec', k: d.topic.section_slug })}
            >
              ← К разделу
            </button>
          )}
        </div>
      )}

      {err && <p role="alert" style={{ color: '#ff6a00' }}>{err}</p>}
      {!d && !err && <p className="muted">Загрузка…</p>}

      {d && v.t === 'home' && (
        <div className="featureGrid">
          {(Array.isArray(d.sections) ? d.sections : []).map((s: any) => (
            <button
              type="button"
              className="feature"
              key={s.slug}
              onClick={() => setV({ t: 'sec', k: s.slug })}
              style={{ cursor: 'pointer', textAlign: 'left', width: '100%', color: 'inherit', font: 'inherit' }}
            >
              <h3>{s.title}</h3>
              <p>{s.descr}</p>
              <small>Тем: {s.topics}</small>
            </button>
          ))}
          {!d.sections?.length && <p className="muted">Разделы не найдены.</p>}
        </div>
      )}

      {d && v.t === 'sec' && (
        <>
          <h3>{d.section?.title}</h3>
          {d.authed ? (
            <article className="panel form">
              <label>
                Новая тема
                <input
                  value={title}
                  maxLength={120}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Заголовок"
                />
              </label>
              <label>
                <textarea
                  rows={4}
                  maxLength={5000}
                  value={body}
                  onChange={e => setBody(e.target.value)}
                  placeholder="Текст темы"
                />
              </label>
              <button
                className="primary"
                type="button"
                disabled={busy || title.trim().length < 3 || !body.trim()}
                onClick={() => act({ action: 'topic', section: v.k, title, body })}
              >
                {busy ? 'Отправка…' : 'Создать тему'}
              </button>
            </article>
          ) : (
            <p className="muted">Войдите, чтобы создавать темы.</p>
          )}

          <div className="supportTicketList" style={{ maxHeight: 'none', marginTop: 14 }}>
            {(Array.isArray(d.topics) ? d.topics : []).map((t: any) => (
              <button
                type="button"
                key={t.id}
                className="supportTicket"
                onClick={() => setV({ t: 'topic', k: t.id })}
              >
                <strong>{t.pinned ? '📌 ' : ''}{t.locked ? '🔒 ' : ''}{t.title}</strong>
                <span>{t.author} · ответов: {Math.max(0, Number(t.posts) - 1)} · {dt(t.last_post_at)}</span>
              </button>
            ))}
            {!d.topics?.length && <p className="muted">Тем пока нет.</p>}
          </div>
        </>
      )}

      {d && v.t === 'topic' && d.topic && (
        <>
          <h3>{d.topic.pinned ? '📌 ' : ''}{d.topic.locked ? '🔒 ' : ''}{d.topic.title}</h3>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '8px 0' }}>
            {canEditTopic && (
              <button
                className="outline"
                type="button"
                onClick={() => {
                  setEditTitle(d.topic.title);
                  setEditingTopic(x => !x);
                }}
              >
                {editingTopic ? 'Отмена редактирования' : 'Редактировать тему'}
              </button>
            )}
            {d.staff && (
              <>
                <button className="outline" type="button" disabled={busy}
                  onClick={() => act({ action: 'pin', topic_id: v.k })}>Закрепить / открепить</button>
                <button className="outline" type="button" disabled={busy}
                  onClick={() => act({ action: 'lock', topic_id: v.k })}>Закрыть / открыть</button>
                <button className="outline" type="button" disabled={busy}
                  onClick={() => window.confirm('Удалить тему вместе со всеми сообщениями?') &&
                    act({ action: 'delete_topic', topic_id: v.k }, () => setV({ t: 'sec', k: d.topic.section_slug }))}>
                  Удалить тему
                </button>
              </>
            )}
          </div>

          {editingTopic && (
            <article className="panel form" style={{ marginBottom: 10 }}>
              <label>
                Заголовок
                <input value={editTitle} maxLength={120} onChange={e => setEditTitle(e.target.value)} />
              </label>
              <button className="primary" type="button" disabled={busy || editTitle.trim().length < 3}
                onClick={() => act({ action: 'edit_topic', topic_id: v.k, title: editTitle })}>
                Сохранить заголовок
              </button>
            </article>
          )}

          {(Array.isArray(d.posts) ? d.posts : []).map((p: any) => (
            <article className="panel" key={p.id} style={{ marginBottom: 10 }}>
              <b>{p.author}</b> <small className="muted">{dt(p.created_at)}</small>
              {editingPost === p.id ? (
                <div className="form">
                  <textarea rows={4} maxLength={5000} value={editBody}
                    onChange={e => setEditBody(e.target.value)} />
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button className="primary" type="button" disabled={busy || !editBody.trim()}
                      onClick={() => act({ action: 'edit_post', post_id: p.id, body: editBody })}>
                      Сохранить
                    </button>
                    <button className="outline" type="button" onClick={() => setEditingPost(null)}>
                      Отмена
                    </button>
                  </div>
                </div>
              ) : (
                <p style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{p.body}</p>
              )}
              {(p.author_id === d.me || d.staff) && editingPost !== p.id && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button className="outline" type="button" onClick={() => {
                    setEditingPost(p.id);
                    setEditBody(p.body);
                  }}>Редактировать</button>
                  <button className="outline" type="button" disabled={busy}
                    onClick={() => window.confirm('Удалить сообщение?') &&
                      act({ action: 'delete_post', post_id: p.id })}>Удалить</button>
                </div>
              )}
            </article>
          ))}

          {d.authed && (!d.topic.locked || d.staff) ? (
            <article className="panel form">
              <textarea rows={3} maxLength={5000} value={body}
                onChange={e => setBody(e.target.value)} placeholder="Ваш ответ" />
              <button className="primary" type="button" disabled={busy || !body.trim()}
                onClick={() => act({ action: 'post', topic_id: v.k, body })}>
                {busy ? 'Отправка…' : 'Ответить'}
              </button>
            </article>
          ) : (
            <p className="muted">{d.topic.locked ? 'Тема закрыта.' : 'Войдите, чтобы отвечать.'}</p>
          )}
        </>
      )}
    </section>
  );
}

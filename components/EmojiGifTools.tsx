'use client';

import { useEffect, useState } from 'react';
import { isAllowedGifUrl, encodeGif } from '../lib/gif-url';

const EMOJIS = [
  '😀', '😂', '🥹', '😍', '😎', '😭',
  '🤔', '😡', '🔥', '❤️', '💜', '💀',
  '✨', '🎮', '👑', '💯', '👍', '👎',
  '🤝', '🎉', '⚡', '👀', '🚀', '🐱',
];


export function EmojiGifTools({
  value,
  onChange,
  maxLength,
}: {
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
}) {
  const [showEmojis, setShowEmojis] = useState(false);
  const [gifUrl, setGifUrl] = useState('');
  const [gifError, setGifError] = useState('');
  const [showGifs, setShowGifs] = useState(false);
  const [kind, setKind] = useState<'gifs' | 'stickers'>('gifs');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const [anim, setAnim] = useState(false);
  const [items, setItems] = useState<{ id: string; title: string; preview: string; still: string; url: string }[]>([]);
  const [gifLoading, setGifLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [gifState, setGifState] = useState<'' | 'off' | 'auth' | 'err'>('');

  // анимированные превью по умолчанию только там, где есть мышь: на телефоне они тормозят и «рвутся»
  useEffect(() => {
    try {
      const v = localStorage.getItem('hgGifAnim');
      setAnim(v === null ? window.matchMedia('(hover: hover)').matches : v === '1');
    } catch {}
  }, []);

  useEffect(() => {
    if (!showGifs) return;
    let alive = true;
    setGifLoading(true);
    const t = setTimeout(() => {
      fetch(`/api/gifs?type=${kind}&q=${encodeURIComponent(q.trim())}&offset=${page * 18}`)
        .then(async r => ({ s: r.status, j: await r.json().catch(() => ({})) }))
        .then(({ s, j }) => {
          if (!alive) return;
          setGifState(s === 503 ? 'off' : s === 401 ? 'auth' : s >= 400 ? 'err' : '');
          const got = Array.isArray(j.items) ? j.items : [];
          setItems(prev => (page === 0 ? got : [...prev, ...got]));
          setHasMore(got.length >= 18);
        })
        .catch(() => { if (alive) { setGifState('err'); if (page === 0) setItems([]); setHasMore(false); } })
        .finally(() => { if (alive) setGifLoading(false); });
    }, q && page === 0 ? 400 : 0);
    return () => { alive = false; clearTimeout(t); };
  }, [showGifs, kind, q, page]);

  function switchKind(k: 'gifs' | 'stickers') { setKind(k); setPage(0); setItems([]); }
  function toggleAnim() {
    const v = !anim;
    setAnim(v);
    try { localStorage.setItem('hgGifAnim', v ? '1' : '0'); } catch {}
  }

  function pickGif(url: string) {
    if (!isAllowedGifUrl(url)) return;
    const next = value.trim() ? `${value.trim()} ${encodeGif(url)}` : encodeGif(url);
    if (next.length > maxLength) {
      setGifError('GIF не помещается в лимит сообщения.');
      return;
    }
    setGifError('');
    onChange(next);
    setShowGifs(false);
  }

  function insertEmoji(emoji: string) {
    if (value.length + emoji.length > maxLength) return;
    onChange(value + emoji);
  }

  function addGif() {
    const url = gifUrl.trim();

    if (!isAllowedGifUrl(url)) {
      setGifError(
        'Нужна HTTPS-ссылка с giphy.com или tenor.com.'
      );
      return;
    }

    const marker = encodeGif(url);
    const next = value.trim()
      ? `${value.trim()} ${marker}`
      : marker;

    if (next.length > maxLength) {
      setGifError('Ссылка на GIF превышает лимит сообщения.');
      return;
    }

    onChange(next);
    setGifUrl('');
    setGifError('');
  }

  return (
    <div className="emojiGifTools">
      <div className="emojiGifButtons">
        <button
          type="button"
          className="outline"
          onClick={() => setShowEmojis(v => !v)}
          aria-expanded={showEmojis}
        >
          😀 Эмодзи
        </button>
        <button
          type="button"
          className="outline"
          onClick={() => setShowGifs(v => !v)}
          aria-expanded={showGifs}
        >
          🎞 GIF и стикеры
        </button>
      </div>

      {showEmojis && (
        <div className="emojiGifGrid">
          {EMOJIS.map(emoji => (
            <button
              type="button"
              key={emoji}
              onClick={() => insertEmoji(emoji)}
              aria-label={`Вставить ${emoji}`}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      {showGifs && (
        <div className="gifPanel">
          <div className="gifHead">
            <div className="gifTabs">
              <button type="button" className={kind === 'gifs' ? 'on' : ''} onClick={() => switchKind('gifs')}>GIF</button>
              <button type="button" className={kind === 'stickers' ? 'on' : ''} onClick={() => switchKind('stickers')}>Стикеры</button>
            </div>
            <button type="button" className={'gifAnimToggle' + (anim ? ' on' : '')} onClick={toggleAnim} aria-pressed={anim} title="Анимация в превью">
              {anim ? '⏸ Анимация' : '▶ Анимация'}
            </button>
          </div>
          <input type="search" value={q} onChange={e => { setQ(e.target.value); setPage(0); }} placeholder="Поиск: привет, ура, gg…" aria-label="Поиск GIF" />
          {gifState === 'off' && <p className="gifNote">Поиск пока не подключён: добавьте GIPHY_API_KEY в настройках сервера. Пока можно вставить ссылку ниже.</p>}
          {gifState === 'auth' && <p className="gifNote">Войдите в аккаунт, чтобы искать GIF.</p>}
          {gifState === 'err' && <p className="gifNote">Не удалось загрузить GIF, попробуйте позже.</p>}
          {gifLoading && !items.length && !gifState && <p className="gifNote">Загружаем…</p>}
          {!gifLoading && !gifState && !items.length && <p className="gifNote">Ничего не нашлось.</p>}
          {items.length > 0 && (
            <div className={'gifGrid ' + kind}>
              {items.map(it => (
                <button type="button" key={it.id} className="gifCell" onClick={() => pickGif(it.url)} title={it.title} aria-label={it.title || 'GIF'}>
                  <img src={anim ? it.preview : (it.still || it.preview)} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
                </button>
              ))}
              {hasMore && (
                <button type="button" className="gifMore" disabled={gifLoading} onClick={() => setPage(p => p + 1)}>
                  {gifLoading ? 'Загружаем…' : 'Показать ещё'}
                </button>
              )}
            </div>
          )}
          <p className="gifNote">Powered by <a href="https://giphy.com" target="_blank" rel="noopener noreferrer">GIPHY</a></p>
        </div>
      )}

      <div className="emojiGifUrlRow">
        <input
          type="url"
          value={gifUrl}
          onChange={e => {
            setGifUrl(e.target.value);
            setGifError('');
          }}
          placeholder="Или вставь ссылку на GIF (GIPHY / Tenor)"
          aria-label="Ссылка на GIF"
        />
        <button
          type="button"
          className="outline"
          onClick={addGif}
          disabled={!gifUrl.trim()}
        >
          Добавить GIF
        </button>
      </div>

      {gifError && (
        <p className="emojiGifError" role="alert">
          {gifError}
        </p>
      )}
    </div>
  );
}

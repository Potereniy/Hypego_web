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
  const [items, setItems] = useState<{ id: string; title: string; preview: string; url: string }[]>([]);
  const [gifLoading, setGifLoading] = useState(false);
  const [gifState, setGifState] = useState<'' | 'off' | 'auth' | 'err'>('');

  useEffect(() => {
    if (!showGifs) return;
    let alive = true;
    setGifLoading(true);
    const t = setTimeout(() => {
      fetch(`/api/gifs?type=${kind}&q=${encodeURIComponent(q.trim())}`)
        .then(async r => ({ s: r.status, j: await r.json().catch(() => ({})) }))
        .then(({ s, j }) => {
          if (!alive) return;
          setGifState(s === 503 ? 'off' : s === 401 ? 'auth' : s >= 400 ? 'err' : '');
          setItems(Array.isArray(j.items) ? j.items : []);
        })
        .catch(() => { if (alive) { setGifState('err'); setItems([]); } })
        .finally(() => { if (alive) setGifLoading(false); });
    }, q ? 400 : 0);
    return () => { alive = false; clearTimeout(t); };
  }, [showGifs, kind, q]);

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
          <div className="gifTabs">
            <button type="button" className={kind === 'gifs' ? 'on' : ''} onClick={() => setKind('gifs')}>GIF</button>
            <button type="button" className={kind === 'stickers' ? 'on' : ''} onClick={() => setKind('stickers')}>Стикеры</button>
          </div>
          <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Поиск: привет, ура, gg…" aria-label="Поиск GIF" />
          {gifState === 'off' && <p className="gifNote">Поиск пока не подключён: добавьте GIPHY_API_KEY в настройках сервера. Пока можно вставить ссылку ниже.</p>}
          {gifState === 'auth' && <p className="gifNote">Войдите в аккаунт, чтобы искать GIF.</p>}
          {gifState === 'err' && <p className="gifNote">Не удалось загрузить GIF, попробуйте позже.</p>}
          {gifLoading && !items.length && !gifState && <p className="gifNote">Загружаем…</p>}
          {!gifLoading && !gifState && !items.length && <p className="gifNote">Ничего не нашлось.</p>}
          {items.length > 0 && (
            <div className="gifGrid">
              {items.map(it => (
                <button type="button" key={it.id} onClick={() => pickGif(it.url)} title={it.title} aria-label={it.title || 'GIF'}>
                  <img src={it.preview} alt="" loading="lazy" referrerPolicy="no-referrer" />
                </button>
              ))}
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

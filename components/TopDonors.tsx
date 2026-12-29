'use client';
import { useEffect, useState } from 'react';
import Avatar from './Avatar';

const rub = (k: number | string) => (Number(k) / 100).toLocaleString('ru-RU', { maximumFractionDigits: 0 }) + ' ₽';
const MEDAL = ['🥇', '🥈', '🥉'];

export default function TopDonors() {
  const [list, setList] = useState<any[] | null>(null);
  useEffect(() => {
    fetch('/api/home-stats?kind=donors').then(r => r.json()).then(j => setList(j.donors || [])).catch(() => setList([]));
  }, []);
  return (
    <section className="topDonors">
      <div className="eyebrow">HYPEGO COMMUNITY</div>
      <h2>Топ <em>донатеров</em></h2>
      {list === null && <p className="muted">Загружаем…</p>}
      {list && list.length === 0 && <p className="muted">Пока здесь пусто. Станьте первым!</p>}
      {list && list.length > 0 && (
        <ol className="donorList">
          {list.map((d, i) => (
            <li key={d.id}>
              <a href={'/player/' + encodeURIComponent(d.username)} className={'donorRow place' + (i + 1)}>
                <span className="donorPlace">{i < 3 ? MEDAL[i] : i + 1}</span>
                <Avatar className="avatar smallAvatar" frame={d.avatar_frame || 'none'} src={d.avatar_url} fallback={String(d.display_name || d.username || '?').slice(0, 1).toUpperCase()} />
                <span className="donorName">
                  <strong className={`nickname-effect-${d.nickname_effect || 'none'}`} style={{ color: d.nickname_color || undefined }}>{d.display_name || d.username}</strong>
                  <small>{rub(d.total_kopecks)}</small>
                </span>
              </a>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

'use client';
import { useEffect, useRef, useState } from 'react';
import Avatar from './Avatar';

function ago(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 90) return 'только что';
  if (s < 3600) return Math.round(s / 60) + ' мин назад';
  if (s < 86400) return Math.round(s / 3600) + ' ч назад';
  return Math.round(s / 86400) + ' дн назад';
}

// Лента последних покупок: сама плавно едет, листается пальцем/колёсиком/стрелками, при касании останавливается.
export default function PurchaseTicker() {
  const [items, setItems] = useState<any[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const resumeAt = useRef(0);

  useEffect(() => {
    fetch('/api/home-stats?kind=purchases').then(r => r.json()).then(j => setItems(j.purchases || [])).catch(() => setItems([]));
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el || items.length === 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0, last = performance.now(), acc = 0;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 64); last = now;
      if (!paused.current && now >= resumeAt.current && el.scrollWidth > el.clientWidth + 4) {
        acc += dt * 0.045;               // ~45 px/сек
        const whole = Math.floor(acc);
        if (whole) { el.scrollLeft += whole; acc -= whole; }
        const half = el.scrollWidth / 2;  // список продублирован, поэтому «шов» в середине незаметен
        if (el.scrollLeft >= half) el.scrollLeft -= half;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [items]);

  const hold = (ms = 3500) => { resumeAt.current = performance.now() + ms; };
  const onScroll = () => {
    const el = box.current; if (!el) return;
    const half = el.scrollWidth / 2;
    if (el.scrollLeft <= 0) el.scrollLeft += half;   // можно листать назад бесконечно
  };

  if (items.length === 0) return null;
  const loop = [...items, ...items];
  return (
    <section className="purchaseTicker" aria-label="Последние покупки игроков">
      <div className="purchaseTickerHead"><div className="eyebrow">LIVE</div><h3>Последние <em>покупки</em></h3></div>
      <div
        className="tickerTrack" ref={box} tabIndex={0}
        onMouseEnter={() => { paused.current = true; }}
        onMouseLeave={() => { paused.current = false; hold(800); }}
        onTouchStart={() => { paused.current = true; }}
        onTouchEnd={() => { paused.current = false; hold(3000); }}
        onWheel={() => hold(2500)}
        onPointerDown={() => hold(3000)}
        onScroll={onScroll}
        onKeyDown={e => { if (e.key === 'ArrowRight') { box.current?.scrollBy({ left: 260, behavior: 'smooth' }); hold(); } if (e.key === 'ArrowLeft') { box.current?.scrollBy({ left: -260, behavior: 'smooth' }); hold(); } }}
      >
        {loop.map((p, i) => (
          <a key={p.id + '-' + i} className="tickerItem" href={'/player/' + encodeURIComponent(p.username)} aria-hidden={i >= items.length ? true : undefined} tabIndex={i >= items.length ? -1 : 0}>
            <Avatar className="avatar smallAvatar" frame={p.avatar_frame || 'none'} src={p.avatar_url} fallback={String(p.display_name || p.username || '?').slice(0, 1).toUpperCase()} />
            <span className="tickerText">
              <strong className={`nickname-effect-${p.nickname_effect || 'none'}`} style={{ color: p.nickname_color || undefined }}>{p.display_name || p.username}</strong>
              <span>купил(а) <b>{p.product_name}</b></span>
              <small>{ago(p.created_at)}</small>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';

const SLIDES = [
  { id: 1, image: '/hero/pose-1.jpg', badge: 'Уютная атмосфера', title: 'Добро пожаловать в HypeGO', description: 'Твоё ламповое пространство для игры, общения и тёплых встреч.' },
  { id: 2, image: '/hero/pose-2.jpg', badge: 'Всегда рядом', title: 'Поддержка без суеты', description: 'Помощь с аккаунтом и вопросы — по-человечески, без роботов.' },
  { id: 3, image: '/hero/pose-3.jpg', badge: 'Своя тусовка', title: 'Находи своих людей', description: 'Знакомься с игроками, собирай пати и делись моментами.' },
  { id: 4, image: '/hero/pose-4.jpg', badge: 'Просто и удобно', title: 'Создано для телефона', description: 'Управляй профилем и следи за новостями в пару касаний.' },
  { id: 5, image: '/hero/pose-5.jpg', badge: 'Поехали!', title: 'Всё готово к старту', description: 'Заходи в портал и чувствуй себя как дома.' },
];

export default function MobileOnboarding({ onFinish }: { onFinish?: () => void }) {
  const [current, setCurrent] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const isLast = current === SLIDES.length - 1;

  const finish = () => (onFinish ? onFinish() : (window.location.href = '/'));
  const next = () => (isLast ? finish() : setCurrent((p) => p + 1));
  const prev = () => current > 0 && setCurrent((p) => p - 1);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 50) next();
    if (diff < -50) prev();
    touchStartX.current = null;
  };

  const slide = SLIDES[current];

  return (
    <div className="cozy-onboarding" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="cozy-bg">
        {SLIDES.map((s, i) => (
          <div key={s.id} className={`cozy-bg-slide ${i === current ? 'active' : ''}`}>
            <Image src={s.image} alt={s.title} fill priority={i === 0} className="object-cover object-center" />
          </div>
        ))}
        <div className="cozy-overlay" />
        <div className="cozy-glow" />
      </div>

      <header className="cozy-header">
        <div className="cozy-progress">
          {SLIDES.map((s, i) => (
            <button key={s.id} onClick={() => setCurrent(i)} className={`cozy-bar ${i <= current ? 'filled' : ''}`} />
          ))}
        </div>
        {!isLast && <button className="cozy-skip" onClick={finish}>Пропустить</button>}
      </header>

      <main className="cozy-content">
        <div className="cozy-card">
          <span className="cozy-badge">{slide.badge}</span>
          <h1 className="cozy-title">{slide.title}</h1>
          <p className="cozy-desc">{slide.description}</p>
          <div className="cozy-actions">
            {current > 0 && <button type="button" onClick={prev} className="cozy-btn-back">←</button>}
            <button type="button" onClick={next} className="cozy-btn-next">{isLast ? 'Войти в HypeGO' : 'Далее'}</button>
          </div>
        </div>
      </main>
    </div>
  );
}

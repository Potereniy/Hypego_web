'use client';
import { useEffect, useState } from 'react';

// Переключатель светлой/тёмной темы и кнопка тура по сайту: живут в верхнем меню и в выдвижном меню профиля.
export function ThemeToggle({ variant = 'icon' }: { variant?: 'icon' | 'drawer' }) {
  const [t, setT] = useState('dark');
  useEffect(() => {
    const sync = () => setT(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
    sync();
    window.addEventListener('hg-theme', sync);
    return () => window.removeEventListener('hg-theme', sync);
  }, []);
  const toggle = () => {
    const n = t === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('hg_theme', n); } catch {}
    document.documentElement.dataset.theme = n;
    window.dispatchEvent(new Event('hg-theme'));
  };
  const icon = t === 'dark' ? '☀' : '☾';
  const label = t === 'dark' ? 'Светлая тема' : 'Тёмная тема';
  if (variant === 'drawer') return <button type="button" className="themeToggle" onClick={toggle}>{icon} <span>{label}</span><b>›</b></button>;
  return <button type="button" className="hdrIcon themeToggle" onClick={toggle} title={label} aria-label={label}>{icon}</button>;
}

export function TourButton({ variant = 'icon', onDone }: { variant?: 'icon' | 'drawer'; onDone?: () => void }) {
  const go = () => { window.dispatchEvent(new Event('hg-onboarding')); onDone?.(); };
  if (variant === 'drawer') return <button type="button" onClick={go}>? <span>Тур по сайту</span><b>›</b></button>;
  return <button type="button" className="hdrIcon" onClick={go} title="Тур по сайту" aria-label="Тур по сайту">?</button>;
}

'use client';
import { useEffect, useState } from 'react';

// Карточка в настройках профиля: ник на сервере и дополнительные соцсети.
export default function GameProfileForm() {
  const [f, setF] = useState({ minecraft_nick: '', discord: '', youtube_url: '', twitch_url: '' });
  const [msg, setMsg] = useState('');
  const [bad, setBad] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    fetch('/api/game-profile').then(r => (r.ok ? r.json() : null)).then(j => { if (j && !j.error) setF(v => ({ ...v, ...j })); }).catch(() => {});
  }, []);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF(v => ({ ...v, [k]: e.target.value }));
  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg('');
    try {
      const r = await fetch('/api/game-profile', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
      const j = await r.json();
      setBad(!r.ok); setMsg(r.ok ? 'Сохранено' : j.error || 'Ошибка');
    } catch { setBad(true); setMsg('Нет связи'); }
    setBusy(false);
  }
  return (
    <form className="panel form profileSettingsCard" onSubmit={save}>
      <div className="profileCardHeading"><div><div className="eyebrow">GAME PROFILE</div><h3>Игровой профиль и соцсети</h3></div><span className="profileCardIcon">⛏</span></div>
      <label>Ник на сервере (Minecraft)<input value={f.minecraft_nick} onChange={set('minecraft_nick')} maxLength={24} placeholder="Как тебя зовут в игре" /></label>
      <label>Discord<input value={f.discord} onChange={set('discord')} maxLength={40} placeholder="username без @" /></label>
      <label>YouTube<input type="url" value={f.youtube_url} onChange={set('youtube_url')} maxLength={200} placeholder="https://youtube.com/@channel" /></label>
      <label>Twitch<input type="url" value={f.twitch_url} onChange={set('twitch_url')} maxLength={80} placeholder="https://twitch.tv/username" /></label>
      <button className="primary" disabled={busy}>{busy ? 'Сохраняем…' : 'Сохранить'}</button>
      {msg && <p style={{ color: bad ? '#ff6a6a' : '#7ee787', margin: '8px 0 0' }}>{msg}</p>}
      <p className="muted" style={{ margin: '8px 0 0' }}>VK и Telegram указываются выше, в личной информации.</p>
    </form>
  );
}

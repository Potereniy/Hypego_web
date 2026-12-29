'use client';
import { useEffect, useState } from 'react';

type U = { id: string; username: string; display_name?: string; balance: number | string };
const rub = (k: number | string) => (Number(k) / 100).toLocaleString('ru-RU', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' ₽';
const MODES = [
  { id: 'add', title: 'Начислить', hint: 'Добавить к балансу' },
  { id: 'sub', title: 'Списать', hint: 'Вычесть из баланса' },
  { id: 'set', title: 'Установить', hint: 'Точное значение' },
] as const;

// Админ-панель: ручная правка основного (рублёвого) баланса, например если игрок оплатил, а баланс не изменился.
export default function AdminBalance({ onNotice }: { onNotice: (m: string) => void }) {
  const [q, setQ] = useState('');
  const [found, setFound] = useState<U[]>([]);
  const [user, setUser] = useState<U | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [mode, setMode] = useState<'add' | 'sub' | 'set'>('add');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user || q.trim().length < 2) { setFound([]); return; }
    const t = setTimeout(() => {
      fetch('/api/admin-balance?q=' + encodeURIComponent(q.trim())).then(r => r.json()).then(j => setFound(j.users || [])).catch(() => setFound([]));
    }, 300);
    return () => clearTimeout(t);
  }, [q, user]);

  async function open(id: string) {
    const r = await fetch('/api/admin-balance?user_id=' + id);
    const j = await r.json();
    if (!r.ok) return onNotice(j.error || 'Ошибка');
    setUser(j.user); setHistory(j.history || []); setFound([]); setConfirm(false);
  }
  const cur = user ? Number(user.balance) : 0;
  const n = Math.round(Number(amount.replace(',', '.')) * 100);
  const okAmount = Number.isFinite(n) && (mode === 'set' ? n >= 0 : n >= 1) && amount.trim() !== '';
  const after = !okAmount ? null : mode === 'add' ? cur + n : mode === 'sub' ? cur - n : n;
  const valid = okAmount && reason.trim().length >= 3 && (after ?? 0) >= 0;

  async function apply() {
    if (!user || !valid || busy) return;
    setBusy(true);
    try {
      const r = await fetch('/api/admin-balance', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user_id: user.id, mode, amount, reason }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Ошибка');
      onNotice(`Баланс ${user.username}: ${rub(j.before)} → ${rub(j.after)}`);
      setAmount(''); setReason(''); setConfirm(false);
      await open(user.id);
    } catch (e: any) { onNotice(e.message || 'Ошибка'); setConfirm(false); }
    setBusy(false);
  }

  return (
    <section className="panel adminBal">
      <div className="eyebrow">PAYMENTS</div>
      <h2>Баланс игрока</h2>
      <p className="muted">Для случаев, когда игрок оплатил, а баланс не изменился. Каждое изменение записывается в журнал с вашим именем и причиной.</p>

      {!user ? (
        <>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Ник игрока (от 2 букв)" aria-label="Ник игрока" maxLength={40} />
          {found.length > 0 && (
            <div className="adminBalList">
              {found.map(u => (
                <button type="button" key={u.id} className="adminBalRow" onClick={() => open(u.id)}>
                  <strong>{u.display_name || u.username}</strong><span>@{u.username}</span><b>{rub(u.balance)}</b>
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="adminBalHead">
            <div><strong>{user.display_name || user.username}</strong><span> @{user.username}</span></div>
            <button type="button" className="outline" onClick={() => { setUser(null); setQ(''); setAmount(''); setReason(''); setConfirm(false); }}>Другой игрок</button>
          </div>
          <div className="adminBalCur"><span>Текущий баланс</span><strong>{rub(cur)}</strong></div>

          <div className="adminBalModes" role="radiogroup">
            {MODES.map(m => (
              <button type="button" role="radio" aria-checked={mode === m.id} key={m.id} className={mode === m.id ? 'on' : ''} onClick={() => { setMode(m.id); setConfirm(false); }}>
                <strong>{m.title}</strong><small>{m.hint}</small>
              </button>
            ))}
          </div>

          <label>Сумма, ₽
            <input type="number" inputMode="decimal" min="0" step="0.01" value={amount} onChange={e => { setAmount(e.target.value); setConfirm(false); }} placeholder={mode === 'set' ? 'Новый баланс' : 'Например, 500'} />
          </label>
          <label>Причина (обязательно)
            <textarea rows={2} maxLength={200} value={reason} onChange={e => { setReason(e.target.value); setConfirm(false); }} placeholder="Например: оплата 500 ₽ через СБП, платёж №12345, баланс не пришёл" />
          </label>

          {after !== null && (
            <div className={'adminBalPreview' + (after < 0 ? ' bad' : '')}>
              {after < 0 ? 'Недостаточно средств: баланс не может стать отрицательным' : <>Было <b>{rub(cur)}</b> → станет <b>{rub(after)}</b></>}
            </div>
          )}

          {!confirm
            ? <button type="button" className="primary" disabled={!valid || busy} onClick={() => setConfirm(true)}>Применить…</button>
            : <div className="adminBalConfirm">
                <span>Подтвердить изменение баланса игрока <b>{user.username}</b>?</span>
                <button type="button" className="primary" disabled={busy} onClick={apply}>{busy ? 'Сохраняем…' : 'Да, изменить'}</button>
                <button type="button" className="outline" disabled={busy} onClick={() => setConfirm(false)}>Отмена</button>
              </div>}

          <h3 className="adminBalH">Последние изменения</h3>
          {history.length === 0 ? <p className="muted">Ручных изменений пока не было.</p> : (
            <div className="adminBalHistory">
              {history.map(h => (
                <div key={h.id} className="adminBalHist">
                  <div><strong>{rub(h.balance_before_kopecks)} → {rub(h.balance_after_kopecks)}</strong><small>{h.mode === 'add' ? 'начислено' : h.mode === 'sub' ? 'списано' : 'установлено'} · {h.actor_username || '—'} · {new Date(h.created_at).toLocaleString('ru-RU')}</small></div>
                  <p>{h.reason}</p>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

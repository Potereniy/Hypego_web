'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { upload } from '@vercel/blob/client';

// Резервный канал техподдержки прямо на сайте: обращения, фото и видео, передача между агентами.
type Att = { url: string; name: string; type: string; size: number };
const CATS: Record<string, string> = {
  account: 'Аккаунт и вход', payments: 'Платежи и баланс', privileges: 'Привилегии и покупки',
  server: 'Проблема на сервере', player_complaint: 'Жалоба на игрока', staff_complaint: 'Жалоба на сотрудника', other: 'Другое',
};
const STATUS: Record<string, string> = { open: 'Новое', in_progress: 'В работе', closed: 'Закрыто' };
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime'];
const MAX_FILES = 5;

async function api(url: string, init?: RequestInit) {
  const r = await fetch('/api/' + url, { ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Ошибка запроса');
  return j;
}
const fmtSize = (n: number) => (n > 1048576 ? (n / 1048576).toFixed(1) + ' МБ' : Math.max(1, Math.round(n / 1024)) + ' КБ');
const when = (iso: string) => new Date(iso).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

// текст + вложения (они дописываются в конец сообщения служебным блоком)
function splitMessage(body: string): { text: string; atts: Att[] } {
  const m = String(body || '').match(/\n*\[\[HYPEGO_ATTACHMENTS:([\s\S]*)\]\]\s*$/);
  if (!m) return { text: String(body || ''), atts: [] };
  try { const atts = JSON.parse(m[1]); return { text: String(body).slice(0, m.index), atts: Array.isArray(atts) ? atts : [] }; }
  catch { return { text: String(body).slice(0, m.index), atts: [] }; }
}

function Attachments({ atts }: { atts: Att[] }) {
  if (!atts.length) return null;
  return (
    <div className="tktAtts">
      {atts.map((a, i) => a.type.startsWith('video/')
        ? <video key={i} src={a.url} controls preload="metadata" playsInline className="tktMedia" />
        : <a key={i} href={a.url} target="_blank" rel="noopener noreferrer" title={a.name}><img src={a.url} alt={a.name} loading="lazy" className="tktMedia" /></a>)}
    </div>
  );
}

function FilePicker({ files, setFiles, disabled }: { files: File[]; setFiles: (f: File[]) => void; disabled?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState('');
  function add(list: FileList | null) {
    if (!list) return;
    const next = [...files];
    for (const f of Array.from(list)) {
      if (!ALLOWED.includes(f.type)) { setErr(`«${f.name}»: формат не поддерживается (фото JPG/PNG/WebP/GIF или видео MP4/WebM/MOV)`); continue; }
      const max = f.type.startsWith('image/') ? 15 * 1048576 : 200 * 1048576;
      if (f.size > max) { setErr(`«${f.name}» слишком большой (фото до 15 МБ, видео до 200 МБ)`); continue; }
      if (next.length >= MAX_FILES) { setErr(`Не больше ${MAX_FILES} файлов`); break; }
      next.push(f); setErr('');
    }
    setFiles(next);
    if (ref.current) ref.current.value = '';
  }
  return (
    <div className="tktFiles">
      <input ref={ref} type="file" accept={ALLOWED.join(',')} multiple hidden onChange={e => add(e.target.files)} />
      <button type="button" className="outline" disabled={disabled || files.length >= MAX_FILES} onClick={() => ref.current?.click()}>📎 Фото или видео</button>
      {files.map((f, i) => (
        <span key={i} className="tktChip">{f.type.startsWith('video/') ? '🎬' : '🖼'} {f.name.length > 22 ? f.name.slice(0, 20) + '…' : f.name} · {fmtSize(f.size)}
          <button type="button" aria-label="Убрать файл" disabled={disabled} onClick={() => setFiles(files.filter((_, j) => j !== i))}>×</button></span>
      ))}
      {err && <p className="tktErr">{err}</p>}
    </div>
  );
}

async function uploadAll(files: File[]): Promise<Att[]> {
  const out: Att[] = [];
  for (const f of files) {
    const safe = f.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-60) || 'file';
    const blob = await upload(`support-${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safe}`, f, {
      access: 'public', handleUploadUrl: '/api/ticket-attachment/upload', clientPayload: JSON.stringify({ type: f.type }), multipart: f.size > 8 * 1048576,
    });
    out.push({ url: blob.url, name: f.name.slice(0, 120), type: f.type, size: f.size });
  }
  return out;
}

export default function SupportTickets({ user, onNotice }: { user: any; onNotice: (m: string) => void }) {
  const [view, setView] = useState<'list' | 'new' | 'thread'>('list');
  const [tickets, setTickets] = useState<any[]>([]);
  const [staff, setStaff] = useState(false);
  const [agents, setAgents] = useState<any[]>([]);
  const [me, setMe] = useState('');
  const [filter, setFilter] = useState('new');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<any>(null);       // открытый тикет
  const [msgs, setMsgs] = useState<any[]>([]);
  const [reply, setReply] = useState('');
  const [replyFiles, setReplyFiles] = useState<File[]>([]);
  const [cat, setCat] = useState('other');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [target, setTarget] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  const loadList = useCallback(async () => {
    if (!user) { setLoading(false); return; }
    try {
      const j = await api('tickets');
      setTickets(j.tickets || []); setStaff(Boolean(j.staff));
      if (j.staff) { const a = await api('support-agents').catch(() => ({ agents: [] })); setAgents(a.agents || []); setMe(a.me || ''); }
    } catch (e: any) { onNotice(e.message); }
    setLoading(false);
  }, [user?.id]);
  useEffect(() => { loadList(); }, [loadList]);

  const loadThread = useCallback(async (id: string) => {
    try {
      const j = await api('ticket-messages?ticket_id=' + encodeURIComponent(id));
      setOpen(j.ticket); setMsgs(j.messages || []);
    } catch (e: any) { onNotice(e.message); }
  }, []);
  // обновляем переписку, пока она открыта
  useEffect(() => {
    if (view !== 'thread' || !open?.id) return;
    const t = setInterval(() => loadThread(open.id), 15000);
    return () => clearInterval(t);
  }, [view, open?.id, loadThread]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'nearest' }); }, [msgs.length]);

  const name = (id: string) => agents.find(a => a.id === id)?.display_name || agents.find(a => a.id === id)?.username || '';
  const shown = useMemo(() => tickets.filter(t => {
    if (!staff) return true;
    if (filter === 'new') return t.status === 'open' && !t.assigned_to;
    if (filter === 'mine') return t.assigned_to === me && t.status !== 'closed';
    if (filter === 'work') return t.status === 'in_progress';
    if (filter === 'closed') return t.status === 'closed';
    return true;
  }), [tickets, filter, staff, me]);

  async function createTicket(e: React.FormEvent) {
    e.preventDefault(); if (busy) return; setBusy(true);
    try {
      const attachments = await uploadAll(newFiles);
      const j = await api('tickets', { method: 'POST', body: JSON.stringify({ subject, body, category: cat, attachments }) });
      onNotice('Обращение отправлено. Ответ придёт сюда же.');
      setSubject(''); setBody(''); setNewFiles([]); setCat('other');
      await loadList(); await loadThread(j.ticket.id); setView('thread');
    } catch (err: any) { onNotice(err.message || 'Не удалось отправить обращение'); }
    setBusy(false);
  }
  async function sendReply(e: React.FormEvent) {
    e.preventDefault(); if (busy || !open || (!reply.trim() && !replyFiles.length)) return; setBusy(true);
    try {
      const attachments = await uploadAll(replyFiles);
      await api('ticket-messages', { method: 'POST', body: JSON.stringify({ ticket_id: open.id, body: reply, attachments }) });
      setReply(''); setReplyFiles([]);
      await loadThread(open.id); loadList();
    } catch (err: any) { onNotice(err.message || 'Не удалось отправить сообщение'); }
    setBusy(false);
  }
  async function act(action: string, extra: any = {}) {
    if (!open || busy) return; setBusy(true);
    try {
      await api('tickets', { method: 'PATCH', body: JSON.stringify({ ticket_id: open.id, action, ...extra }) });
      onNotice(action === 'transfer' ? 'Обращение передано' : action === 'close' ? 'Обращение закрыто' : action === 'reopen' ? 'Обращение снова открыто' : 'Обращение взято в работу');
      setTarget('');
      await loadThread(open.id); loadList();
    } catch (err: any) { onNotice(err.message); }
    setBusy(false);
  }
  function openTicket(t: any) { setOpen(t); setMsgs([]); setView('thread'); loadThread(t.id); }

  if (!user) return (
    <section className="section tktBox"><div className="eyebrow">РЕЗЕРВНЫЙ КАНАЛ</div><h3>Обращение на сайте</h3>
      <p className="muted">Войдите в аккаунт, чтобы написать в поддержку прямо на сайте: так можно прикрепить фото и видео и следить за ответом.</p></section>
  );

  // ---------- переписка ----------
  if (view === 'thread' && open) {
    const mineAssigned = open.assigned_to && open.assigned_to === me;
    return (
      <section className="section tktBox">
        <button type="button" className="outline" onClick={() => { setView('list'); setOpen(null); loadList(); }}>← Все обращения</button>
        <div className="tktHead">
          <div>
            <div className="eyebrow">{CATS[open.category] || 'Обращение'}</div>
            <h3>{open.subject}</h3>
            <small className="muted">{staff && open.username ? `от @${open.username} · ` : ''}{when(open.created_at)}{open.assigned_to ? ` · ведёт: ${name(open.assigned_to) || 'сотрудник'}` : ''}</small>
          </div>
          <span className={'tktStatus s-' + open.status}>{STATUS[open.status] || open.status}</span>
        </div>

        {staff && (
          <div className="tktStaffBar">
            {!mineAssigned && open.status !== 'closed' && <button type="button" className="primary" disabled={busy} onClick={() => act('assign')}>Взять в работу</button>}
            {open.status !== 'closed' && (
              <span className="tktTransfer">
                <select value={target} onChange={e => setTarget(e.target.value)} aria-label="Кому передать">
                  <option value="">Передать агенту или стажёру…</option>
                  {agents.filter(a => a.id !== open.assigned_to).map(a => <option key={a.id} value={a.id}>{a.display_name || a.username} · {a.role_title || 'сотрудник'}</option>)}
                </select>
                <button type="button" className="outline" disabled={busy || !target} onClick={() => act('transfer', { assigned_to: target })}>Передать</button>
              </span>
            )}
            {open.status !== 'closed'
              ? <button type="button" className="outline danger" disabled={busy} onClick={() => act('close')}>Закрыть</button>
              : <button type="button" className="outline" disabled={busy} onClick={() => act('reopen')}>Открыть снова</button>}
          </div>
        )}

        <div className="tktThread">
          {msgs.map(m => {
            const { text, atts } = splitMessage(m.body);
            const mine = m.sender_id === user.id;
            return (
              <div key={m.id} className={'tktMsg' + (mine ? ' mine' : '')}>
                <small><b>{m.sender_username}</b> · {when(m.created_at)}</small>
                {text && <p>{text}</p>}
                <Attachments atts={atts} />
              </div>
            );
          })}
          <div ref={endRef} />
        </div>

        {open.status === 'closed'
          ? <p className="muted">Обращение закрыто. {staff ? 'Нажмите «Открыть снова», чтобы продолжить.' : 'Если вопрос остался, создайте новое обращение.'}</p>
          : (
            <form className="tktReply" onSubmit={sendReply}>
              <textarea rows={3} maxLength={2500} value={reply} onChange={e => setReply(e.target.value)} placeholder="Ваше сообщение…" />
              <FilePicker files={replyFiles} setFiles={setReplyFiles} disabled={busy} />
              <button className="primary" disabled={busy || (!reply.trim() && !replyFiles.length)}>{busy ? 'Отправляем…' : 'Отправить'}</button>
            </form>
          )}
      </section>
    );
  }

  // ---------- новое обращение ----------
  if (view === 'new') {
    return (
      <section className="section tktBox">
        <button type="button" className="outline" onClick={() => setView('list')}>← Назад</button>
        <h3 style={{ marginTop: 14 }}>Новое обращение</h3>
        <form className="form tktNew" onSubmit={createTicket}>
          <label>Тема обращения
            <select value={cat} onChange={e => setCat(e.target.value)}>{Object.entries(CATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </label>
          <label>Коротко о проблеме
            <input value={subject} onChange={e => setSubject(e.target.value)} minLength={3} maxLength={120} required placeholder="Например: не пришла привилегия после оплаты" />
          </label>
          <label>Подробности
            <textarea rows={6} value={body} onChange={e => setBody(e.target.value)} minLength={5} maxLength={2500} required placeholder="Ваш ник, что случилось, когда и что вы уже пробовали. Для оплаты укажите сумму и время." />
          </label>
          <FilePicker files={newFiles} setFiles={setNewFiles} disabled={busy} />
          <p className="tiny">Прикрепите скриншоты или видео проблемы: до {MAX_FILES} файлов, фото до 15 МБ, видео до 200 МБ.</p>
          <button className="primary" disabled={busy}>{busy ? 'Отправляем…' : 'Отправить обращение'}</button>
        </form>
      </section>
    );
  }

  // ---------- список ----------
  return (
    <section className="section tktBox">
      <div className="tktTop">
        <div><div className="eyebrow">РЕЗЕРВНЫЙ КАНАЛ</div><h3>{staff ? 'Обращения игроков' : 'Мои обращения на сайте'}</h3>
          <p className="muted">Если ВКонтакте или портал поддержки недоступны, напишите здесь: можно приложить фото и видео.</p></div>
        <button type="button" className="primary" onClick={() => setView('new')}>＋ Новое обращение</button>
      </div>

      {staff && (
        <div className="tktFilters">
          {([['new', 'Новые'], ['mine', 'Мои'], ['work', 'В работе'], ['closed', 'Закрытые'], ['all', 'Все']] as const).map(([k, l]) => (
            <button type="button" key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{l}</button>
          ))}
        </div>
      )}

      {loading ? <p className="muted">Загружаем…</p> : shown.length === 0 ? <p className="muted">{staff ? 'В этом разделе обращений нет.' : 'У вас пока нет обращений.'}</p> : (
        <div className="playerList">
          {shown.map(t => (
            <article key={t.id} className="playerListRow tktRow" role="link" tabIndex={0} onClick={() => openTicket(t)} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && openTicket(t)}>
              <div className="playerListIdentity">
                <strong>{t.subject}</strong>
                <span>{CATS[t.category] || 'Обращение'}{staff && t.username ? ` · @${t.username}` : ''}{t.assigned_to ? ` · ${name(t.assigned_to) || 'назначено'}` : ''} · {when(t.updated_at || t.created_at)}</span>
              </div>
              {t.unread_count > 0 && <span className="tktUnread">{t.unread_count}</span>}
              <span className={'tktStatus s-' + t.status}>{STATUS[t.status] || t.status}</span>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

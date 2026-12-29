'use client';
import { useMemo, useState } from 'react';
import { CURRENCIES, MAX_AMOUNT, MIN_AMOUNT, PAYMENT_TERMS, PAY_METHODS } from '../lib/payment-methods';

// Иконки нарисованы здесь же. Хотите официальные логотипы, положите их в /public/pay/<id>.svg и замените PayIcon на <img>.
function PayIcon({ id }: { id: string }) {
  if (id === 'sbp' || id === 'sbp2')
    return (
      <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
        <path d="M8 10l14 9-14 9z" fill="#ffb02e" /><path d="M8 28l14-9 6 4-12 8z" fill="#ff4d8d" /><path d="M22 19l14-9v18l-8-5z" fill="#5b8cff" /><path d="M16 31l12-8 8 5-14 10z" fill="#19c37d" />
      </svg>
    );
  if (id === 'tpay')
    return <span className="payTpay">T</span>;
  if (id === 'sberpay')
    return <span className="paySber"><i>✓</i>Pay</span>;
  return (
    <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
      <rect x="5" y="11" width="38" height="26" rx="5" fill="#2b2f57" /><rect x="5" y="17" width="38" height="6" fill="#0d1030" /><rect x="10" y="29" width="12" height="3" rx="1.5" fill="#8a93ff" />
    </svg>
  );
}

export default function BillingTab() {
  const [currency, setCurrency] = useState<keyof typeof CURRENCIES>('RUB');
  const [amount, setAmount] = useState('500');
  const [method, setMethod] = useState('sbp2');
  const [accepted, setAccepted] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const cur = CURRENCIES[currency];
  const methods = useMemo(() => PAY_METHODS.filter(m => m.currencies.includes(currency)), [currency]);
  const n = Number(amount);
  const valid = Number.isFinite(n) && n >= MIN_AMOUNT && n <= MAX_AMOUNT;
  const pretty = valid ? `${n.toLocaleString('ru-RU')} ${cur.symbol}` : '—';
  const chosen = methods.find(m => m.id === method) ? method : methods[0]?.id;

  function changeCurrency(c: string) {
    setCurrency(c as keyof typeof CURRENCIES);
    const list = PAY_METHODS.filter(m => m.currencies.includes(c));
    if (!list.find(m => m.id === method)) setMethod(list[0]?.id || '');
  }

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || !accepted || !chosen || busy) return;
    setBusy(true); setMsg('');
    try {
      const r = await fetch('/api/billing/topup', {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount_cents: Math.round(n * 100), currency, method: chosen, accepted_terms: true }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Не удалось создать платёж');
      if (j.url) { window.location.href = j.url; return; }
      setMsg('Платёж создан.');
    } catch (err: any) {
      setMsg(err.message || 'Ошибка оплаты');
    }
    setBusy(false);
  }

  return (
    <section className="section billingPage">
      <div className="sectionHead"><div><div className="eyebrow">ACCOUNT BALANCE</div><h2>Пополнение <em>баланса</em></h2></div></div>
      <form className="payForm" onSubmit={pay}>
        <div className="payCard">
          <h3 className="payTitle">Сумма пополнения</h3>
          <div className="payAmountRow">
            <input type="number" inputMode="numeric" min={MIN_AMOUNT} max={MAX_AMOUNT} step="1" value={amount} onChange={e => setAmount(e.target.value)} aria-label="Сумма" />
            <select value={currency} onChange={e => changeCurrency(e.target.value)} aria-label="Валюта">
              {Object.keys(CURRENCIES).map(c => <option key={c} value={c}>{c} {CURRENCIES[c].symbol}</option>)}
            </select>
          </div>
          <div className="payQuick">
            {cur.quick.map(v => <button type="button" key={v} className={String(v) === amount ? 'on' : ''} onClick={() => setAmount(String(v))}>{v.toLocaleString('ru-RU')} {cur.symbol}</button>)}
          </div>
          {!valid && <p className="payHint">Введите сумму от {MIN_AMOUNT} до {MAX_AMOUNT.toLocaleString('ru-RU')} {cur.symbol}</p>}
        </div>

        <div className="payCard">
          <h3 className="payTitle">Способ оплаты</h3>
          <div className="payMethods" role="radiogroup" aria-label="Способ оплаты">
            {methods.map(m => (
              <button type="button" role="radio" aria-checked={chosen === m.id} key={m.id} className={'payMethod' + (chosen === m.id ? ' on' : '')} onClick={() => setMethod(m.id)}>
                <span className="payIcon"><PayIcon id={m.id} /></span>
                <span className="payMethodText"><strong>{m.title}</strong><small>{m.subtitle}</small></span>
                <span className="payCheck" aria-hidden="true">{chosen === m.id ? '✓' : ''}</span>
              </button>
            ))}
          </div>

          <div className="payOrder">
            <div className="payOrderRow"><span>Ваш заказ</span><strong>💰 Пополнение баланса</strong></div>
            <div className="payOrderRow total"><span>К оплате</span><strong>{pretty}</strong></div>
          </div>
        </div>

        <label className="payTerms">
          <input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} />
          <span>Я принимаю <button type="button" onClick={() => setShowTerms(v => !v)}>условия оплаты</button></span>
        </label>
        {showTerms && <ul className="payTermsText">{PAYMENT_TERMS.map(t => <li key={t}>{t}</li>)}</ul>}

        <button className="primary big payBtn" disabled={!valid || !accepted || busy}>{busy ? 'Создаём платёж…' : `Оплатить ${pretty}`}</button>
        {msg && <p className="payMsg" role="alert">{msg}</p>}
        <p className="tiny">Номер карты, CVV и платёжные данные сайт не принимает и не хранит: оплата проходит на стороне платёжного провайдера.</p>
      </form>
    </section>
  );
}

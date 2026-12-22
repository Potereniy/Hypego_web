'use client';
import {useEffect,useMemo,useState} from 'react';
type Props={products:any[];store:string;username:string;priceLabel:(p:any)=>string;isCase:(p:any)=>boolean;onNotice:(s:string)=>void};
export default function ShopForm({products,store,username,priceLabel,isCase,onNotice}:Props){
 const [kind,setKind]=useState('privilege'),[id,setId]=useState(''),[nick,setNick]=useState(username||''),[qty,setQty]=useState('1'),[busy,setBusy]=useState(false);
 const list=useMemo(()=>products.filter(p=>{const c=isCase(p);return kind==='case'?c:kind==='service'?(!c&&['service','economy','consumable'].includes(p.category)):(!c&&!['service','economy','consumable'].includes(p.category))}),[products,kind]);
 useEffect(()=>{if(!list.some(p=>p.id===id))setId(list[0]?.id||'')},[list,id]);
 useEffect(()=>{setQty('1')},[id]);
 const p=list.find(x=>x.id===id),box=p?isCase(p):false;
 async function buy(){
  if(!p)return;const q=Number(qty),n=nick.trim();
  if(!/^[A-Za-z0-9_]{3,24}$/.test(n)){onNotice('Проверь ник: от 3 до 24 символов (латиница, цифры, _).');return}
  if(box&&(!Number.isSafeInteger(q)||q<1||q>1000)){onNotice('Количество кейсов: от 1 до 1000.');return}
  setBusy(true);
  try{const r=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({product_id:p.id,minecraft_username:n,quantity:box?q:1})});
   const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Ошибка покупки');
   const total=Number(j.total_amount??j.order?.amount_cents??0);
   onNotice('Покупка оформлена. Сумма: '+(p.store==='staff'?total+' HP':(total/100).toFixed(2)+' ₽')+'.')}
  catch(e:any){onNotice(e.message||'Ошибка покупки')}finally{setBusy(false)}}
 const noun=kind==='case'?'Кейс':kind==='service'?'Услуга':'Привилегия';
 return <div className="issueGrid"><div className="issueForm">
  <label>Тип<select value={kind} onChange={e=>setKind(e.target.value)}><option value="privilege">Привилегии</option><option value="case">Кейсы</option><option value="service">Услуги</option></select></label>
  <label>{noun}<select value={id} onChange={e=>setId(e.target.value)}>{list.length===0&&<option value="">Нет доступных товаров</option>}{list.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
  <label>Ник игрока<input value={nick} maxLength={24} onChange={e=>setNick(e.target.value)} placeholder="Minecraft-ник"/></label>
  {box&&<label>Количество (1–1000)<input type="number" min="1" max="1000" step="1" value={qty} onChange={e=>setQty(e.target.value)}/></label>}
  <button className="primary" type="button" disabled={busy||!p} onClick={buy}>{busy?'Оформляем…':'Купить'}</button>
 </div>
 <aside className="issueDesc"><small className="muted">ОПИСАНИЕ</small><h4>{p?.name||'Выберите товар'}</h4>
  <p>{p?(p.description||'Описание не добавлено.'):'Здесь появится описание выбранного товара.'}</p>
  {p&&<div className="priceLine"><strong>{priceLabel(p)}</strong>{p.discount_percent>0&&<span>-{p.discount_percent}%</span>}</div>}
  <small className="muted">{store==='staff'?'Магазин персонала · оплата в HP':'Основной магазин'}</small></aside></div>}

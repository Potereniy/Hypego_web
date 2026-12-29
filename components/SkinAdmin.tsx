'use client';
import {useEffect,useState} from 'react';
export default function SkinAdmin(){
 const [on,setOn]=useState(false),[busy,setBusy]=useState(false),[err,setErr]=useState('');
 useEffect(()=>{fetch('/api/settings').then(r=>r.json()).then(j=>setOn(!!j.skin)).catch(()=>{})},[]);
 const tg=async()=>{setBusy(true);setErr('');try{const r=await fetch('/api/settings',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({skin:!on})});const j=await r.json().catch(()=>({}));if(r.ok){setOn(!on);window.dispatchEvent(new Event('hg-settings'))}else setErr(j.error||'Ошибка')}catch{setErr('Нет связи')}setBusy(false)};
 return <article className="panel form nyAdmin"><h3>🌌 Тема «Hypego Shop»</h3><p className="muted">Тёмно-синее оформление с золотыми акцентами, как в магазине. Включается для всех посетителей сразу. При включении светлая тема отключается.</p>
  <button type="button" className={'nySwitch'+(on?' on':'')} onClick={tg} disabled={busy}><span/>{on?'Включено':'Выключено'}</button>{err&&<p style={{color:'#ff6a6a'}}>{err}</p>}</article>}

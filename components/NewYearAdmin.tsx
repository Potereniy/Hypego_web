'use client';
import {useEffect,useState} from 'react';
export default function NewYearAdmin(){
 const [on,setOn]=useState(false),[busy,setBusy]=useState(false),[err,setErr]=useState('');
 useEffect(()=>{fetch('/api/settings').then(r=>r.json()).then(j=>setOn(!!j.newyear)).catch(()=>{})},[]);
 const tg=async()=>{setBusy(true);setErr('');try{const r=await fetch('/api/settings',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({newyear:!on})});const j=await r.json().catch(()=>({}));if(r.ok){setOn(!on);window.dispatchEvent(new Event('hg-settings'))}else setErr(j.error||'Ошибка')}catch{setErr('Нет связи')}setBusy(false)};
 return <article className="panel form nyAdmin"><h3>🎄 Новогоднее оформление</h3><p className="muted">Снег, гирлянда и ёлочные шары на страницах сайта. Включается для всех посетителей сразу.</p>
  <button type="button" className={'nySwitch'+(on?' on':'')} onClick={tg} disabled={busy}><span/>{on?'Включено':'Выключено'}</button>{err&&<p style={{color:'#ff6a00'}}>{err}</p>}</article>}

'use client';
import {useEffect,useState} from 'react';
type P={id:string;name:string;configured:boolean;model?:string;cooldown:number;ok?:boolean;error?:string};
const ENV:Record<string,string>={gemini:'GEMINI_API_KEY',groq:'GROQ_API_KEY',cloudflare:'CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_API_TOKEN'};
export default function AiStatusAdmin(){
 const [list,setList]=useState<P[]|null>(null),[busy,setBusy]=useState(false),[err,setErr]=useState(''),[prompt,setPrompt]=useState(''),[isDef,setIsDef]=useState(true),[msg,setMsg]=useState('');
 const load=async(test:boolean)=>{setBusy(true);setErr('');try{const r=await fetch('/api/assistant'+(test?'?test=1':''));const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Нет доступа');setList(j.providers||[]);if(typeof j.prompt==='string'&&!test){setPrompt(j.prompt);setIsDef(!!j.isDefault)}}catch(e:any){setErr(e.message||'Ошибка')}setBusy(false)};
 useEffect(()=>{load(false)},[]);
 const savePrompt=async(reset:boolean)=>{setBusy(true);setMsg('');try{const r=await fetch('/api/assistant',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:reset?'':prompt})});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Ошибка');setMsg(reset?'Возвращён стандартный промт':'Промт сохранён');await load(false)}catch(e:any){setMsg(e.message||'Ошибка')}setBusy(false)};
 const state=(p:P)=>!p.configured?{c:'off',t:'ключ не задан'}:p.ok===true?{c:'ok',t:'работает'}:p.ok===false?{c:'bad',t:p.error||'ошибка'}:p.cooldown>0?{c:'wait',t:'пауза после лимита, ещё '+p.cooldown+' с'}:{c:'ready',t:'ключ задан, не проверялся'};
 return <article className="panel form nyAdmin"><h3>🤖 ИИ-помощник: подключение</h3>
  <p className="muted">Порядок: Gemini → Groq → Cloudflare. Если лимит кончился, помощник берёт следующего, а когда не отвечают все, ищет по базе знаний сайта. Ключи задаются в Vercel (Environment Variables), здесь только проверка.</p>
  {err&&<p style={{color:'#ff6a6a'}}>{err}</p>}
  {list&&<div className="aiProviders">{list.map(p=>{const s=state(p);return <div key={p.id} className={'aiProv '+s.c}><i/><div><strong>{p.name}</strong><small>{s.t}</small>{p.model&&<small className="aiEnv">{p.model}</small>}{!p.configured&&<small className="aiEnv">{ENV[p.id]}</small>}</div></div>})}</div>}
  <button type="button" className="primary" disabled={busy} onClick={()=>load(true)}>{busy?'Проверяем…':'Проверить подключение'}</button>
  <h4 style={{margin:'18px 0 6px'}}>Промт ассистента {isDef?<small className="muted">(стандартный)</small>:<small className="muted">(свой)</small>}</h4>
  <p className="muted">Так ассистент ведёт себя в ответах. Раздел «ЗНАНИЯ» (правила, команда, кланы, новости, товары) добавляется к промту автоматически, его писать не нужно. Изменения действуют через минуту.</p>
  <textarea rows={14} maxLength={4000} value={prompt} onChange={e=>setPrompt(e.target.value)} style={{fontFamily:'ui-monospace,Menlo,monospace',fontSize:13,lineHeight:1.5}}/>
  <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button type="button" className="primary" disabled={busy||prompt.trim().length<40} onClick={()=>savePrompt(false)}>Сохранить промт</button><button type="button" className="outline" disabled={busy||isDef} onClick={()=>savePrompt(true)}>Вернуть стандартный</button></div>
  {msg&&<p className="muted">{msg}</p>}</article>}

'use client';
import {useEffect,useState} from 'react';
type P={id:string;name:string;configured:boolean;model?:string;cooldown:number;ok?:boolean;error?:string};
const ENV:Record<string,string>={gemini:'GEMINI_API_KEY',groq:'GROQ_API_KEY',cloudflare:'CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_API_TOKEN'};
export default function AiStatusAdmin(){
 const [list,setList]=useState<P[]|null>(null),[busy,setBusy]=useState(false),[err,setErr]=useState('');
 const load=async(test:boolean)=>{setBusy(true);setErr('');try{const r=await fetch('/api/assistant'+(test?'?test=1':''));const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Нет доступа');setList(j.providers||[])}catch(e:any){setErr(e.message||'Ошибка')}setBusy(false)};
 useEffect(()=>{load(false)},[]);
 const state=(p:P)=>!p.configured?{c:'off',t:'ключ не задан'}:p.ok===true?{c:'ok',t:'работает'}:p.ok===false?{c:'bad',t:p.error||'ошибка'}:p.cooldown>0?{c:'wait',t:'пауза после лимита, ещё '+p.cooldown+' с'}:{c:'ready',t:'ключ задан, не проверялся'};
 return <article className="panel form nyAdmin"><h3>🤖 ИИ-помощник: подключение</h3>
  <p className="muted">Порядок: Gemini → Groq → Cloudflare. Если лимит кончился, помощник берёт следующего, а когда не отвечают все, ищет по базе знаний сайта. Ключи задаются в Vercel (Environment Variables), здесь только проверка.</p>
  {err&&<p style={{color:'#ff6a6a'}}>{err}</p>}
  {list&&<div className="aiProviders">{list.map(p=>{const s=state(p);return <div key={p.id} className={'aiProv '+s.c}><i/><div><strong>{p.name}</strong><small>{s.t}</small>{p.model&&<small className="aiEnv">{p.model}</small>}{!p.configured&&<small className="aiEnv">{ENV[p.id]}</small>}</div></div>})}</div>}
  <button type="button" className="primary" disabled={busy} onClick={()=>load(true)}>{busy?'Проверяем…':'Проверить подключение'}</button></article>}

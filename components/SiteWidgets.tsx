'use client';
import {useEffect,useRef,useState} from 'react';
import NewYear from './NewYear';
import Onboarding from './Onboarding';
type M={role:'user'|'assistant';content:string};
export default function SiteWidgets(){
 const [theme,setTheme]=useState('dark'),[open,setOpen]=useState(false),[busy,setBusy]=useState(false);
 const [log,setLog]=useState<M[]>([{role:'assistant',content:'Привет! Я помощник HypeGo. Спросите про регистрацию, магазин, привилегии, правила или как создать тикет.'}]);
 const end=useRef<HTMLDivElement>(null),inp=useRef<HTMLInputElement>(null);
 useEffect(()=>{const t=localStorage.getItem('hg_theme')||'dark';setTheme(t);document.documentElement.dataset.theme=t},[]);
 useEffect(()=>{end.current?.scrollIntoView()},[log,open]);
 const toggle=()=>{const t=theme==='dark'?'light':'dark';setTheme(t);localStorage.setItem('hg_theme',t);document.documentElement.dataset.theme=t};
 async function send(e:React.FormEvent){e.preventDefault();const q=(inp.current?.value||'').trim();if(!q||busy)return;if(inp.current)inp.current.value='';const next=[...log,{role:'user' as const,content:q}];setLog(next);setBusy(true);
  try{const r=await fetch('/api/assistant',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:next.slice(-10)})});const j=await r.json();setLog([...next,{role:'assistant',content:j.reply||j.error||'Ошибка'}])}
  catch{setLog([...next,{role:'assistant',content:'Нет связи. Попробуйте позже или создайте тикет.'}])}setBusy(false)}
 return <>
  <NewYear/><Onboarding/>
  <button className="tourBtn" onClick={()=>window.dispatchEvent(new Event('hg-onboarding'))} title="Тур по сайту" aria-label="Тур по сайту">?</button>
  <button className="themeBtn" onClick={toggle} title="Сменить тему">{theme==='dark'?'☀':'☾'}</button>
  {open&&<div className="aiBox"><div className="aiHead"><span>ПОМОЩНИК HYPEGO</span><button type="button" onClick={()=>{window.dispatchEvent(new Event('hg-onboarding'));setOpen(false)}} style={{background:'none',color:'inherit',fontSize:12,textDecoration:'underline'}}>Тур по сайту</button><button onClick={()=>setOpen(false)} style={{background:'none',color:'inherit',fontSize:18}}>✕</button></div>
   <div className="aiLog">{log.map((m,i)=><div key={i} className={'aiMsg '+(m.role==='user'?'u':'b')}>{m.content}</div>)}{busy&&<div className="aiMsg b">…</div>}<div ref={end}/></div>
   <form className="aiForm" onSubmit={send}><input ref={inp} type="text" lang="ru" autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="send" placeholder="Ваш вопрос…"/><button>➤</button></form></div>}
  <button className="aiFab" onClick={()=>setOpen(!open)}>{open?'ЗАКРЫТЬ':'ПОМОЩЬ'}</button></>}

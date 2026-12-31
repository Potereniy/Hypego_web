'use client';
import {useEffect,useRef,useState} from 'react';
import NewYear from './NewYear';
import Onboarding from './Onboarding';
import {Answer,answer,buildIndex,entryById,formatEntry,FAQ,greeting,isSmallTalk,liveEntries} from '../lib/localAssistant';

type M={role:'user'|'assistant';content:string;actions?:Answer['actions'];chips?:Answer['chips'];via?:string};
const asMsg=(a:Answer):M=>({role:'assistant',content:a.text,actions:a.actions,chips:a.chips});

// База знаний собирается в браузере: FAQ + живые правила, новости и товары с сайта. Ключи и внешние сервисы не нужны.
const REFS:[RegExp,string,string][]=[[/техподдерж/i,'support','Техподдержка'],[/правил/i,'rules','Правила'],[/магазин/i,'shop','Магазин'],[/стажиров/i,'trainee','Стажировка'],[/форум/i,'forum','Форум'],[/клан/i,'clans','Кланы'],[/установк/i,'install','Установка']];
let kbAt=0,kbLoading:Promise<void>|null=null;
async function loadKb(){
 if(Date.now()-kbAt<5*60_000)return;
 if(kbLoading)return kbLoading;
 kbLoading=(async()=>{
  const get=(u:string)=>fetch(u).then(r=>r.ok?r.json():null).catch(()=>null);
  const [r,n,p]=await Promise.all([get('/api/rules'),get('/api/news'),get('/api/products')]);
  buildIndex([...FAQ,...liveEntries({rules:r?.rules,news:n?.posts,products:p?.products})]);
  kbAt=Date.now();
 })().finally(()=>{kbLoading=null});
 return kbLoading;
}
buildIndex(FAQ);

// Тема «Hypego Shop»: включается тумблером в панели управления, применяется ко всем посетителям
function SkinApply(){
 useEffect(()=>{
  const apply=(on:boolean)=>{const d=document.documentElement;try{
   if(on){d.dataset.skin='shop';d.dataset.theme='dark';localStorage.setItem('hg_skin','shop')}
   else{delete d.dataset.skin;localStorage.removeItem('hg_skin');d.dataset.theme=localStorage.getItem('hg_theme')||'dark'}
   window.dispatchEvent(new Event('hg-theme'))
  }catch{}};
  const load=()=>fetch('/api/settings').then(r=>r.json()).then(j=>apply(!!j.skin)).catch(()=>{});
  load();window.addEventListener('hg-settings',load);return()=>window.removeEventListener('hg-settings',load);
 },[]);
 return null}

export default function SiteWidgets(){
 const [theme,setTheme]=useState('dark'),[open,setOpen]=useState(false),[busy,setBusy]=useState(false);
 const [log,setLog]=useState<M[]>([asMsg(greeting())]);
 const end=useRef<HTMLDivElement>(null),inp=useRef<HTMLInputElement>(null);
 useEffect(()=>{const t=localStorage.getItem('hg_theme')||'dark';setTheme(t);document.documentElement.dataset.theme=document.documentElement.dataset.skin==='shop'?'dark':t;window.dispatchEvent(new Event('hg-theme'))},[]);
 useEffect(()=>{end.current?.scrollIntoView()},[log,open]);
 useEffect(()=>{if(open)loadKb()},[open]);
 
 function go(tab:string){
  setOpen(false);
  if(location.pathname==='/')window.dispatchEvent(new CustomEvent('hg-goto',{detail:tab}));
  else location.href='/?tab='+encodeURIComponent(tab);
 }
 async function ask(q:string){
  if(!q||busy)return;
  const next=[...log,{role:'user' as const,content:q}];
  setLog(next);setBusy(true);
  await loadKb();
  const local=answer(q);                       // ответ из базы знаний: работает всегда и даёт кнопки перехода
  let reply:M=asMsg(local);
  if(!isSmallTalk(q)){
   try{
    // нейросети (Gemini → Groq → Cloudflare). Если лимиты закончились у всех, сервер вернёт mode:'kb'
    const hist=log.filter(m=>m.content).slice(-4).map(m=>({role:m.role,content:m.content}));
    const r=await fetch('/api/assistant',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:q,history:hist}),signal:AbortSignal.timeout(16000)});
    const j=await r.json().catch(()=>null);
    if(j&&j.mode==='ai'&&j.text){
     // кнопка перехода только если ИИ сам упомянул раздел сайта
     const acts=REFS.filter(([re])=>re.test(j.text)).slice(0,2).map(([,tab,label])=>({label,tab}));
     reply={role:'assistant',content:j.text,actions:acts,chips:[]};
    }
   }catch{}
  }
  setLog([...next,reply]);setBusy(false);
 }
 function pickChip(id:string,label:string){
  if(busy)return;
  const e=entryById(id);
  if(!e)return;
  setLog([...log,{role:'user',content:label},asMsg(formatEntry(e))]);
 }
 function send(e:React.FormEvent){e.preventDefault();const q=(inp.current?.value||'').trim();if(inp.current)inp.current.value='';ask(q)}
 return <>
  <NewYear/><Onboarding/><SkinApply/>
  {open&&<div className="aiBox"><div className="aiHead"><span>ПОМОЩНИК HYPEGO</span><button type="button" onClick={()=>{window.dispatchEvent(new Event('hg-onboarding'));setOpen(false)}} style={{background:'none',color:'inherit',fontSize:12,textDecoration:'underline'}}>Тур по сайту</button><button onClick={()=>setOpen(false)} style={{background:'none',color:'inherit',fontSize:18}}>✕</button></div>
   <div className="aiLog">{log.map((m,i)=><div key={i} className={'aiMsg '+(m.role==='user'?'u':'b')}>
     <div style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{m.content}</div>
     {m.actions&&m.actions.length>0&&<div className="aiActs">{m.actions.map(a=><button type="button" key={a.tab+a.label} className="aiAct" onClick={()=>go(a.tab)}>{a.label} ↗</button>)}</div>}
     {m.chips&&m.chips.length>0&&i===log.length-1&&<div className="aiChips">{m.chips.map(c=><button type="button" key={c.id} className="aiChip" onClick={()=>pickChip(c.id,c.label)}>{c.label}</button>)}</div>}
    </div>)}{busy&&<div className="aiMsg b">…</div>}<div ref={end}/></div>
   <form className="aiForm" onSubmit={send}><input ref={inp} type="text" lang="ru" autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="send" placeholder="Спросите про правила, магазин, вход…"/><button>➤</button></form></div>}
  <button className="aiFab" onClick={()=>setOpen(!open)}>{open?'ЗАКРЫТЬ':'ПОМОЩЬ'}</button></>}

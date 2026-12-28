'use client';
import {useEffect,useRef,useState} from 'react';
export default function FriendMessages({friends,defaultOpen=false,initialId=''}:{friends:any[];defaultOpen?:boolean;initialId?:string}){
 const [open,setOpen]=useState(defaultOpen),[sel,setSel]=useState<any>(null),[msgs,setMsgs]=useState<any[]>([]),[text,setText]=useState(''),[err,setErr]=useState('');
 const end=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!initialId)return;const f=friends.find(x=>x.id===initialId);if(f&&sel?.id!==f.id){setSel(f);setMsgs([])}},[initialId,friends.length]);
 const load=async(f=sel)=>{if(!f)return;try{const r=await fetch('/api/messages?user_id='+f.id);const j=await r.json();if(r.ok)setMsgs(j.messages||[]);else setErr(j.error||'')}catch{}};
 useEffect(()=>{if(!open||!sel)return;load();const t=setInterval(load,8000);return()=>clearInterval(t)},[open,sel?.id]);
 useEffect(()=>{end.current?.scrollIntoView()},[msgs]);
 async function send(e:React.FormEvent){e.preventDefault();const body=text.trim();if(!body||!sel)return;setText('');setErr('');
  const r=await fetch('/api/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({user_id:sel.id,body})});
  if(r.ok)load();else setErr((await r.json()).error||'Не отправлено')}
 return <div className={'acc2 '+(open?'open':'')}><button type="button" className="acc2Head" onClick={()=>setOpen(!open)}>✉ Сообщения <b>{open?'▴':'▾'}</b></button>
  <div className="acc2Body"><div><div className="dmWrap">
   <div className="dmList">{friends.map(f=><button type="button" key={f.id} className={'dmChat '+(sel?.id===f.id?'on':'')} onClick={()=>{setSel(f);setMsgs([])}}><i>{(f.username||'?')[0].toUpperCase()}</i><span>{f.display_name||f.username}</span></button>)}{!friends.length&&<p className="muted" style={{padding:12}}>Добавьте друзей, чтобы переписываться.</p>}</div>
   <div className="dmThread">{!sel?<p className="muted" style={{margin:'auto'}}>Выберите чат слева</p>:<>
    <div className="dmHead">{sel.display_name||sel.username}</div>
    <div className="dmLog">{msgs.map(m=><div key={m.id} className={'dmMsg '+(m.sender_id===sel.id?'in':'out')}>{m.body}<small>{new Date(m.created_at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</small></div>)}<div ref={end}/></div>
    {err&&<p className="muted" style={{color:'#ff6a00',padding:'0 12px'}}>{err}</p>}
    <form className="dmForm" onSubmit={send}><input value={text} maxLength={2000} onChange={e=>setText(e.target.value)} placeholder="Сообщение…"/><button className="primary">➤</button></form></>}</div></div></div></div></div>}

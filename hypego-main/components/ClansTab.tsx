'use client';
import {useEffect,useState} from 'react';
export default function ClansTab(){const [d,setD]=useState<any>({clans:[],mine:null,authed:false}),[name,setName]=useState(''),[msg,setMsg]=useState('');
 const load=async()=>{try{setD(await (await fetch('/api/clans')).json())}catch{}};useEffect(()=>{load()},[]);
 const act=async(body:any)=>{setMsg('');const r=await fetch('/api/clans',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json();if(!r.ok)setMsg(j.error||'Ошибка');setName('');load()};
 return <section className="section"><div className="sectionHead"><div><div className="eyebrow">HYPEGO / CLANS</div><h2>Кланы <em>проекта</em></h2></div></div>
  {d.authed&&!d.mine&&<article className="panel form"><label>Создать клан<input value={name} maxLength={24} onChange={e=>setName(e.target.value)} placeholder="Название клана"/></label><button className="primary" onClick={()=>act({action:'create',name})}>Создать</button></article>}
  {d.mine&&<button className="outline" onClick={()=>act({action:'leave'})} style={{marginBottom:14}}>Выйти из клана</button>}
  {msg&&<p className="muted" style={{color:'#ff6a00'}}>{msg}</p>}
  <div className="featureGrid">{d.clans.map((c:any)=><article className="feature" key={c.id}><h3>{c.name}</h3><p>Глава: {c.owner}<br/>Участников: {c.members}</p>{d.authed&&!d.mine&&<button className="primary" onClick={()=>act({action:'join',clan_id:c.id})}>Вступить</button>}{d.mine===c.id&&<small>Вы в этом клане</small>}</article>)}
  {!d.clans.length&&<p className="muted">Кланов пока нет — создайте первый!</p>}</div></section>}

'use client';
import {useEffect,useState} from 'react';
const ST:Record<string,string>={pending:'На рассмотрении',approved:'Принят',rejected:'Отклонён'};
export default function DrawerMyApplications({go}:{go:(tab:string)=>void}){
 const [open,setOpen]=useState(false),[list,setList]=useState<any[]|null>(null);
 const load=async()=>{try{const r=await fetch('/api/trainee-applications/mine');const j=await r.json();if(r.ok)setList(j.applications||[])}catch{}};
 useEffect(()=>{load()},[]);
 return <><button type="button" aria-expanded={open} onClick={()=>{const o=!open;setOpen(o);if(o)load()}}>✎ <span>Мои заявки{list&&list.length>0&&<i className="drawerBadge">{list.length}</i>}</span><b>{open?'⌄':'›'}</b></button>
  <div className={'drawerAcc '+(open?'open':'')}><div><div className="drawerAccIn">
   {list===null&&<small className="muted">Загрузка…</small>}
   {list&&list.length===0&&<small className="muted">У вас пока нет заявок</small>}
   {(list||[]).map(a=><button type="button" key={a.id} onClick={()=>{localStorage.setItem('hg_open_app',String(a.id));go('trainee')}}>● <span>{a.minecraft_username}</span><b className={'appSt '+a.status}>{ST[a.status]||a.status}</b></button>)}
  </div></div></div></>}

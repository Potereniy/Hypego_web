'use client';
import {useEffect,useState} from 'react';
const KIND:Record<string,string>={warn:'Предупреждение',mute:'Мут',ban:'Бан',unban:'Разбан',unmute:'Размут'};
export default function DrawerNotifications({go}:{go:(tab:string)=>void}){
 const [d,setD]=useState<any>(null);
 const load=async()=>{try{const r=await fetch(`/api/notifications?p=${localStorage.getItem('hg_seen_p')||''}&n=${localStorage.getItem('hg_seen_n')||''}`);if(r.ok)setD(await r.json())}catch{}};
 useEffect(()=>{load();const t=setInterval(load,60000);return()=>clearInterval(t)},[]);
 if(!d)return null;
 const seen=(k:'p'|'n')=>{localStorage.setItem('hg_seen_'+k,new Date().toISOString());load()};
 const total=d.punishments.length+d.news.length+d.dm_unread+d.friend_requests;
 if(!total)return <div className="drawerLinks"><span className="drawerLabel">УВЕДОМЛЕНИЯ</span><p className="muted" style={{padding:'4px 14px'}}>Новых уведомлений нет</p></div>;
 return <div className="drawerLinks notifBox"><span className="drawerLabel">УВЕДОМЛЕНИЯ <b className="notifCount">{total}</b></span>
  {d.punishments.map((p:any)=><button type="button" key={p.id} className="notifItem bad" onClick={()=>{seen('p');go('profile')}}><b>⚠ {KIND[p.kind]||p.kind}</b><span>{p.reason}</span></button>)}
  {d.news.map((n:any)=><button type="button" key={n.id} className="notifItem" onClick={()=>{seen('n');go('news')}}><b>📰 Новость</b><span>{n.title}</span></button>)}
  {d.dm_unread>0&&<button type="button" className="notifItem" onClick={()=>go('friends')}><b>✉ Сообщения</b><span>Непрочитанных: {d.dm_unread}</span></button>}
  {d.friend_requests>0&&<button type="button" className="notifItem" onClick={()=>go('friends')}><b>♙ Заявки в друзья</b><span>Новых: {d.friend_requests}</span></button>}
  {(d.punishments.length>0||d.news.length>0)&&<button type="button" className="notifClear" onClick={()=>{seen('p');seen('n')}}>Отметить прочитанным</button>}</div>}

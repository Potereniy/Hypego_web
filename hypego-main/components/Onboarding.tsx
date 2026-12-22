'use client';
import {useEffect,useState} from 'react';
const ST=[
 {i:'🏠',t:'Добро пожаловать в HypeGo!',x:'Сайт нашего Minecraft-проекта: сервер, магазин, форум, кланы и друзья в одном месте.'},
 {i:'⛏',t:'Как зайти на сервер',x:'Установи Minecraft Bedrock, добавь сервер hypego.org:19132 и заходи под ником с сайта. IP можно скопировать на главной.'},
 {i:'👤',t:'Твой профиль',x:'Нажми на аватарку справа вверху: профиль, друзья, баланс и настройки. Там же рамка аватара, баннер и музыка.'},
 {i:'🛒',t:'Магазин и баланс',x:'Выбери тип, товар и ник, пополни баланс — и покупка готова. Описание товара видно рядом.'},
 {i:'💬',t:'Общение и помощь',x:'Общий чат, форум, кланы и личные сообщения. Если что-то непонятно — нажми «Помощь» внизу справа.'}];
export default function Onboarding(){
 const [open,setOpen]=useState(false),[k,setK]=useState(0);
 useEffect(()=>{let t:any;try{if(!localStorage.getItem('hg_onb')||/[?&]tour=1/.test(location.search))t=setTimeout(()=>setOpen(true),500)}catch{}const h=()=>{setK(0);setOpen(true)};addEventListener('hg-onboarding',h);return()=>{clearTimeout(t);removeEventListener('hg-onboarding',h)}},[]);
 const close=()=>{try{localStorage.setItem('hg_onb','1')}catch{}setOpen(false)};
 if(!open)return null;const s=ST[k],last=k===ST.length-1;
 return <div className="onbWrap" role="dialog" aria-modal="true"><div className="onbDim" onClick={close}/>
  <div className="onbSheet"><button type="button" className="onbSkip" onClick={close}>Пропустить</button>
   <div className="onbBody" key={k}><div className="onbIcon">{s.i}</div><h3>{s.t}</h3><p>{s.x}</p></div>
   <div className="onbDots">{ST.map((_,j)=><i key={j} className={j===k?'on':''}/>)}</div>
   <div className="onbBtns">{k>0&&<button type="button" className="outline" onClick={()=>setK(k-1)}>Назад</button>}<button type="button" className="primary" onClick={()=>last?close():setK(k+1)}>{last?'Начать':'Далее'}</button></div></div></div>}

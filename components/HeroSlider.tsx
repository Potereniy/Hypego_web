'use client';
import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import Mascot from './Mascot';
type S={bg:number;art?:'wave'|'laptop'|'pickaxe'|'sword';tag:string;title:React.ReactNode;text:string;b1:[string,string];b2?:[string,string]};
const IP='hypego.org:19132';
// Позы маскота по слайдам. Положи новые картинки в public/mascot/ и поменяй имена здесь.
const POSES=['wave.png','wave.png','wave.png','wave.png','wave.png','wave.png'];
export default function HeroSlider({go,user}:{go:(t:string)=>void;user:any}){
 const SL:S[]=[
    {bg:0,tag:'MINECRAFT NETWORK · HYPEGO',title:<>ТВОЯ ИГРА.<br/><em>ТВОИ ПРАВИЛА.</em></>,text:'Залетай в мир Hypego — играй с друзьями, собирай привилегии и создавай собственную историю.',b1:[user?'Открыть магазин':'Начать играть',user?'shop':'auth'],b2:['Правила проекта','rules']},
  {bg:6,art:'wave',tag:'',title:null,text:'',b1:['','']},
  {bg:1,tag:'СОВЕТ · КАК ЗАЙТИ',title:<>ЗАЙДИ ЗА <em>1 МИНУТУ</em></>,text:`Установи Minecraft Bedrock, добавь сервер ${IP} и заходи под тем же ником, что и на сайте.`,b1:['Инструкция','install']},
  {bg:2,tag:'СОВЕТ · МАГАЗИН',title:<>ПРИВИЛЕГИИ <em>И КЕЙСЫ</em></>,text:'Выбери тип, товар и ник — описание покажем рядом. Пополни баланс заранее, чтобы покупка прошла сразу.',b1:['В магазин','shop']},
  {bg:7,art:'laptop',tag:'',title:null,text:'',b1:['','']},
  {bg:3,tag:'СООБЩЕСТВО',title:<>НАЙДИ <em>СВОЮ КОМАНДУ</em></>,text:'Создай клан, заведи друзей, пиши на форуме и в общем чате — игроки Hypego всегда на связи.',b1:['Кланы','clans'],b2:['Форум','forum']},
  {bg:8,art:'pickaxe',tag:'',title:null,text:'',b1:['','']},
  {bg:4,tag:'БЕЗОПАСНОСТЬ',title:<>БЕРЕГИ <em>СВОЙ АККАУНТ</em></>,text:'Не передавай пароль и коды никому, даже администрации. Если что-то пошло не так — напиши в техподдержку.',b1:['Техподдержка','support']},
  {bg:5,tag:'ПРОЕКТ HYPEGO',title:<>ИГРАЙ <em>ЧЕСТНО</em></>,text:'Читай правила, не используй читы и уважай других игроков. Так на сервере остаётся приятно играть.',b1:['Правила','rules']},
  {bg:9,art:'sword',tag:'',title:null,text:'',b1:['','']}
 ];
 const [i,setI]=useState(0),[hold,setHold]=useState(false),[host,setHost]=useState<Element|null>(null),x=useRef(0),root=useRef<HTMLDivElement>(null);
 useEffect(()=>{setHost(root.current?.closest('.hero')||null)},[]);
 useEffect(()=>{if(hold)return;const t=setTimeout(()=>setI(v=>(v+1)%SL.length),6500);return()=>clearTimeout(t)},[i,hold]);
 const to=(k:number)=>setI((k+SL.length)%SL.length);
 return <div ref={root} className="heroSlider" onMouseEnter={()=>setHold(true)} onMouseLeave={()=>setHold(false)}
  onTouchStart={e=>{x.current=e.touches[0].clientX;setHold(true)}} onTouchEnd={e=>{const d=e.changedTouches[0].clientX-x.current;if(Math.abs(d)>40)to(i+(d<0?1:-1));setHold(false)}}>
  <div className="heroSlides">{SL.map((s,k)=>s.art?<div key={k} className={'heroSlide art'+(k===i?' on':'')} aria-hidden="true"><div className="mascot"><Mascot pose={s.art}/></div></div>:<div key={k} className={'heroSlide'+(k===i?' on':'')} aria-hidden={k!==i}>
   <div className="eyebrow"><span className="pulse"/> {s.tag}</div><h1>{s.title}</h1><p>{s.text}</p>
   <div className="heroActions"><button className="primary big" tabIndex={k===i?0:-1} onClick={()=>go(s.b1[1])}>{s.b1[0]} <b>↗</b></button>{s.b2&&<button className="outline big" tabIndex={k===i?0:-1} onClick={()=>go(s.b2![1])}>{s.b2[0]}</button>}</div></div>)}</div>
  <div className="heroCtl"><div className="heroDots">{SL.map((_,k)=><button type="button" key={k} className={k===i?'on':''} onClick={()=>to(k)} aria-label={'Слайд '+(k+1)}/>)}</div></div>
  {host&&createPortal(<div className="heroBgs" aria-hidden="true">{SL.map((_,k)=><i key={k} className={'heroBg heroBg'+SL[k].bg+(k===i?' on':'')}><img className="heroMascot" src={'/mascot/'+POSES[k]} alt="" draggable={false} onError={e=>{(e.currentTarget as HTMLImageElement).style.display='none'}}/></i>)}{SL.map((_,k)=><img key={'m'+k} className={'heroMascot'+(k===i?' on':'')+(k%2?' alt':'')} src={`/mascot/pose-${k+1}.png`} alt="" draggable={false} onError={e=>{(e.currentTarget as HTMLImageElement).style.display='none'}}/>)}</div>,host)}</div>}

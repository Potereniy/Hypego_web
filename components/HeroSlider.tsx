'use client';
import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import McScene from './McScene';
// st = номер стикера из public/mascot/stickers (NN.webm + NN.webp), alt = подпись на стикере
type S={bg:number;st:string;alt:string;tag:string;title:React.ReactNode;text:string;b1:[string,string];b2?:[string,string]};
const IP='hypego.org:19132';
// У каждого слайда своя сцена (bg → HeroScenes.tsx), свой текст и свой стикер-маскот.
export default function HeroSlider({go,user}:{go:(t:string)=>void;user:any}){
 const SL:S[]=[
  {bg:0,st:'01',alt:'Привет!',tag:'MINECRAFT NETWORK · HYPEGO',title:<>ТВОЯ ИГРА.<br/><em>ТВОИ ПРАВИЛА.</em></>,text:'Залетай в мир Hypego — играй с друзьями, собирай привилегии и создавай собственную историю.',b1:[user?'Открыть магазин':'Начать играть',user?'shop':'auth'],b2:['Правила проекта','rules']},
  {bg:6,st:'09',alt:'С Новым годом!',tag:'НОВЫЙ ГОД · HYPEGO',title:<>ПРАЗДНИК <em>НА СЕРВЕРЕ</em></>,text:'Встречай Новый год вместе с Hypego: заходи к друзьям, собирай команду и начни год с хорошей игры.',b1:['Как зайти','install']},
  {bg:1,st:'10',alt:'Уже бегу',tag:'СОВЕТ · КАК ЗАЙТИ',title:<>ЗАЙДИ ЗА <em>1 МИНУТУ</em></>,text:`Установи Minecraft Bedrock, добавь сервер ${IP} и заходи под тем же ником, что и на сайте.`,b1:['Инструкция','install']},
  {bg:2,st:'04',alt:'Спасибо!',tag:'СОВЕТ · МАГАЗИН',title:<>ПРИВИЛЕГИИ <em>И КЕЙСЫ</em></>,text:'Выбери тип, товар и ник — описание покажем рядом. Пополни баланс заранее, чтобы покупка прошла сразу.',b1:['В магазин','shop']},
  {bg:7,st:'02',alt:'Уже в работе',tag:'ПОДДЕРЖКА',title:<>МЫ <em>УЖЕ В РАБОТЕ</em></>,text:'Есть вопрос или что-то пошло не так? Напиши в техподдержку — команда Hypego разберётся и ответит.',b1:['Техподдержка','support']},
  {bg:3,st:'13',alt:'Любим вас',tag:'СООБЩЕСТВО',title:<>НАЙДИ <em>СВОЮ КОМАНДУ</em></>,text:'Создай клан, заведи друзей, пиши на форуме и в общем чате — игроки Hypego всегда на связи.',b1:['Кланы','clans'],b2:['Форум','forum']},
  {bg:8,st:'18',alt:'Ищу...',tag:'ПРИКЛЮЧЕНИЯ',title:<>ИЩИ <em>СОКРОВИЩА</em></>,text:'Алмазы, редкие руды и тайники ждут тех, кто не боится шахт. Собери команду и отправляйся на поиски.',b1:['Найти команду','clans']},
  {bg:4,st:'11',alt:'Внимание!',tag:'БЕЗОПАСНОСТЬ',title:<>БЕРЕГИ <em>СВОЙ АККАУНТ</em></>,text:'Не передавай пароль и коды никому, даже администрации. Если что-то пошло не так — напиши в техподдержку.',b1:['Техподдержка','support']},
  {bg:5,st:'06',alt:'Разбираемся',tag:'ПРОЕКТ HYPEGO',title:<>ИГРАЙ <em>ЧЕСТНО</em></>,text:'Читай правила, не используй читы и уважай других игроков. Так на сервере остаётся приятно играть.',b1:['Правила','rules']},
  {bg:9,st:'14',alt:'Изи',tag:'ИСПЫТАНИЯ',title:<>ВСЁ ИЗИ, <em>ЕСЛИ ВМЕСТЕ</em></>,text:'Жаркие битвы и опасные места проходятся легче в компании. Зови друзей и покажи, кто тут главный.',b1:['Играть','install']}
 ];
 const [i,setI]=useState(0),[hold,setHold]=useState(false),[host,setHost]=useState<Element|null>(null),x=useRef(0),root=useRef<HTMLDivElement>(null);
 useEffect(()=>{setHost(root.current?.closest('.hero')||null)},[]);
 useEffect(()=>{if(hold)return;const t=setTimeout(()=>setI(v=>(v+1)%SL.length),6500);return()=>clearTimeout(t)},[i,hold]);
 const to=(k:number)=>setI((k+SL.length)%SL.length);
 // стикер держим только у текущего, предыдущего и следующего слайда — остальные не грузятся и не играют
 const near=(k:number)=>{const d=Math.abs(k-i);return Math.min(d,SL.length-d)<=1};

 // объёмный стикер: наклон за курсором/пальцем, а без движения — плавное покачивание
 useEffect(()=>{if(!host)return;const h=host as HTMLElement;let raf=0,px=0,py=0,until=0;
  const mv=(e:PointerEvent)=>{const b=h.getBoundingClientRect();px=Math.max(-1,Math.min(1,((e.clientX-b.left)/b.width-.5)*2));py=Math.max(-1,Math.min(1,((e.clientY-b.top)/b.height-.5)*2));until=performance.now()+2500};
  addEventListener('pointermove',mv);const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const loop=(t:number)=>{const live=t<until,ry=live?px*26:Math.sin(t/1400)*18,rx=live?-py*10:Math.sin(t/1900)*3;h.style.setProperty('--ry',ry.toFixed(1)+'deg');h.style.setProperty('--rx',rx.toFixed(1)+'deg');raf=requestAnimationFrame(loop)};
  if(!still)raf=requestAnimationFrame(loop);return()=>{cancelAnimationFrame(raf);removeEventListener('pointermove',mv)}},[host]);
 return <div ref={root} className="heroSlider" onMouseEnter={()=>setHold(true)} onMouseLeave={()=>setHold(false)}
  onTouchStart={e=>{x.current=e.touches[0].clientX;setHold(true)}} onTouchEnd={e=>{const d=e.changedTouches[0].clientX-x.current;if(Math.abs(d)>40)to(i+(d<0?1:-1));setHold(false)}}>
  <div className="heroSlides">{SL.map((s,k)=><div key={k} className={'heroSlide'+(k===i?' on':'')} aria-hidden={k!==i}>
   <div className="eyebrow"><span className="pulse"/> {s.tag}</div><h1>{s.title}</h1><p>{s.text}</p>
   <div className="heroActions"><button className="primary big" tabIndex={k===i?0:-1} onClick={()=>go(s.b1[1])}>{s.b1[0]} <b>↗</b></button>{s.b2&&<button className="outline big" tabIndex={k===i?0:-1} onClick={()=>go(s.b2![1])}>{s.b2[0]}</button>}</div></div>)}</div>
  <div className="heroCtl"><div className="heroDots">{SL.map((_,k)=><button type="button" key={k} className={k===i?'on':''} onClick={()=>to(k)} aria-label={'Слайд '+(k+1)}/>)}</div></div>
  {host&&createPortal(<div className="heroBgs" aria-hidden="true">{SL.map((s,k)=><i key={k} className={'heroBg heroBg'+s.bg+(k===i?' on':'')}><McScene id={s.bg}/>{near(k)&&<Sticker n={s.st} alt={s.alt}/>}</i>)}</div>,host)}</div>}
// Safari не показывает прозрачность у VP9-webm, поэтому для него — лёгкая анимированная WebP-копия
function Sticker({n,alt}:{n:string;alt:string}){
 const [safari,setSafari]=useState(false);
 useEffect(()=>{const u=navigator.userAgent;setSafari(/iPad|iPhone|iPod/.test(u)||/^((?!chrome|android|crios|fxios|edg).)*safari/i.test(u))},[]);
 const base='/mascot/stickers/'+n;
 return safari?<img className="heroSticker" src={base+'.webp'} alt={alt} draggable={false}/>
  :<video className="heroSticker" src={base+'.webm'} autoPlay loop muted playsInline preload="auto" aria-label={alt}/>}

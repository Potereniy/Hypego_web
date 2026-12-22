'use client';
import {useState} from 'react';
const IP='hypego.org:19132';
const V=[['1.21.x','Рекомендуемая версия'],['1.20.6','Java и Bedrock'],['1.20.4','Стабильная'],['1.19.4','Старая версия']];
export default function InstallTab(){const [o,setO]=useState(0),[c,setC]=useState(false);
 return <section className="section"><div className="sectionHead"><div><div className="eyebrow">HYPEGO / INSTALL</div><h2>Установка <em>Minecraft</em></h2></div></div>
  <article className="panel"><small>АДРЕС СЕРВЕРА</small><h3>{IP}</h3><button className="primary" onClick={()=>{navigator.clipboard?.writeText(IP);setC(true);setTimeout(()=>setC(false),1500)}}>{c?'Скопировано ✓':'Копировать IP'}</button></article>
  <div style={{marginTop:14}}>{V.map(([v,t],i)=><div className={'acc2 '+(o===i?'open':'')} key={v}><button type="button" className="acc2Head" onClick={()=>setO(o===i?-1:i)}>Minecraft {v} <b>{o===i?'▴':'▾'}</b></button>
   <div className="acc2Body"><div><p style={{padding:'0 18px 16px'}}>{t}. 1) Установите лаунчер и версию {v}. 2) Откройте «Сетевая игра» → «Добавить сервер». 3) Вставьте адрес <b>{IP}</b> и зайдите. Ник должен совпадать с ником на сайте.</p></div></div></div>)}</div></section>}

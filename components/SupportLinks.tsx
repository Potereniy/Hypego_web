'use client';
import {useState} from 'react';
const CH=[
 {id:'vk',icon:'VK',title:'Сообщество ВКонтакте',text:'Напишите в сообщения сообщества техподдержки. Отвечаем быстро, можно прикрепить скриншоты.',url:'https://vk.ru/hypego_maintenance',btn:'Написать во ВК'},
 {id:'site',icon:'◈',title:'Сайт техподдержки',text:'Откройте портал поддержки команды HypeGo и оставьте обращение там.',url:'https://support.hypego.dev/team',btn:'Открыть сайт'}
];
export default function SupportLinks(){
 const [copied,setCopied]=useState('');
 const copy=(id:string,url:string)=>{navigator.clipboard?.writeText(url);setCopied(id);setTimeout(()=>setCopied(''),1500)};
 return <section className="section"><div className="sectionHead"><div><div className="eyebrow">HYPEGO / SUPPORT</div><h2>Техническая <em>поддержка</em></h2><p className="muted">Выберите, куда удобнее написать свой вопрос.</p></div></div>
  <div className="supportChoice">{CH.map(c=><article className="choiceCard" key={c.id}>
   <span className="choiceIcon">{c.icon}</span><h3>{c.title}</h3><p>{c.text}</p>
   <div className="choiceBtns"><a className="dynBtn" href={c.url} target="_blank" rel="noopener noreferrer"><span>{c.btn}</span><i>→</i></a>
   <button type="button" className="dynGhost" onClick={()=>copy(c.id,c.url)}>{copied===c.id?'Скопировано ✓':'Копировать ссылку'}</button></div></article>)}</div>
  <p className="muted" style={{marginTop:16}}>В обращении укажите ник, что случилось и приложите скриншоты, так мы поможем быстрее.</p></section>}

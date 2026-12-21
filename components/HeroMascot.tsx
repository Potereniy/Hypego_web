'use client';
import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import HeroSlider from './HeroSlider';
// Баннер с маскотом: картинки лежат в public/mascot, список файлов — в public/mascot/manifest.json
export default function HeroMascot({go,user}:{go:(t:string)=>void;user:any}){
 const [list,setList]=useState<string[]|null>(null),[i,setI]=useState(0),[host,setHost]=useState<Element|null>(null),root=useRef<HTMLDivElement>(null);
 useEffect(()=>{fetch('/mascot/manifest.json').then(r=>r.ok?r.json():[]).then(j=>setList(Array.isArray(j)?j.filter((x:any)=>typeof x==='string'):[])).catch(()=>setList([]))},[]);
 useEffect(()=>{setHost(root.current?.closest('.hero')||null)},[list]);
 useEffect(()=>{if(!list||list.length<2)return;const t=setTimeout(()=>setI(v=>(v+1)%list.length),4200);return()=>clearTimeout(t)},[i,list]);
 if(list===null)return <div className="mascotStage"/>;
 if(!list.length)return <HeroSlider go={go} user={user}/>;
 return <div ref={root} className="mascotStage"><div className="mascotGlow"/>
  {list.map((f,k)=><img key={f} src={'/mascot/'+f} alt="Маскот HypeGo" draggable={false} className={'mascotImg'+(k===i?' on':'')}/>)}
  {list.length>1&&<div className="mascotDots">{list.map((_,k)=><button type="button" key={k} className={k===i?'on':''} onClick={()=>setI(k)} aria-label={'Поза '+(k+1)}/>)}</div>}
  {host&&createPortal(<div className="heroBgs" aria-hidden="true">{[0,1,2,3,4,5].map(k=><i key={k} className={'heroBg heroBg'+k+(i%6===k?' on':'')}/>)}</div>,host)}</div>}

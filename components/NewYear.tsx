'use client';
import {useEffect,useRef,useState} from 'react';
export default function NewYear(){
 const [on,setOn]=useState(false),cv=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{let ok=true;const load=()=>fetch('/api/settings').then(r=>r.json()).then(j=>{if(ok)setOn(!!j.newyear)}).catch(()=>{});load();window.addEventListener('hg-settings',load);return()=>{ok=false;window.removeEventListener('hg-settings',load)}},[]);
 useEffect(()=>{document.documentElement.classList.toggle('ny-on',on);const c=cv.current;if(!on||!c)return;
  const x=c.getContext('2d');if(!x)return;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;let w=0,h=0,raf=0,pt=0;
  const fl=Array.from({length:26},()=>({x:Math.random(),y:Math.random(),r:.9+Math.random()*1.8,s:.3+Math.random()*.9,d:Math.random()*6}));
  const rs=()=>{w=c.width=innerWidth;h=c.height=innerHeight};rs();addEventListener('resize',rs);
  const draw=(t:number)=>{const k=pt?Math.min((t-pt)/16.7,3):1;pt=t;x.clearRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.92)';x.shadowColor='rgba(120,150,190,.8)';x.shadowBlur=4;
   for(const f of fl){if(!still&&!document.hidden){f.y+=f.s*.00058*k;f.x+=Math.sin(t/2300+f.d)*.00022*k;if(f.y>1.02){f.y=-.02;f.x=Math.random()}}
    x.beginPath();x.arc(f.x*w,f.y*h,f.r,0,7);x.fill()}
   raf=requestAnimationFrame(draw)};raf=requestAnimationFrame(draw);
  return()=>{cancelAnimationFrame(raf);removeEventListener('resize',rs)}},[on]);
 if(!on)return null;
 return <><canvas ref={cv} className="nySnow" aria-hidden="true"/>
  <svg className="nyGarland" width="100%" height="22" aria-hidden="true"><defs><pattern id="nyp" width="140" height="22" patternUnits="userSpaceOnUse"><path d="M0 4Q35 11 70 4Q105 11 140 4" stroke="#1f5a34" strokeWidth="3.2" fill="none"/><path d="M8 5l-4 9M18 7l-3 9M30 8l-1 9M44 8l2 9M56 6l3 9M70 4l-1 9M82 6l-3 9M94 8l-1 9M108 8l2 9M120 7l3 9M132 5l4 9" stroke="#2f8a50" strokeWidth="2.2" strokeLinecap="round"/><path d="M0 4Q35 11 70 4Q105 11 140 4" stroke="#3aa862" strokeWidth="1" fill="none" opacity=".7"/>{[['#ff3b3b',22,14],['#ffd23a',58,13],['#60a5fa',92,14],['#f472b6',126,14]].map(([c,px,py])=><circle key={String(px)} cx={px} cy={py} r="2.8" fill={String(c)}/>)}</pattern></defs><rect className="nyTwinkle" width="100%" height="22" fill="url(#nyp)"/></svg></>}

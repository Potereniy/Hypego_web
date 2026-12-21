'use client';
import {useEffect,useRef,useState} from 'react';
export default function NewYear(){
 const [on,setOn]=useState(false),cv=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{let ok=true;const load=()=>fetch('/api/settings').then(r=>r.json()).then(j=>{if(ok)setOn(!!j.newyear)}).catch(()=>{});load();window.addEventListener('hg-settings',load);return()=>{ok=false;window.removeEventListener('hg-settings',load)}},[]);
 useEffect(()=>{document.documentElement.classList.toggle('ny-on',on);const c=cv.current;if(!on||!c)return;
  const x=c.getContext('2d');if(!x)return;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;let w=0,h=0,raf=0;
  const fl=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),r:1+Math.random()*2.6,s:.3+Math.random()*.9,d:Math.random()*6}));
  const rs=()=>{w=c.width=innerWidth;h=c.height=innerHeight};rs();addEventListener('resize',rs);
  const draw=(t:number)=>{x.clearRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.92)';x.shadowColor='rgba(120,150,190,.8)';x.shadowBlur=4;
   for(const f of fl){if(!still&&!document.hidden){f.y+=f.s*.9/h*60;f.x+=Math.sin(t/1400+f.d)*.0006;if(f.y>1.02){f.y=-.02;f.x=Math.random()}}
    x.beginPath();x.arc(f.x*w,f.y*h,f.r,0,7);x.fill()}
   raf=requestAnimationFrame(draw)};raf=requestAnimationFrame(draw);
  return()=>{cancelAnimationFrame(raf);removeEventListener('resize',rs)}},[on]);
 if(!on)return null;
 return <><canvas ref={cv} className="nySnow" aria-hidden="true"/>
  <svg className="nyGarland" width="100%" height="46" aria-hidden="true"><defs><pattern id="nyp" width="256" height="46" patternUnits="userSpaceOnUse"><path d="M0 6Q32 30 64 6Q96 30 128 6Q160 30 192 6Q224 30 256 6" stroke="#3a2f27" strokeWidth="1.6" fill="none"/>
   {[['#ff3b3b',32],['#ffd23a',96],['#34d399',160],['#60a5fa',224]].map(([c,px])=><g key={String(px)}><rect x={Number(px)-2} y="19" width="4" height="5" fill="#3a2f27"/><ellipse cx={px} cy="29" rx="4.6" ry="6" fill={String(c)}/></g>)}</pattern></defs>
   <rect className="nyTwinkle" width="100%" height="46" fill="url(#nyp)"/></svg></>}

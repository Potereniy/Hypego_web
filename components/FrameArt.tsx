import React from 'react';
// Рамки-«украшения» в духе Discord: рисуются ВОКРУГ аватара (радиус аватара = 32 из 100), его не закрывают.
type Cfg={c:string;c2?:string;p:string[];x?:string};
const F:Record<string,Cfg>={
 purple:{c:'#a855f7',p:['ring:dash','orbit:star']},neon:{c:'#22e6ff',p:['ring:solid','orbit:pixel']},fire:{c:'#ff6a00',c2:'#ffd23a',p:['flame:16']},
 electric:{c:'#7dd3ff',c2:'#fff27a',p:['ring:dash','bolt:9']},gold:{c:'#ffc233',c2:'#fff3b0',p:['ring:solid','crown','orbit:star']},red:{c:'#ff3b3b',p:['ring:seg','thorn:12']},
 blue:{c:'#3b82f6',c2:'#93c5fd',p:['ring:dash','wings']},emerald:{c:'#2ecc71',c2:'#8bf0a8',p:['ring:solid','leaf:14']},rgb:{c:'#ff0066',p:['ring:solid','orbit:star'],x:'fa-rgb'},
 pulse:{c:'#ff6a00',p:['ring:pulse']},cosmic:{c:'#9b7bff',c2:'#ffd6ff',p:['ring:spin','orbit:star']},
 anime_shadow_hood:{c:'#5b3aa8',c2:'#c4b5fd',p:['hood','ring:dash']},anime_demon_king:{c:'#e11d48',c2:'#ff8a5c',p:['horns','flame:10']},
 anime_kitsune:{c:'#ff8a3d',c2:'#fff1e0',p:['ears','wisps','orbit:ember']},anime_cyber_ronin:{c:'#00f0ff',c2:'#ff2bd6',p:['ring:seg','blade:6','mask'],x:'fa-glitch'},
 mlbb_abyss:{c:'#7c3aed',c2:'#c4b5fd',p:['ring:solid','tendril:10']},mlbb_dragon:{c:'#ef4444',c2:'#fbbf24',p:['horns','thorn:10','ring:seg']},
 mlbb_celestial:{c:'#ffd76a',c2:'#fff',p:['wings','halo','orbit:star']},mlbb_shadow_assassin:{c:'#94a3b8',c2:'#e2e8f0',p:['hood','blade:8']},
 crysis_nanosuit:{c:'#22d3ee',p:['nano','ring:hex']},crysis_armor:{c:'#64748b',c2:'#22d3ee',p:['helmet','ring:seg','thorn:8']},crysis_cloak:{c:'#7dd3fc',p:['ring:dash'],x:'fa-cloak'},
 metro_ranger:{c:'#ff9d2e',p:['gas','ring:dash','orbit:ember']},metro_tunnel:{c:'#e5a00d',c2:'#fff1a8',p:['beam','ring:hex','blade:4']},metro_nosalis:{c:'#ff7a00',p:['claws','ring:seg','orbit:ember']},
 stalker_exoskeleton:{c:'#a3a3a3',c2:'#f59e0b',p:['helmet','ring:hex','thorn:8']},stalker_zone:{c:'#9acd32',c2:'#d9f99d',p:['orbs','ring:dash','trefoil']},
 stalker_monolith:{c:'#ef4444',c2:'#7f1d1d',p:['ring:pulse','blade:6']},stalker_emission:{c:'#7cfc00',c2:'#e6ff8a',p:['bolt:8','orbit:ember']},
 minecraft_netherite:{c:'#7a716b',c2:'#ff7a1a',p:['helmet','ring:pixel','orbit:ember']},minecraft_warden:{c:'#22d3c5',c2:'#0e7490',p:['tendril:12','ring:pulse']},
 minecraft_ender:{c:'#b14cff',c2:'#f0abfc',p:['wings','ring:dash','orbit:pixel']},minecraft_wither:{c:'#71717a',c2:'#e4e4e7',p:['skull','ring:pixel','orbit:smoke']},
 cs2_tactical:{c:'#f5c542',p:['helmet','mask','ring:seg']},cs2_redline:{c:'#ff2a2a',p:['ring:seg','cross']},cs2_smoke:{c:'#9aa4ad',c2:'#e2e8f0',p:['ring:dash','orbit:smoke']},cs2_ace:{c:'#ffd700',c2:'#fff3b0',p:['crown','cross','orbit:star']}
};
// Аватар — скруглённый квадрат (сторона 64, радиус угла 16). D(a) — расстояние от центра до его края в направлении a°.
const D=(a:number)=>{const t=a*Math.PI/180,dx=Math.sin(t),dy=-Math.cos(t);let lo=0,hi=50;for(let k=0;k<24;k++){const m=(lo+hi)/2,qx=Math.abs(m*dx)-16,qy=Math.abs(m*dy)-16,sd=Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-16;if(sd<0)lo=m;else hi=m}return lo};
const T=(a:number,off:number)=>`translate(50 50) rotate(${a}) translate(0 ${-(D(a)+off)})`;
const n=(k:number)=>Array.from({length:k},(_,i)=>i);
const SH:Record<string,[string,(c:string)=>React.ReactNode]>={
 flame:['fa-flick',c=><path d="M-2.8 0Q-1.6 -7 0 -14Q1.6 -7 2.8 0Z" fill={c}/>],bolt:['fa-bolt',c=><path d="M0 0L-2.4 -5L1.8 -7L-1.4 -13" stroke={c} strokeWidth="1.5" fill="none" strokeLinejoin="round"/>],
 thorn:['fa-flick',c=><path d="M-2.2 0L0 -10L2.2 0Z" fill={c}/>],blade:['fa-flick',c=><path d="M-1.4 0L.6 -15L1.4 0Z" fill={c}/>],
 tendril:['fa-sway',c=><path d="M0 0Q4 -5 0 -9T0 -16" stroke={c} strokeWidth="1.6" fill="none" strokeLinecap="round"/>],leaf:['fa-sway',c=><path d="M0 0C3 -3 7 -3 9 0C7 3 3 3 0 0Z" fill={c} transform="rotate(-40)"/>]};
function part(s:string,c:string,c2:string):React.ReactNode{
 const [k,a='']=s.split(':'),N=Number(a)||8;
 if(SH[k])return <g key={s}>{n(N).map(i=><g key={i} transform={T(i*360/N,3)}><g className={SH[k][0]} style={{animationDelay:(i%5)*.2+'s'}}>{SH[k][1](i%2?c2:c)}</g></g>)}</g>;
 switch(k){
 case 'ring':{const d={solid:undefined,pulse:undefined,spin:'4 3',dash:'3.4 2.6',seg:'11 4',pixel:'2.6 2.6',hex:'13 2.5'}[a];
  return <rect key={s} className={a==='pulse'?'fa-pulse':a==='spin'?'fa-spin':''} x="15" y="15" width="70" height="70" rx="19" fill="none" stroke={c} strokeWidth={a==='pixel'?3:2.2} strokeDasharray={d}/>}
 case 'orbit':return <g key={s} className="fa-spin">{n(6).map(i=>{const t=i*60*Math.PI/180,r=41+(i%2)*4,x=50+r*Math.sin(t),y=50-r*Math.cos(t),f=i%2?c2:c;
  return a==='star'?<path key={i} transform={`translate(${x} ${y})`} d="M0 -2.8L.8 -.8L2.8 0L.8 .8L0 2.8L-.8 .8L-2.8 0L-.8 -.8Z" fill={f}/>:a==='pixel'?<rect key={i} x={x-1.5} y={y-1.5} width="3" height="3" fill={f}/>:<circle key={i} cx={x} cy={y} r={a==='smoke'?2.6+(i%3):1.4} fill={f} opacity={a==='smoke'?.5:1}/>})}</g>;
 case 'hood':return <g key={s} className="fa-hood"><path d="M11 72V34Q11 11 34 11H66Q89 11 89 34V72" fill="none" stroke={c} strokeWidth="7" strokeLinecap="round"/><path d="M50 -4L58 8L42 8Z" fill={c}/><path d="M15.5 66V34Q15.5 15.5 34 15.5H66Q84.5 15.5 84.5 34V66" fill="none" stroke={c2} strokeWidth="1.2"/></g>;
 case 'horns':return <g key={s} className="fa-hood" fill={c}><path d="M36 17Q22 16 21 2Q36 6 44 15Z"/><path d="M64 17Q78 16 79 2Q64 6 56 15Z"/><path d="M24 7Q30 9 35 13M76 7Q70 9 65 13" stroke={c2} strokeWidth="1" fill="none"/></g>;
 case 'ears':return <g key={s}>{[1,-1].map(m=><g key={m} className="fa-ear" style={{transformOrigin:50+m*14+'px 18px'}}><path d={`M${50-m*19} 17L${50-m*26} 0L${50-m*7} 11Z`} fill={c}/><path d={`M${50-m*19} 15L${50-m*22} 7L${50-m*12} 11Z`} fill={c2}/></g>)}</g>;
 case 'wisps':return <g key={s}>{[-1,1].map(m=><path key={m} className="fa-sway" d={`M${50+m*36} 62Q${50+m*46} 56 ${50+m*42} 44Q${50+m*38} 52 ${50+m*34} 52Z`} fill={c2} opacity=".85"/>)}</g>;
 case 'crown':return <path key={s} className="fa-bob" d="M38 15L40 4L45 10L50 1L55 10L60 4L62 15Z" fill={c} stroke={c2} strokeWidth=".8"/>;
 case 'halo':return <ellipse key={s} className="fa-pulse" cx="50" cy="8" rx="15" ry="3.6" fill="none" stroke={c2} strokeWidth="1.6"/>;
 case 'wings':return <g key={s} fill={c}><path className="fa-flapL" d="M16 52Q-2 40 2 14Q12 24 17 34Q8 38 15 46Z"/><path className="fa-flapR" d="M84 52Q102 40 98 14Q88 24 83 34Q92 38 85 46Z"/><path d="M8 24Q12 30 17 36M92 24Q88 30 83 36" stroke={c2} strokeWidth="1" fill="none"/></g>;
 case 'helmet':return <g key={s} className="fa-wearTop"><path d="M12 44V34Q12 12 34 12H66Q88 12 88 34V44" fill="none" stroke={c} strokeWidth="5" strokeLinecap="round"/><path d="M16 40V34Q16 16 34 16H66Q84 16 84 34V40" fill="none" stroke={c2} strokeWidth="1.2"/></g>;
 case 'mask':return <g key={s} className="fa-wear"><path d="M34 85Q50 96 66 85L63 97Q50 103 37 97Z" fill="#15171c" stroke={c} strokeWidth="1.5"/><path d="M41 91L47 92M59 91L53 92" stroke={c2} strokeWidth="2" strokeLinecap="round"/></g>;
 case 'gas':return <g key={s} className="fa-wear"><circle cx="84" cy="86" r="9" fill="#15171c" stroke={c} strokeWidth="1.6"/><circle cx="81" cy="84" r="2" fill={c}/><circle cx="87" cy="84" r="2" fill={c}/><circle cx="84" cy="91" r="3" fill="none" stroke={c} strokeWidth="1.3"/></g>;
 case 'trefoil':return <g key={s} className="fa-pulse"><circle cx="86" cy="86" r="7" fill="#15171c" stroke={c} strokeWidth="1.6"/><text x="86" y="90.4" textAnchor="middle" fontSize="11" fill={c}>☢</text></g>;
 case 'skull':return <g key={s} className="fa-bob"><rect x="42" y="2" width="16" height="12" rx="3" fill={c2}/><rect x="44" y="6" width="3.4" height="3.4" fill="#111"/><rect x="52.6" y="6" width="3.4" height="3.4" fill="#111"/><rect x="46" y="11" width="8" height="3" fill={c}/></g>;
 case 'claws':return <g key={s} stroke={c} strokeWidth="2.4" strokeLinecap="round" fill="none" className="fa-pulse">{[0,1,2].map(i=><path key={i} d={`M${87+i*3} ${28+i*3}L${92+i*3} ${50+i*3}`}/>)}</g>;
 case 'beam':return <path key={s} className="fa-pulse" d="M36 15L50 -6L64 15Z" fill={c2} opacity=".7"/>;
 case 'orbs':return <g key={s}>{n(5).map(i=>{const t=i*72*Math.PI/180;return <circle key={i} className="fa-bob" style={{animationDelay:i*.4+'s'}} cx={50+41*Math.sin(t)} cy={50-41*Math.cos(t)} r={2.4+(i%2)} fill={i%2?c2:c} opacity=".85"/>})}</g>;
 case 'cross':return <g key={s} className="fa-tick" stroke={c} strokeWidth="2" strokeLinecap="round">{[0,90,180,270].map(r=><path key={r} transform={T(r,2)} d="M0 0L0 -8"/>)}</g>;
 case 'nano':return <g key={s} className="fa-pulse" fill="none" stroke={c} strokeWidth="1.6">{n(6).map(i=><path key={i} transform={T(i*60,9)} d="M-4 2L0 -3L4 2L0 7Z"/>)}</g>;
 }return null}
export default function FrameArt({frame}:{frame:string}){
 if(!frame||frame==='none')return null;
 const f=F[frame]||{c:'#ff6a00',p:['ring:solid']};
 return <svg className={'frame-art '+(f.x||'')} viewBox="0 0 100 100" aria-hidden="true">{f.p.map(s=>part(s,f.c,f.c2||f.c))}</svg>}

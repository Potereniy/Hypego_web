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

// ===== Иллюстрированные рамки: тело с «дыркой» под аватар (evenodd), поэтому аватар не закрывается =====
const HOLE='M34 17H66Q83 17 83 34V66Q83 83 66 83H34Q17 83 17 66V34Q17 17 34 17Z';
const RG=(o:number)=>{const a=17-o,b=83+o;return `M${a+16} ${a}H${b-16}Q${b} ${a} ${b} ${a+16}V${b-16}Q${b} ${b} ${b-16} ${b}H${a+16}Q${a} ${b} ${a} ${b-16}V${a+16}Q${a} ${a} ${a+16} ${a}Z`};
const gd=(id:string,a:string,b:string)=><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a}/><stop offset="1" stopColor={b}/></linearGradient>;
const mir=(el:React.ReactNode)=><><g>{el}</g><g transform="translate(100 0) scale(-1 1)">{el}</g></>;
const body=(d:string,fill:string,st:string,w=1.1)=><path d={d+HOLE} fillRule="evenodd" fill={fill} stroke={st} strokeWidth={w}/>;
const hexes=(c:string,k:number)=>n(k).map(i=><path key={i} transform={`translate(${14+(i%4)*24} ${i<4?9:91})`} d="M-5 0L-2.5 -4.3H2.5L5 0L2.5 4.3H-2.5Z" fill="none" stroke={c} strokeWidth="1.2"/>);
const B:Record<string,()=>React.ReactNode>={
 anime_shadow_hood:()=><><defs>{gd('hd','#2b1a5e','#6d4bd1')}</defs>
  {body('M7 80Q0 38 28 17Q42 6 50 -9Q58 6 72 17Q100 38 93 80L88 91H12L7 80Z','url(#hd)','#c4b5fd')}
  <path d="M50 -9Q42 32 20 74M50 -9Q58 32 80 74M50 -9V15M9 70Q16 84 30 90M91 70Q84 84 70 90" stroke="#150c33" strokeWidth="1.3" fill="none" opacity=".75"/>
  <path className="fa-sway" d="M50 91L46 99L50 97L54 99Z" fill="#c4b5fd"/></>,
 anime_demon_king:()=><><defs>{gd('dk','#7f1230','#2a0610')}{gd('hn','#ffe4e6','#e11d48')}</defs>
  {body(RG(5),'url(#dk)','#ff4d6d')}
  {mir(<><path d="M30 16Q12 14 6 -8Q26 -4 40 11Z" fill="url(#hn)" stroke="#9f1239" strokeWidth=".8"/><path d="M26 11Q16 8 11 -2" stroke="#9f1239" strokeWidth=".7" fill="none"/></>)}
  {mir(<g className="fa-flick" style={{transformOrigin:'22px 14px'}}><path d="M16 14Q14 6 20 -1Q20 6 24 8Q26 4 25 0Q31 6 28 14Z" fill="#ff7a2e"/></g>)}
  {mir(<circle cx="14" cy="86" r="2.6" fill="#ff4d6d"/>)}</>,
 anime_kitsune:()=><><defs>{gd('kt','#ffb15e','#ff7a1a')}</defs>
  {body(RG(5),'url(#kt)','#fff1e0')}
  {mir(<g className="fa-ear" style={{transformOrigin:'28px 14px'}}><path d="M19 17L10 -8L42 11Z" fill="url(#kt)" stroke="#fff1e0" strokeWidth=".9"/><path d="M21 13L16 0L34 10Z" fill="#ffd1dc"/></g>)}
  {mir(<g className="fa-sway"><path d="M12 78Q-8 70 -4 46Q4 60 14 62Z" fill="#ff8a3d" stroke="#fff1e0" strokeWidth=".8"/><path d="M-4 46Q-2 54 3 58Q-3 56 -4 46Z" fill="#fff"/></g>)}
  <path d="M30 88Q50 96 70 88" stroke="#ef4444" strokeWidth="2" fill="none"/><circle cx="50" cy="94" r="2.6" fill="#ef4444"/></>,
 anime_cyber_ronin:()=><><defs>{gd('cr','#121a2e','#05070d')}</defs>
  {body(RG(4),'url(#cr)','#00f0ff')}
  {mir(<path d="M48 13Q26 13 16 -7Q34 3 48 3Z" fill="#ff2bd6" stroke="#fff" strokeWidth=".6"/>)}
  <path className="fa-pulse" d="M50 -6L55 3L50 12L45 3Z" fill="#00f0ff"/>
  <path d="M74 101L101 74" stroke="#dbeafe" strokeWidth="2.4"/><path d="M70 105L77 98" stroke="#ff2bd6" strokeWidth="5" strokeLinecap="round"/><path d="M80 94L84 98" stroke="#00f0ff" strokeWidth="3"/></>,
 mlbb_celestial:()=><><defs>{gd('cw','#fff6c8','#f2a900')}</defs>
  {body(RG(3),'url(#cw)','#fff')}
  {mir(<g className="fa-flapL" style={{transformOrigin:'17px 58px'}}>{n(5).map(i=><path key={i} d={`M17 ${60-i*5}Q${-6-i*3} ${52-i*9} ${-2+i*4} ${26-i*7}Q${14+i*2} ${40-i*6} 17 ${52-i*5}Z`} fill="url(#cw)" stroke="#b97800" strokeWidth=".5"/>)}</g>)}
  <ellipse className="fa-pulse" cx="50" cy="5" rx="16" ry="4" fill="none" stroke="#fff3b0" strokeWidth="2"/></>,
 mlbb_dragon:()=><><defs>{gd('dg','#ffd36a','#b91c1c')}</defs>
  {body(RG(5),'url(#dg)','#fff0b3')}
  {mir(<path d="M26 14Q8 12 0 -8Q22 -6 38 10Z" fill="#7f1d1d" stroke="#fbbf24" strokeWidth=".9"/>)}
  {n(7).map(i=><path key={i} d={`M${24+i*8.7} 12L${27+i*8.7} 3L${30+i*8.7} 12Z`} fill="#fbbf24"/>)}
  {mir(<path d="M12 40L2 46L12 52L4 60L14 62" stroke="#fbbf24" strokeWidth="1.6" fill="none"/>)}</>,
 mlbb_abyss:()=><><defs>{gd('ab','#4c1d95','#0b0420')}</defs>
  {body(RG(4),'url(#ab)','#a78bfa')}
  {mir(<g className="fa-sway"><path d="M14 80Q-8 84 -2 62Q6 74 12 66Q4 52 -4 44" stroke="#7c3aed" strokeWidth="3.6" strokeLinecap="round" fill="none"/><circle cx="-1" cy="64" r="1.3" fill="#e9d5ff"/><circle cx="3" cy="72" r="1.2" fill="#e9d5ff"/></g>)}
  {mir(<circle className="fa-pulse" cx="22" cy="10" r="2.4" fill="#f0abfc"/>)}</>,
 mlbb_shadow_assassin:()=><><defs>{gd('sa','#3a4254','#0f1218')}</defs>
  <path d="M26 104L74 74M74 104L26 74" stroke="#cbd5e1" strokeWidth="2.2"/><path d="M22 107L30 101M78 107L70 101" stroke="#ef4444" strokeWidth="4" strokeLinecap="round"/>
  {body('M9 80Q2 40 28 18Q44 6 50 -6Q56 6 72 18Q98 40 91 80L86 91H14L9 80Z','url(#sa)','#94a3b8')}
  <path d="M50 -6Q43 30 24 72M50 -6Q57 30 76 72" stroke="#080a0f" strokeWidth="1.3" fill="none"/></>,
 crysis_nanosuit:()=><><defs>{gd('ns','#16303a','#071016')}</defs>{body(RG(6),'url(#ns)','#22d3ee',1.4)}<g className="fa-pulse">{hexes('#22d3ee',8)}</g>
  {mir(<path d="M13 30V50M11 36V56" stroke="#67e8f9" strokeWidth="1.4"/>)}</>,
 crysis_armor:()=><><defs>{gd('ca','#8a97a8','#3b4452')}</defs>{body(RG(7),'url(#ca)','#cbd5e1',1.4)}
  {[[12,12],[88,12],[12,88],[88,88]].map(([x,y],i)=><g key={i}><rect x={x-6} y={y-6} width="12" height="12" fill="#2b323d" stroke="#22d3ee" strokeWidth="1"/><circle cx={x} cy={y} r="1.8" fill="#22d3ee"/></g>)}
  {n(6).map(i=><circle key={i} cx={30+i*8} cy="9" r="1.2" fill="#e2e8f0"/>)}</>,
 metro_ranger:()=><><defs>{gd('mr','#a8541a','#4a2308')}</defs>{body(RG(5),'url(#mr)','#ffb347')}
  {n(8).map(i=><circle key={i} cx={22+i*8} cy="9.5" r="1.3" fill="#ffd9a0"/>)}
  <g className="fa-wear"><circle cx="85" cy="86" r="10" fill="#1a1c20" stroke="#ff9d2e" strokeWidth="1.6"/><circle cx="81" cy="84" r="2.6" fill="#ff9d2e"/><circle cx="89" cy="84" r="2.6" fill="#ff9d2e"/><circle cx="85" cy="92" r="3.6" fill="none" stroke="#ff9d2e" strokeWidth="1.4"/><path d="M76 90Q70 98 60 96" stroke="#ff9d2e" strokeWidth="1.6" fill="none"/></g></>,
 stalker_zone:()=><><defs>{gd('sz','#51611f','#1d2508')}</defs>{body(RG(5),'url(#sz)','#c6e377')}
  <g className="fa-spin" style={{transformOrigin:'86px 86px'}}><circle cx="86" cy="86" r="10" fill="#15190a" stroke="#d9f99d" strokeWidth="1.2"/>{[0,120,240].map(a=><path key={a} transform={`rotate(${a} 86 86)`} d="M86 86L82 77.6A9 9 0 0 1 90 77.6Z" fill="#d9f99d"/>)}<circle cx="86" cy="86" r="2" fill="#d9f99d"/></g>
  {n(4).map(i=><circle key={i} className="fa-bob" style={{animationDelay:i*.5+'s'}} cx={8+i*3} cy={30+i*14} r={2+(i%2)} fill="#bef264" opacity=".8"/>)}</>,
 stalker_exoskeleton:()=><><defs>{gd('se','#b9bcc2','#5c616a')}<pattern id="hz" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="8" fill="#f59e0b"/><rect x="4" width="4" height="8" fill="#1f2328"/></pattern></defs>
  {body(RG(6),'url(#se)','#e5e7eb',1.3)}<path d={RG(6)+RG(2.5)} fillRule="evenodd" fill="url(#hz)" opacity=".9"/>
  {mir(<path d="M10 28H3V44H10M10 56H3V72H10" fill="none" stroke="#f59e0b" strokeWidth="2"/>)}</>,
 minecraft_netherite:()=><><defs>{gd('nt','#4a423e','#1c1816')}</defs>
  {n(28).map(i=>{const t=i<8?[10+i*10,9]:i<16?[10+(i-8)*10,91]:i<22?[9,22+(i-16)*10]:[91,22+(i-22)*10];return <rect key={i} x={t[0]-5} y={t[1]-5} width="10" height="10" fill={i%3?'#4a423e':'#2a2522'} stroke="#15110f" strokeWidth=".8"/>})}
  {[[20,9],[50,91],[9,52],[91,32],[70,9],[30,91]].map(([x,y],i)=><rect key={i} className="fa-pulse" x={x-2.5} y={y-2.5} width="5" height="5" fill="#ff7a1a"/>)}</>,
 minecraft_wither:()=><><defs>{gd('wt','#3a3a40','#101012')}</defs>{body(RG(5),'url(#wt)','#d4d4d8')}
  {[[50,-1,9],[24,3,6],[76,3,6]].map(([x,y,r],i)=><g key={i} className="fa-bob" style={{animationDelay:i*.4+'s'}}><rect x={x-r} y={y-r*.8} width={r*2} height={r*1.6} fill="#e4e4e7" stroke="#52525b" strokeWidth=".8"/><rect x={x-r*.7} y={y-r*.25} width={r*.5} height={r*.5} fill="#111"/><rect x={x+r*.2} y={y-r*.25} width={r*.5} height={r*.5} fill="#111"/><rect x={x-r*.4} y={y+r*.45} width={r*.8} height={r*.3} fill="#111"/></g>)}</>,
 minecraft_warden:()=><><defs>{gd('wd','#0c3a44','#04141a')}</defs>{body(RG(5),'url(#wd)','#22d3c5')}
  {mir(<g className="fa-ear" style={{transformOrigin:'20px 16px'}}><path d="M22 16L8 4L10 -8L28 6Z" fill="#0e5560" stroke="#22d3c5" strokeWidth=".9"/><path d="M12 -2L24 6" stroke="#67e8f9" strokeWidth=".8"/></g>)}
  {n(5).map(i=><circle key={i} className="fa-pulse" style={{animationDelay:i*.3+'s'}} cx={20+i*15} cy="9" r="1.8" fill="#67e8f9"/>)}</>,
 minecraft_ender:()=><><defs>{gd('en','#3b0764','#12031f')}</defs>{body(RG(4),'url(#en)','#d946ef')}
  {mir(<g className="fa-flapL" style={{transformOrigin:'17px 50px'}}><path d="M17 56Q-6 48 -4 14Q10 20 18 34Q8 26 6 40Q14 46 17 46Z" fill="#2b0a4a" stroke="#d946ef" strokeWidth=".9"/><path d="M0 18Q8 30 16 40M-2 30Q6 40 14 46" stroke="#d946ef" strokeWidth=".7" fill="none"/></g>)}
  {mir(<g className="fa-pulse"><rect x="17" y="6" width="6" height="3" fill="#f0abfc"/></g>)}</>,
 cs2_tactical:()=><><defs>{gd('ct','#5a6b4a','#2a3320')}</defs>{body('M9 46Q8 8 50 7Q92 8 91 46L88 91H12Z','url(#ct)','#f5c542')}
  <path d="M30 6Q50 -4 70 6" stroke="#1d2314" strokeWidth="3" fill="none"/>
  <g className="fa-wearTop"><rect x="34" y="-10" width="32" height="9" rx="2" fill="#20241a" stroke="#f5c542" strokeWidth=".9"/><circle cx="42" cy="-6" r="3.4" fill="#34d399"/><circle cx="58" cy="-6" r="3.4" fill="#34d399"/></g></>,
 cs2_ace:()=><><defs>{gd('ac','#fff1a8','#d4a000')}</defs>{body(RG(4),'url(#ac)','#fff8d0')}
  {mir(<g>{n(5).map(i=><path key={i} d={`M${16-i*2} ${88-i*14}Q${2-i*2} ${84-i*14} ${4-i*2} ${76-i*14}Q${14-i*2} ${80-i*14} ${16-i*2} ${88-i*14}Z`} fill="#c28f00"/>)}</g>)}
  <path className="fa-bob" d="M38 12L40 0L45 6L50 -6L55 6L60 0L62 12Z" fill="#ffd700" stroke="#fff8d0" strokeWidth=".8"/></>
};
export default function FrameArt({frame}:{frame:string}){
 if(!frame||frame==='none')return null;
 if(B[frame])return <svg className="frame-art" viewBox="0 0 100 100" aria-hidden="true">{B[frame]()}</svg>;
 const f=F[frame]||{c:'#ff6a00',p:['ring:solid']};
 return <svg className={'frame-art '+(f.x||'')} viewBox="0 0 100 100" aria-hidden="true">{f.p.map(s=>part(s,f.c,f.c2||f.c))}</svg>}

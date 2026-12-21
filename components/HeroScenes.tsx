import React from 'react';
// Сцены баннеров. Маскот — это ТОЧНО стикер /mascot/wave.png (без перерисовки и отзеркаливания).
// Фон, маскот, предметы и передний план лежат в одном SVG, поэтому на любом экране всё совпадает.
// Чтобы добавить новую позу: положи PNG в public/mascot/ и укажи имя в поле img у сцены.
const W=1920,X0=-720,H=650,IW=392,IH=632;
type P={x:number;y:number;w:number;h:number;f?:string;s?:string;o?:number};
const R=({x,y,w,h,f,s,o}:P)=><rect x={x} y={y} width={w} height={h} fill={f} stroke={s} opacity={o}/>;
// Блок Minecraft: лицевая грань + верхняя полоса
const Blk=({x,y,s=60,c='#8b5a2b',t='#5fae3b',th=.28}:{x:number;y:number;s?:number;c?:string;t?:string|null;th?:number})=><g>
 <R x={x} y={y} w={s} h={s} f={c}/><R x={x+s*.15} y={y+s*.5} w={s*.18} h={s*.14} f="#0003"/><R x={x+s*.6} y={y+s*.7} w={s*.2} h={s*.14} f="#0003"/><R x={x+s*.5} y={y+s*.38} w={s*.14} h={s*.12} f="#fff2"/>
 {t&&<R x={x} y={y} w={s} h={s*th} f={t}/>}<R x={x} y={y} w={s} h={s} f="none" s="#0005"/></g>;
const row=(n:number,x:number,y:number,s:number,c:string,t:string|null)=>Array.from({length:n},(_,i)=><Blk key={i} x={x+i*s} y={y} s={s} c={c} t={t}/>);
const Cloud=({x,y,k=1}:{x:number;y:number;k?:number})=><g fill="#fff" opacity=".85"><R x={x} y={y+14*k} w={120*k} h={20*k}/><R x={x+18*k} y={y} w={70*k} h={20*k}/><R x={x+60*k} y={y+6*k} w={50*k} h={14*k}/></g>;
const Torch=({x,y}:{x:number;y:number})=><g><R x={x-4} y={y} w={8} h={34} f="#7a4a1e"/><R x={x-7} y={y-14} w={14} h={16} f="#ff9a1a"/><R x={x-4} y={y-22} w={8} h={12} f="#ffd23a"/><circle cx={x} cy={y-8} r={34} fill="#ff9a1a" opacity=".16"/></g>;
const Stars=({n=40,seed=7}:{n?:number;seed?:number})=><g fill="#fff">{Array.from({length:n},(_,i)=>{const a=Math.sin(seed+i*12.9898)*43758.5453,b=Math.sin(seed+i*78.233)*12345.678;return <R key={i} x={(a-Math.floor(a))*W+X0} y={(b-Math.floor(b))*300} w={i%5?2:3} h={i%5?2:3} o={.4+(i%4)*.15}/>})}</g>;
const Tower=({x,y,w,h,c='#7d8590'}:{x:number;y:number;w:number;h:number;c?:string})=><g><R x={x} y={y} w={w} h={h} f={c}/>
 {Array.from({length:Math.floor(w/24)},(_,i)=><R key={i} x={x+i*24+2} y={y-14} w={14} h={16} f={c}/>)}
 {Array.from({length:Math.floor(h/36)},(_,i)=><R key={'b'+i} x={x} y={y+i*36+34} w={w} h={2} f="#0004"/>)}
 <R x={x+w/2-8} y={y+24} w={16} h={30} f="#1a1f2b"/><R x={x+w/2-8} y={y+24} w={16} h={30} f="none" s="#0006"/></g>;
const Castle=({x,y,k=1}:{x:number;y:number;k?:number})=><g transform={`translate(${x} ${y}) scale(${k})`}>
 <Tower x={0} y={90} w={70} h={240}/><Tower x={200} y={70} w={80} h={260}/><Tower x={70} y={170} w={130} h={160} c="#6b727d"/>
 <R x={110} y={250} w={50} h={80} f="#241608"/><R x={110} y={250} w={50} h={80} f="none" s="#000a"/>
 <R x={39} y={30} w={4} h={62} f="#5b4a38"/><path d="M43 32h42l-10 12 10 12H43Z" fill="#ff6a00"/>
 <R x={238} y={8} w={4} h={62} f="#5b4a38"/><path d="M242 10h42l-10 12 10 12h-42Z" fill="#ff3b3b"/></g>;
const Ground=({y=500,c='#5fae3b',d='#7a4a1e'}:{y?:number;c?:string;d?:string})=><g><R x={X0} y={y} w={W} h={H-y} f={d}/><R x={X0} y={y} w={W} h={22} f={c}/><R x={X0} y={y+22} w={W} h={6} f="#0004"/>
 {Array.from({length:40},(_,i)=><R key={i} x={X0+i*48+((i*37)%20)} y={y+40+(i*53)%90} w={14} h={10} f="#0003"/>)}</g>;
const Chest=({x,y,s=70}:{x:number;y:number;s?:number})=><g><R x={x} y={y} w={s} h={s*.7} f="#8b5a2b" s="#2a1608"/><R x={x} y={y} w={s} h={s*.28} f="#a8702f" s="#2a1608"/><R x={x+s*.42} y={y+s*.2} w={s*.16} h={s*.2} f="#ffd23a" s="#2a1608"/></g>;
const Diamond=({x,y,s=14}:{x:number;y:number;s?:number})=><path d={`M${x} ${y}l${s} ${-s*.7}l${s} ${s*.7}l${-s} ${s*1.1}Z`} fill="#5eead4" stroke="#0e7490" strokeWidth="2"/>;
const Sign=({x,y,w,h,lines}:{x:number;y:number;w:number;h:number;lines:[string,number,string?][]})=><g><R x={x+w/2-7} y={y+h} w={14} h={90} f="#6b4423"/><R x={x} y={y} w={w} h={h} f="#c9954f" s="#4a2c10"/><R x={x+6} y={y+6} w={w-12} h={h-12} f="none" s="#7a4a1e" o={.6}/>
 {lines.map(([t,fs,c],i)=><text key={i} x={x+w/2} y={y+h*.36+i*(fs+12)} textAnchor="middle" fontFamily="Manrope,system-ui,sans-serif" fontWeight={900} fontSize={fs} fill={c||'#2a1608'}>{t}</text>)}</g>;
// Предметы в руке. Координаты в пикселях самого стикера (392×632). Кулак: (52,385).
const Pickaxe=()=><g transform="rotate(-18 52 385)"><R x={46} y={300} w={12} h={190} f="#8b5a2b" s="#3b2410"/><path d="M-20 296Q52 230 124 296L124 316Q52 262 -20 316Z" fill="#c8d0d8" stroke="#3b4652" strokeWidth="4"/><circle cx="52" cy="385" r="2" fill="none"/></g>;
const Sword=()=><g transform="rotate(-16 52 385)"><R x={44} y={170} w={16} h={190} f="#dbeafe" s="#3b6aa8"/><R x={50} y={176} w={4} h={176} f="#fff" o={.8}/><R x={14} y={356} w={76} h={14} f="#ff6a00" s="#7a2d00"/><R x={46} y={370} w={12} h={60} f="#5b3a1a" s="#2a1608"/><R x={40} y={428} w={24} h={14} f="#ffd23a" s="#7a5a00"/></g>;
const Shield=()=><g transform="translate(-34 330)"><path d="M0 0h110v70q0 60-55 86Q0 130 0 70Z" fill="#2b3340" stroke="#0b0f16" strokeWidth="5"/><path d="M10 10h90v60q0 48-45 70Q10 118 10 70Z" fill="#3f8f5a" stroke="#1d5a36" strokeWidth="3"/><text x="55" y="86" textAnchor="middle" fontWeight="900" fontSize="34" fill="#f58220" fontFamily="Manrope,system-ui,sans-serif">HG</text></g>;
type Scene={bg:React.ReactNode;fg?:React.ReactNode;x:number;feet:number;h:number;item?:React.ReactNode;img?:string;sky:string};
const SCENES:Record<number,Scene>={
 // 0 — замок на закате
 0:{sky:'#2a1230',x:850,feet:520,h:470,bg:<g><defs><linearGradient id="s0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b1647"/><stop offset=".55" stopColor="#c2410c"/><stop offset="1" stopColor="#ffb347"/></linearGradient></defs><R x={X0} y={0} w={W} h={H} f="url(#s0)"/><Stars n={26}/><circle cx="640" cy="360" r="70" fill="#ffd23a" opacity=".9"/><Cloud x={420} y={90}/><Cloud x={760} y={50} k={.8}/>
  <path d="M-720 470H0L160 380L300 450L470 340L640 440L800 370L1000 450L1200 390V520H-720Z" fill="#3b1f4a"/><Castle x={520} y={160} k={1.15}/><Ground y={520}/><Torch x={470} y={466}/><Torch x={1010} y={466}/>{row(3,40,460,60,'#7d8590','#7d8590')}</g>},
 // 1 — стопка блоков, небо
 6:{sky:'#4aa3e8',x:830,feet:440,h:440,bg:<g><defs><linearGradient id="s1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d4f91"/><stop offset="1" stopColor="#7cc4ff"/></linearGradient></defs><R x={X0} y={0} w={W} h={H} f="url(#s1)"/><Cloud x={560} y={70}/><Cloud x={980} y={150} k={.7}/><Cloud x={300} y={180} k={.9}/>
  <g>{row(6,760,440,60,'#8b5a2b','#5fae3b')}{row(5,790,500,60,'#8b5a2b',null)}{row(3,850,560,60,'#6b727d',null)}</g><g>{row(2,540,520,60,'#8b5a2b','#5fae3b')}</g><Blk x={1130} y={380} c="#a16207" t="#5fae3b"/><Blk x={1130} y={320} c="#a16207" t={null}/><Diamond x={560} y={470}/></g>},
 // 2 — стоит у вывески с IP и показывает на неё
 1:{sky:'#0a1030',x:760,feet:500,h:450,bg:<g><R x={X0} y={0} w={W} h={H} f="#0a1030"/><Stars n={60} seed={3}/><circle cx="1090" cy="90" r="34" fill="#fff6c8"/><path d="M-720 500H0L200 400L360 470L560 380L760 470L1000 400L1200 480V520H-720Z" fill="#141b4a"/><Ground y={500} c="#2f8a50" d="#5a3a1c"/><Torch x={620} y={466}/><Torch x={1130} y={466}/></g>,
  fg:<Sign x={930} y={150} w={240} h={150} lines={[['ЗАХОДИ',30],['hypego.org',26,'#9a3d00'],['19132',30,'#9a3d00']]}/>},
 // 3 — за прилавком магазина
 2:{sky:'#3b2a14',x:820,feet:640,h:520,bg:<g><R x={X0} y={0} w={W} h={H} f="#2a1a0a"/>{Array.from({length:12},(_,i)=><R key={i} x={X0+i*160} y={0} w={4} h={H} f="#0004"/>)}<R x={X0} y={150} w={W} h={14} f="#6b4423"/><R x={X0} y={310} w={W} h={14} f="#6b4423"/>
  <Chest x={620} y={80}/><Chest x={700} y={240}/><Diamond x={1010} y={110}/><Diamond x={1070} y={260}/><Torch x={600} y={240}/><Torch x={1130} y={250}/><R x={880} y={20} w={260} h={50} f="#c2410c" s="#5a1a00"/><text x="1010" y="55" textAnchor="middle" fontWeight="900" fontSize="26" fill="#fff" fontFamily="Manrope,system-ui,sans-serif">МАГАЗИН</text></g>,
  fg:<g><R x={600} y={470} w={600} h={190} f="#8b5a2b" s="#3b2410"/><R x={600} y={470} w={600} h={20} f="#c9954f"/>{Array.from({length:10},(_,i)=><R key={i} x={600+i*60} y={490} w={2} h={170} f="#0004"/>)}<Chest x={640} y={410} s={70}/><Diamond x={1090} y={436}/></g>},
 // 4 — сидит за ноутбуком в пещере
 7:{sky:'#031a1c',x:830,feet:700,h:540,bg:<g><R x={X0} y={0} w={W} h={H} f="#0b2a30"/>{Array.from({length:60},(_,i)=><R key={i} x={((i*97)%W+X0)} y={(i*61)%H} w={40} h={40} f={i%7?'#0f3a42':'#15505a'} o={.5}/>)}<Diamond x={640} y={140}/><Diamond x={700} y={190}/><Diamond x={1060} y={80}/><Torch x={620} y={380}/></g>,
  fg:<g><R x={640} y={510} w={560} h={140} f="#8b5a2b" s="#3b2410"/><R x={640} y={510} w={560} h={18} f="#c9954f"/><g transform="translate(870 400)"><path d="M0 0h190l20 108H-20Z" fill="#4b5563" stroke="#9ca3af" strokeWidth="4"/><text x="95" y="72" textAnchor="middle" fontWeight="900" fontSize="44" fill="#f58220" fontFamily="Manrope,system-ui,sans-serif">HG</text></g><R x={690} y={474} w={40} h={36} f="#e5e7eb" s="#6b7280"/><R x={696} y={456} w={28} h={20} f="#ff6a00"/></g>},
 // 5 — у костра, сообщество
 3:{sky:'#06161a',x:800,feet:520,h:470,bg:<g><R x={X0} y={0} w={W} h={H} f="#07141a"/><Stars n={50} seed={9}/><path d="M-720 460H0L220 380L420 450L640 360L900 440L1200 380V520H-720Z" fill="#0b2a2f"/><Ground y={520} c="#2f7a50" d="#3a2a14"/>
  <Tower x={120} y={380} w={90} h={140} c="#8b5a2b"/><R x={110} y={350} w={110} h={34} f="#a8302a"/><Tower x={260} y={410} w={70} h={110} c="#6b4423"/><Torch x={720} y={456}/></g>,
  fg:<g><R x={560} y={520} w={110} h={14} f="#6b4423" s="#2a1608"/><R x={575} y={508} w={80} h={14} f="#8b5a2b" s="#2a1608"/><path d="M590 508q10-40 25-20q15-45 28 0q10-22 12 20Z" fill="#ff9a1a"/><path d="M606 508q9-26 18-12q10-28 16 12Z" fill="#ffd23a"/><circle cx="616" cy="480" r="70" fill="#ff9a1a" opacity=".14"/></g>},
 // 6 — шахта с киркой
 8:{sky:'#150b30',x:830,feet:560,h:480,item:<Pickaxe/>,bg:<g><R x={X0} y={0} w={W} h={H} f="#1a0f3a"/>{Array.from({length:70},(_,i)=><R key={i} x={((i*83)%W+X0)} y={(i*47)%H} w={52} h={52} f={i%6?'#2a1a5a':'#352070'} o={.55}/>)}<Diamond x={620} y={300}/><Diamond x={680} y={340}/><Diamond x={1090} y={200}/><R x={980} y={230} w={200} h={14} f="#6b4423"/><Torch x={700} y={440}/></g>,
  fg:<g><R x={X0} y={560} w={W} h={90} f="#2b2f3a"/>{Array.from({length:20},(_,i)=><R key={i} x={i*60} y={560} w={60} h={60} f="none" s="#0006"/>)}</g>},
 // 7 — хранилище с замком (безопасность)
 4:{sky:'#07140d',x:850,feet:530,h:460,item:<Shield/>,bg:<g><R x={X0} y={0} w={W} h={H} f="#0a1a12"/>{Array.from({length:50},(_,i)=><R key={i} x={((i*101)%W+X0)} y={(i*73)%H} w={60} h={60} f="none" s="#2ecc7122"/>)}<R x={600} y={120} w={230} h={380} f="#4b5563" s="#111827"/><circle cx="715" cy="300" r="62" fill="#374151" stroke="#2ecc71" strokeWidth="6"/><R x={690} y={290} w={50} h={44} f="#ffd23a" s="#7a5a00"/><path d="M698 290v-18a17 17 0 0 1 34 0v18" fill="none" stroke="#ffd23a" strokeWidth="8"/><Ground y={530} c="#2f8a50" d="#1c1c22"/><Torch x={570} y={476}/></g>},
 // 8 — правила: каменная скрижаль
 5:{sky:'#180606',x:740,feet:520,h:460,bg:<g><R x={X0} y={0} w={W} h={H} f="#1a0707"/>{Array.from({length:40},(_,i)=><R key={i} x={((i*113)%W+X0)} y={(i*59)%H} w={70} h={70} f="none" s="#ff3b3b22"/>)}<Ground y={520} c="#7d8590" d="#2b2b33"/><Torch x={1020} y={430}/></g>,
  fg:<g><R x={1040} y={140} w={150} h={360} f="#6b727d" s="#111"/><R x={1040} y={140} w={150} h={30} f="#8b929c"/><text x="1115" y="210" textAnchor="middle" fontWeight="900" fontSize="22" fill="#ffd23a" fontFamily="Manrope,system-ui,sans-serif">ПРАВИЛА</text>{[250,290,330,370].map(y=><R key={y} x={1062} y={y} w={106} h={8} f="#ffffff55"/>)}</g>},
 // 9 — Незер с мечом
 9:{sky:'#240509',x:830,feet:560,h:480,item:<Sword/>,bg:<g><defs><linearGradient id="s9" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a0508"/><stop offset="1" stopColor="#7a1d0c"/></linearGradient></defs><R x={X0} y={0} w={W} h={H} f="url(#s9)"/><R x={X0} y={590} w={W} h={60} f="#ff6a00"/><R x={X0} y={580} w={W} h={14} f="#ffb347"/>{Array.from({length:24},(_,i)=><R key={i} x={i*52} y={560} w={52} h={30} f="#6b1d1d" s="#2a0508"/>)}{Array.from({length:5},(_,i)=><g key={i}><R x={640+i*120} y={380-(i%2)*60} w={40} h={180+(i%2)*60} f="#5a1414" s="#2a0508"/></g>)}</g>}
};
export function SceneArt({id,img='wave.png'}:{id:number;img?:string}){
 const S=SCENES[id]||SCENES[0],k=S.h/IH,x=S.x,y=S.feet-IH*k*.97;
 return <svg className="heroScene" viewBox={`${X0} 0 ${W} ${H}`} preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
  <defs><linearGradient id="hsh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#050505" stopOpacity=".94"/><stop offset=".38" stopColor="#050505" stopOpacity=".74"/><stop offset=".7" stopColor="#050505" stopOpacity=".12"/><stop offset="1" stopColor="#050505" stopOpacity="0"/></linearGradient></defs>
  {S.bg}<R x={X0} y={0} w={W} h={H} f="url(#hsh)"/>
  <ellipse cx={x+IW*k*.5} cy={S.feet} rx={IW*k*.4} ry={9} fill="#000" opacity=".4"/>
  <g className="heroMasc" style={{transformOrigin:`${x+IW*k/2}px ${S.feet}px`}}><g transform={`translate(${x} ${y}) scale(${k})`}><image href={'/mascot/'+img} width={IW} height={IH}/>{S.item}</g></g>
  {S.fg}</svg>}
export default SceneArt;

import React from 'react';
// Пиксельные сцены в стиле Minecraft (1 клетка = 1 блок). Справа оставлено место для маскота.
const rnd=(s:number)=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
type P={sky:string[];sun?:[number,number,string];stars?:number;clouds?:boolean;hill:[string,string];g:[string,string,string,string,string,string];tree?:'oak'|'spruce'|'cactus'|'dark';ores?:boolean;ex?:string[]};
const PR:Record<string,P>={
 day:{sky:['#4f9fee','#66adf2','#7dbbf6','#95c9f9','#aed7fb','#c6e4fd'],sun:[116,6,'#fff2a0'],clouds:true,hill:['#6aa3d899','#4f9a4f99'],g:['#6cc03f','#58a832','#8d5c31','#7a4c27','#7d7d7d','#6a6a6a'],tree:'oak',ores:true},
 night:{sky:['#070b1c','#0b1230','#101a42','#17235a','#1f2f70','#2a3c86'],sun:[116,6,'#e8eefc'],stars:70,hill:['#1a2a5599','#14401f99'],g:['#3f8f2a','#2f7220','#6b4526','#5a381e','#5e5e66','#4d4d55'],tree:'oak',ores:true,ex:['creeper']},
 cave:{sky:['#2c2c30','#323236','#38383c','#3e3e43','#444449','#4a4a50'],hill:['#26262a','#1e1e22'],g:['#6e6e74','#5e5e64','#585860','#4a4a52','#44444a','#3a3a40'],ores:true,ex:['torches']},
 forest:{sky:['#4aa0d8','#5cb0de','#70bfe4','#86cceb','#9cd8f0','#b2e3f4'],clouds:true,hill:['#3f8f4f88','#2f7a3f88'],g:['#4fa83a','#3f8f2f','#7d5230','#6a4425','#7a7a7a','#686868'],tree:'dark',ores:true},
 end:{sky:['#07040f','#0c0618','#120a24','#190f30','#21143c','#2a1948'],stars:90,hill:['#1a0f2e','#241540'],g:['#e3e08f','#d3d07e','#c4c16f','#b2af60','#9c9950','#8a8744'],ex:['pillars']},
 nether:{sky:['#2a0505','#3b0707','#4c0a0a','#5e0e0c','#73120e','#8a1810'],hill:['#5a1414cc','#7a1f14cc'],g:['#8a2a2a','#772020','#6a1c1c','#5a1616','#4e1212','#3f0e0e'],ex:['lava','portal']},
 snow:{sky:['#122046','#1b3166','#27457f','#3a5c97','#587eb2','#86a9d0'],stars:40,hill:['#3a5a8f99','#2d6a5599'],g:['#ffffff','#dbe7f5','#8d5c31','#7a4c27','#7d7d7d','#6a6a6a'],tree:'spruce',ex:['gifts']},
 desert:{sky:['#f08a3a','#f39a4a','#f6ab5a','#f8bc6e','#fad084','#fbe09c'],sun:[112,10,'#fff6c0'],hill:['#d9a45e99','#c4904c99'],g:['#e6c97a','#d8ba68','#cfae5c','#bf9d4c','#a98a3d','#937630'],tree:'cactus',ex:['pyramid']}};
const MAP:Record<number,string>={0:'day',1:'night',2:'cave',3:'forest',4:'end',5:'nether',6:'snow',7:'desert',8:'night',9:'day'};
export default function McScene({id}:{id:number}){
 const p=PR[MAP[id]||'day'],R=rnd(id*97+13),el:React.ReactNode[]=[];let k=0;
 const r=(x:number,y:number,w:number,h:number,f:string,o?:number)=>{el.push(<rect key={k++} x={x} y={y} width={w} height={h} fill={f} opacity={o}/>)};
 const n=p.sky.length;p.sky.forEach((c,i)=>r(0,i*48/n,160,48/n+.5,c));
 for(let i=0;i<(p.stars||0);i++)r(R()*160|0,R()*30|0,1,1,'#fff',.35+R()*.65);
 if(p.sun){const[x,y,c]=p.sun;r(x-1,y-1,8,8,c,.3);r(x,y,6,6,c)}
 if(p.clouds)[[16,9],[58,5],[92,12]].forEach(([x,y])=>{r(x,y,12,2,'#fff',.92);r(x+2,y-2,8,2,'#fff',.92);r(x+3,y+2,7,1,'#fff',.7)});
 for(let x=0;x<160;x++){const a=Math.round(9+4*Math.sin(x/17+id)+3*Math.sin(x/7+2*id)),b=Math.round(5+3*Math.sin(x/11+id*2)+2*Math.sin(x/5));r(x,48-a,1,a+1,p.hill[0]);r(x,48-b,1,b+1,p.hill[1])}
 const g=p.g;r(0,48,160,2,g[0]);r(0,50,160,1,g[1]);r(0,51,160,5,g[2]);r(0,56,160,4,g[4]);
 for(let i=0;i<300;i++){const x=R()*160|0,y=48+(R()*12|0);r(x,y,1,1,y<51?(R()<.5?g[1]:g[0]):y<56?g[3]:g[5])}
 if(p.ores)for(let i=0;i<16;i++)r(R()*160|0,56+(R()*4|0),1,1,['#5cf0ff','#ffd23a','#ff4d4d','#e8e8e8'][i%4]);
 const xs=[6,22,38,56,74,90];
 xs.forEach((x,i)=>{if(R()<.25&&i>2)return;const t=p.tree;
  if(t==='oak'||t==='dark'){const lc=t==='dark'?['#2f6f27','#3d8a31']:['#3f8f2f','#52ab3d'];r(x,42,2,6,'#6b4a26');r(x-2,38,6,4,lc[0]);r(x-1,36,4,2,lc[1]);r(x-2,38,1,1,lc[1]);r(x+3,40,1,1,lc[1])}
  if(t==='spruce'){r(x,41,2,7,'#5a3b1e');r(x-3,44,8,2,'#1f5a34');r(x-2,42,6,2,'#256a3c');r(x-1,40,4,2,'#2c7a44');r(x,38,2,2,'#33884c');r(x-3,44,8,1,'#fff');r(x-2,42,6,1,'#fff');r(x-1,40,4,1,'#fff');r(x,38,2,1,'#fff')}
  if(t==='cactus'){r(x,41,2,7,'#3a8a3a');r(x-2,43,2,1,'#3a8a3a');r(x-2,41,1,3,'#3a8a3a');r(x+3,44,2,1,'#3a8a3a');r(x+4,42,1,3,'#3a8a3a')}});
 (p.ex||[]).forEach(e=>{
  if(e==='creeper'){r(68,40,6,8,'#4cb04c');r(69,41,1,1,'#111');r(72,41,1,1,'#111');r(70,43,2,2,'#111');r(69,44,1,2,'#111');r(72,44,1,2,'#111');r(68,40,6,1,'#5ccc5c')}
  if(e==='torches')[14,48,80].forEach(x=>{r(x-3,36,8,10,'#ffb347',.22);r(x,40,1,5,'#8b5a2b');r(x,38,1,2,'#ffd23a');r(x-1,39,3,1,'#ff9a2e')});
  if(e==='pillars')[10,36,62,86].forEach((x,i)=>{r(x,18+i%2*6,3,30-i%2*6,'#1a1024');r(x,18+i%2*6,3,1,'#3a2a50');r(x,16+i%2*6,3,2,'#c36bff')});
  if(e==='lava'){r(38,48,22,3,'#ff7a1a');r(40,48,18,1,'#ffd23a');r(70,49,14,2,'#ff5a0a')}
  if(e==='portal'){r(18,32,6,16,'#15091f');r(19,33,4,14,'#a24dff',.85);r(20,36,2,6,'#d8a6ff',.8)}
  if(e==='pyramid'){for(let i=0;i<10;i++)r(52+i,38+i,40-2*i,1,i%2?'#c9a85a':'#d8b968');}
  if(e==='gifts'){r(30,45,3,3,'#e11d48');r(31,45,1,3,'#ffd23a');r(36,46,2,2,'#22c55e');r(36,47,2,1,'#fff')}});
 return <svg viewBox="0 0 160 60" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" style={{position:'absolute',inset:0,width:'100%',height:'100%'}} aria-hidden="true">{el}</svg>}

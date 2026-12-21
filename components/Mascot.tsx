import React from 'react';
// Маскот HypeGo: кудрявый парень с бородой, жилет «HG». Позы: wave, laptop, pickaxe, sword.
const SK='#f1c49a',HR='#241b1b',OR='#f58220',GR='#c9ccd1',DK='#26262b';
const arm=(d:string,w:number,c:string)=><path d={d} stroke={c} strokeWidth={w} strokeLinecap="round" fill="none"/>;
const glove=(x:number,y:number)=><circle cx={x} cy={y} r="11" fill="#17171a"/>;
export default function Mascot({pose}:{pose:'wave'|'laptop'|'pickaxe'|'sword'}){
 return <svg viewBox="0 0 220 300" role="img" aria-label="Маскот HypeGo">
  <ellipse cx="108" cy="292" rx="56" ry="6" fill="#0006"/>
  <rect x="78" y="196" width="26" height="70" rx="8" fill={DK}/><rect x="112" y="196" width="26" height="70" rx="8" fill="#303036"/>
  <path d="M70 262h38v14H66Q64 266 70 262Z" fill="#fff" stroke="#17171a" strokeWidth="3"/><path d="M112 262h38q6 4 4 14h-42Z" fill="#fff" stroke="#17171a" strokeWidth="3"/>
  <rect x="72" y="112" width="72" height="92" rx="14" fill={GR}/>
  <path d="M72 118L96 112L102 204H80Q72 204 72 192ZM144 118L120 112L114 204H136Q144 204 144 192Z" fill={DK}/><path d="M76 140H98M118 140H140M76 166H98M118 166H140" stroke={OR} strokeWidth="6"/>
  <text x="108" y="146" textAnchor="middle" fontSize="15" fontWeight="900" fill={OR}>HG</text>
  {pose==='wave'&&<>{arm('M70 124L58 160L56 186',17,GR)}{glove(56,194)}{arm('M146 124L168 100',17,GR)}{arm('M168 100L176 58',13,SK)}{glove(177,48)}</>}
  {pose==='laptop'&&<>{arm('M70 124L60 168L84 190',17,GR)}{arm('M146 124L156 168L132 190',17,GR)}<rect x="66" y="160" width="84" height="46" rx="5" fill="#4b5563" stroke="#9ca3af" strokeWidth="3"/><circle cx="108" cy="183" r="8" fill={OR}/>{glove(86,204)}{glove(130,204)}</>}
  {pose==='pickaxe'&&<>{arm('M70 124L58 160L56 186',17,GR)}{glove(56,194)}<path d="M166 250L158 70" stroke="#8b5a2b" strokeWidth="9" strokeLinecap="round"/><path d="M120 58Q158 28 200 66" stroke="#aab4bf" strokeWidth="12" strokeLinecap="round" fill="none"/>{arm('M146 124L160 150',17,GR)}{glove(160,152)}</>}
  {pose==='sword'&&<>{arm('M70 124L56 156L74 176',17,GR)}{glove(76,180)}<path d="M154 120L204 24" stroke="#d6e6ff" strokeWidth="11" strokeLinecap="round"/><path d="M154 120L204 24" stroke="#7aa7e8" strokeWidth="3"/><rect x="136" y="116" width="34" height="8" rx="3" fill={OR} transform="rotate(-27 153 120)"/>{arm('M146 124L152 140',17,GR)}{glove(150,134)}</>}
  <g>{[...Array(9)].map((_,i)=>{const a=(200+i*17)*Math.PI/180;return <circle key={i} cx={108+44*Math.cos(a)} cy={66+42*Math.sin(a)} r="15" fill={HR}/>})}</g>
  <circle cx="108" cy="72" r="38" fill={SK}/>
  <path d="M70 52Q108 30 146 52L146 62Q108 46 70 62Z" fill="#17171a"/><path d="M70 58Q108 42 146 58" stroke={OR} strokeWidth="3" fill="none"/>
  <path d="M70 78Q72 124 108 124Q144 124 146 78Q132 102 108 102Q84 102 70 78Z" fill={HR}/>
  <circle cx="92" cy="76" r="10" fill="#fff"/><circle cx="124" cy="76" r="10" fill="#fff"/><circle cx="93" cy="77" r="6" fill="#3f8f4a"/><circle cx="125" cy="77" r="6" fill="#3f8f4a"/><circle cx="94" cy="77" r="2.6" fill="#111"/><circle cx="126" cy="77" r="2.6" fill="#111"/>
  <path d="M82 64Q92 60 100 64M116 64Q124 60 134 64" stroke={HR} strokeWidth="4" strokeLinecap="round" fill="none"/>
  <path d="M94 100Q108 112 122 100Q108 106 94 100Z" fill="#fff" stroke="#6b3b2a" strokeWidth="2"/></svg>}

// @ts-nocheck
'use client';
import {useEffect,useRef} from 'react';
import * as THREE from 'three';
// 3D-маскот HypeGo в стиле Minecraft: собран из кубов, машет, держит кирку и меч, следит за курсором.
const mat=(c:number)=>new THREE.MeshLambertMaterial({color:c});
const cube=(w:number,h:number,d:number,c:any,x=0,y=0,z=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),Array.isArray(c)?c:mat(c));m.position.set(x,y,z);return m};
const tex=(draw:(g:CanvasRenderingContext2D)=>void)=>{const c=document.createElement('canvas');c.width=c.height=64;draw(c.getContext('2d')!);const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshLambertMaterial({map:t})};
const face=()=>tex(g=>{g.fillStyle='#f1c49a';g.fillRect(0,0,64,64);g.fillStyle='#241b1b';g.fillRect(8,16,20,4);g.fillRect(36,16,20,4);g.fillStyle='#fff';g.fillRect(10,23,16,12);g.fillRect(38,23,16,12);g.fillStyle='#3f8f4a';g.fillRect(16,24,9,11);g.fillRect(44,24,9,11);g.fillStyle='#111';g.fillRect(19,27,4,6);g.fillRect(47,27,4,6);g.fillStyle='#241b1b';g.fillRect(0,42,64,22);g.fillRect(0,34,7,10);g.fillRect(57,34,7,10);g.fillStyle='#fff';g.fillRect(21,45,22,7);g.fillStyle='#6b3b2a';g.fillRect(21,52,22,2)});
const chest=()=>tex(g=>{g.fillStyle='#c9ccd1';g.fillRect(0,0,64,64);g.fillStyle='#26262b';g.fillRect(6,0,22,64);g.fillRect(36,0,22,64);g.fillStyle='#f58220';g.fillRect(6,18,22,5);g.fillRect(36,18,22,5);g.fillRect(6,40,22,5);g.fillRect(36,40,22,5);g.fillStyle='#f58220';g.font='bold 15px sans-serif';g.textAlign='center';g.fillText('HG',32,13)});
const POSES=['wave','pickaxe','sword'];
export default function Mascot3D(){
 const host=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=host.current;if(!el)return;let r:any;
  try{r=new THREE.WebGLRenderer({alpha:true,antialias:true})}catch{document.documentElement.classList.add('no-webgl');return}
  r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.setClearColor(0,0);el.appendChild(r.domElement);r.domElement.style.cssText='width:100%;height:100%;display:block';
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,100);cam.position.set(0,2.3,10.5);cam.lookAt(0,2.1,0);
  scene.add(new THREE.AmbientLight(0xffe6cc,1.05));const dl=new THREE.DirectionalLight(0xffffff,.85);dl.position.set(3,6,6);scene.add(dl);const rim=new THREE.PointLight(0xff8a2e,18,14);rim.position.set(-4,3,-2);scene.add(rim);
  const g=new THREE.Group();scene.add(g);
  const skin=0xf1c49a,shadow=new THREE.Mesh(new THREE.CircleGeometry(1.5,24),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.3}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.02;scene.add(shadow);
  // ноги и кроссовки
  g.add(cube(.55,1.15,.6,0x303036,-.3,1.0),cube(.55,1.15,.6,0x26262b,.3,1.0),cube(.6,.3,.85,0xffffff,-.3,.27,.1),cube(.6,.3,.85,0xffffff,.3,.27,.1));
  // туловище
  const sh=mat(0xc9ccd1),front=chest();g.add(cube(1.3,1.5,.7,[sh,sh,sh,sh,front,sh],0,2.45));
  // голова: лицо спереди, борода по бокам, кудри, повязка
  const sk=mat(skin),head=new THREE.Group();head.position.set(0,3.65,0);g.add(head);
  head.add(cube(1.2,1.2,1.2,[sk,sk,sk,sk,face(),sk]));
  head.add(cube(.06,.5,1.2,0x241b1b,-.62,-.35),cube(.06,.5,1.2,0x241b1b,.62,-.35),cube(1.26,.18,1.26,0x17171a,0,.3),cube(1.28,.05,1.28,0xf58220,0,.2));
  for(let i=0;i<22;i++){const s=.38+Math.random()*.22;head.add(cube(s,s,s,0x241b1b,(Math.random()-.5)*1.5,.55+Math.random()*.45,(Math.random()-.5)*1.5))}
  for(let i=0;i<8;i++)head.add(cube(.42,.42,.42,0x241b1b,(Math.random()-.5)*1.4,.2+Math.random()*.4,-.62-Math.random()*.1));
  // руки (шарнир в плече) + перчатки
  const mkArm=(x:number)=>{const a=new THREE.Group();a.position.set(x,3.05,0);a.add(cube(.46,.7,.5,0xc9ccd1,0,-.3),cube(.4,.7,.44,skin,0,-.95),cube(.5,.36,.52,0x17171a,0,-1.45));g.add(a);return a};
  const L=mkArm(-.9),R=mkArm(.9);
  const tool=new THREE.Group();tool.position.set(0,-1.45,.3);R.add(tool);
  const pick=new THREE.Group();pick.add(cube(.14,1.5,.14,0x8b5a2b,0,.6),cube(1.1,.16,.16,0xaab4bf,0,1.35),cube(.2,.35,.18,0xaab4bf,-.55,1.2),cube(.2,.35,.18,0xaab4bf,.55,1.2));
  const sword=new THREE.Group();sword.add(cube(.16,1.7,.07,0xd6e6ff,0,1.0),cube(.55,.12,.12,0xf58220),cube(.12,.4,.12,0x5a3a1a,0,-.2));
  tool.add(pick,sword);
  const resize=()=>{const w=el.clientWidth||200,h=el.clientHeight||200;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
  const ro=new ResizeObserver(resize);ro.observe(el);resize();
  let px=0;const mv=(e:PointerEvent)=>{px=(e.clientX/innerWidth-.5)*2};addEventListener('pointermove',mv);
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clock=new THREE.Clock();let raf=0,pose=0,last=0;
  const draw=()=>{const t=clock.getElapsedTime();pose=Math.floor(t/6)%POSES.length;const p=POSES[pose],k=.08;
   g.rotation.y+=((px*.6+Math.sin(t*.7)*.3)-g.rotation.y)*.06;g.position.y=Math.abs(Math.sin(t*2.2))*.07;head.rotation.y=Math.sin(t*1.1)*.18;head.rotation.z=Math.sin(t*.9)*.04;
   let rx=0,rz=.06,lx=Math.sin(t*2)*.08;pick.visible=p==='pickaxe';sword.visible=p==='sword';
   if(p==='wave'){rz=-2.45+Math.sin(t*7)*.32;rx=0}
   if(p==='pickaxe'){rx=-1.55-Math.sin(t*3.4)*.9;rz=-.15}
   if(p==='sword'){rx=-1.1+Math.sin(t*5)*.5;rz=-.35}
   R.rotation.x+=(rx-R.rotation.x)*k;R.rotation.z+=(rz-R.rotation.z)*k;L.rotation.x=lx;
   r.render(scene,cam)};
  const loop=()=>{raf=requestAnimationFrame(loop);if(document.hidden)return;draw()};
  if(still)draw();else loop();
  return()=>{cancelAnimationFrame(raf);ro.disconnect();removeEventListener('pointermove',mv);r.dispose();el.innerHTML=''}},[]);
 return <div ref={host} style={{width:'100%',height:'100%'}} aria-hidden="true"/>}

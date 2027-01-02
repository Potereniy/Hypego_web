'use client';
import {useEffect,useState} from 'react';
import {upload} from '@vercel/blob/client';
import FrameArt from './FrameArt';

// 5 ролей клана: от участника до главы
const RK:Record<string,string>={leader:'Глава',deputy:'Заместитель',manager:'Менеджер',operator:'Оператор',member:'Участник'};
const ORDER:Record<string,number>={member:0,operator:1,manager:2,deputy:3,leader:4};
const ASSIGN=['deputy','manager','operator','member'];
const ROLE_INFO:[string,string][]=[
 ['Глава','всё: название и тег, оформление, роли, передача клана'],
 ['Заместитель','оформление (аватарка, баннер, цвет), вступление, роли до менеджера, исключение'],
 ['Менеджер','описание и девиз, роли оператора и участника, исключение'],
 ['Оператор','исключает участников'],
 ['Участник','состоит в клане'],
];
const Ava=({u}:{u:any})=><div className={`avatar-visual avatar-frame-${u.avatar_frame||'none'} avatar smallAvatar`}><div className="avatar-base">{u.avatar_url?<img src={u.avatar_url} alt=""/>:String(u.display_name||u.username||'?').slice(0,1).toUpperCase()}</div><FrameArt frame={u.avatar_frame||'none'}/></div>;
const Badge=({c,size=46}:{c:any;size?:number})=><div className="clanBadge clanBadgeImg" style={{width:size,height:size,fontSize:size*.44,borderColor:c.color||undefined}}>{c.avatar_url?<img src={c.avatar_url} alt=""/>:String(c.name||'?').slice(0,1).toUpperCase()}</div>;

async function uploadImage(file:File,kind:'avatar'|'banner',clanId:string):Promise<string>{
 if(!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type))throw new Error('Нужна картинка JPG, PNG, WebP или GIF');
 const max=(kind==='banner'?6:3)*1048576;
 if(file.size>max)throw new Error(kind==='banner'?'Баннер не больше 6 МБ':'Аватарка не больше 3 МБ');
 const safe=file.name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-50)||'image';
 const blob=await upload(`clan-${kind}-${Date.now()}-${safe}`,file,{access:'public',handleUploadUrl:'/api/clan-image/upload',clientPayload:JSON.stringify({clan_id:clanId,kind,type:file.type})});
 return blob.url;
}

export default function ClansTab(){
 const [d,setD]=useState<any>({clans:[],mine:null,authed:false}),[q,setQ]=useState(''),[sort,setSort]=useState('top'),[sel,setSel]=useState<string|null>(null),[det,setDet]=useState<any>(null),[name,setName]=useState(''),[msg,setMsg]=useState(''),[loading,setLoading]=useState(true),[showSet,setShowSet]=useState(false),[form,setForm]=useState<any>({}),[busy,setBusy]=useState(false);
 const list=async()=>{setLoading(true);try{const r=await fetch(`/api/clans?q=${encodeURIComponent(q)}&sort=${sort}`);setD(await r.json())}catch{}setLoading(false)};
 const detail=async(id:string)=>{try{const r=await fetch('/api/clans?id='+id);const j=await r.json();setDet(r.ok?j:null);if(r.ok)setForm({name:j.clan.name,tag:j.clan.tag||'',description:j.clan.description||'',slogan:j.clan.slogan||'',color:j.clan.color||'',join_mode:j.clan.join_mode||'open'});if(!r.ok)setMsg(j.error||'Ошибка')}catch{}};
 useEffect(()=>{list()},[sort]);useEffect(()=>{setDet(null);if(sel)detail(sel)},[sel]);
 const act=async(body:any,after?:()=>void)=>{setMsg('');const r=await fetch('/api/clans',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json();if(!r.ok){setMsg(j.error||'Ошибка');return false}setName('');after?after():(list(),sel&&detail(sel));return true};
 const pickImage=async(kind:'avatar'|'banner',file?:File|null)=>{
  if(!file||!det)return;setBusy(true);setMsg('');
  try{const url=await uploadImage(file,kind,det.clan.id);await act({action:'update_look',clan_id:det.clan.id,[kind==='avatar'?'avatar_url':'banner_url']:url},()=>{detail(det.clan.id);list()})}
  catch(e:any){setMsg(e.message||'Не удалось загрузить картинку')}
  setBusy(false)};
 const clearImage=(kind:'avatar'|'banner')=>act({action:'update_look',clan_id:det.clan.id,[kind==='avatar'?'avatar_url':'banner_url']:''},()=>{detail(det.clan.id);list()});

 if(sel){const c=det?.clan,P=det?.perms||{},myR=ORDER[det?.myRank||'']??-1;
  const canAnySettings=P.editText;
  return <section className="section"><button className="outline" onClick={()=>{setSel(null);list()}}>← Все кланы</button>
  {msg&&<p style={{color:'#ff6a00'}}>{msg}</p>}{!det&&<p className="muted">Загрузка…</p>}
  {det&&<><article className="clanHero" style={{['--clan' as any]:c.color||'#ff7a00'}}>
    <div className={'clanBanner'+(c.banner_url?' has':'')} style={c.banner_url?{backgroundImage:`url(${c.banner_url})`}:undefined}/>
    <div className="clanHeroBody">
     <Badge c={c} size={84}/>
     <div className="clanHeroText"><div className="eyebrow">СТАТИСТИКА КЛАНА</div><h2>{c.tag&&<span className="clanTag">[{c.tag}]</span>}{c.name}</h2>
      {c.slogan&&<p className="clanSloganLine">“{c.slogan}”</p>}
      <span className="muted">Глава: {c.owner} · {c.join_mode==='closed'?'🔒 закрыт для вступления':'🔓 открыт для вступления'}</span>{c.description&&<p className="clanDesc">{c.description}</p>}</div>
     <div className="clanHeroActions">
      {canAnySettings&&<button className="outline" onClick={()=>setShowSet(v=>!v)}>⚙ Настройки клана</button>}
      {det.me&&(det.mine===c.id?<button className="outline" onClick={()=>act({action:'leave'},()=>{setSel(null);list()})}>{det.isOwner?'Распустить клан':'Выйти из клана'}</button>:!det.mine&&<button className="primary" onClick={()=>act({action:'join',clan_id:c.id})}>Вступить</button>)}
     </div></div></article>

   {showSet&&canAnySettings&&<article className="panel form clanSettings">
    <h3>Настройки клана</h3>
    {P.editLook&&<div className="clanLook">
     <div><span className="clanLookLabel">Аватарка</span><div className="clanLookRow"><Badge c={c} size={56}/>
      <label className="outline clanFile">{busy?'Загружаем…':'Выбрать'}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden disabled={busy} onChange={e=>{pickImage('avatar',e.target.files?.[0]);e.target.value=''}}/></label>
      {c.avatar_url&&<button type="button" className="outline" onClick={()=>clearImage('avatar')}>Убрать</button>}</div><small className="muted">Квадрат, до 3 МБ</small></div>
     <div><span className="clanLookLabel">Баннер</span><div className="clanLookRow"><div className={'clanBannerThumb'+(c.banner_url?' has':'')} style={c.banner_url?{backgroundImage:`url(${c.banner_url})`}:undefined}/>
      <label className="outline clanFile">{busy?'Загружаем…':'Выбрать'}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden disabled={busy} onChange={e=>{pickImage('banner',e.target.files?.[0]);e.target.value=''}}/></label>
      {c.banner_url&&<button type="button" className="outline" onClick={()=>clearImage('banner')}>Убрать</button>}</div><small className="muted">Широкая картинка, до 6 МБ</small></div>
     <label>Цвет клана<span className="clanColorRow"><input type="color" value={form.color||'#ff7a00'} onChange={e=>setForm({...form,color:e.target.value})}/><button type="button" className="outline" onClick={()=>setForm({...form,color:''})}>Сбросить</button><small className="muted">{form.color||'стандартный'}</small></span></label>
     <label>Вступление<select value={form.join_mode||'open'} onChange={e=>setForm({...form,join_mode:e.target.value})}><option value="open">Открыто: может вступить любой</option><option value="closed">Закрыто: новых участников не принимаем</option></select></label>
    </div>}
    {P.editBase&&<><label>Название<input value={form.name||''} maxLength={24} onChange={e=>setForm({...form,name:e.target.value})}/></label>
     <label>Тег (2–5 символов, необязательно)<input value={form.tag||''} maxLength={5} onChange={e=>setForm({...form,tag:e.target.value})} placeholder="HG"/></label></>}
    <label>Девиз клана (строка под названием, до 80 символов)<input value={form.slogan||''} maxLength={80} onChange={e=>setForm({...form,slogan:e.target.value})} placeholder="Например: играем честно, побеждаем вместе"/></label>
    <label>Описание (до 200 символов)<textarea rows={3} maxLength={200} value={form.description||''} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Расскажите, чем занимается клан"/></label>
    <button className="primary" onClick={()=>act({action:'update_settings',clan_id:c.id,...form},()=>{setMsg('');setShowSet(false);list();detail(c.id)})}>Сохранить настройки</button>
   </article>}

   <div className="clanStats"><div><b>{det.stats.members}</b><span>участников</span></div><div><b>{det.stats.officers}</b><span>в управлении</span></div><div><b>{det.stats.days}</b><span>дней существует</span></div><div><b>{new Date(c.created_at).toLocaleDateString('ru-RU')}</b><span>дата создания</span></div></div>
   <h3>Участники клана</h3><div className="playerList">{det.members.map((m:any)=>{const mr=ORDER[m.rank]??0,below=mr<myR;return <article key={m.id} className="playerListRow clanMember" style={{cursor:'default'}}><Ava u={m}/>
    <div className="playerListIdentity"><strong className={`nickname-effect-${m.nickname_effect||'none'}`} style={{color:m.nickname_color||undefined}}>{m.display_name||m.username}</strong><span>@{m.username} · {m.site_role}</span></div>
    <div className="playerListRole"><span className={'rankTag '+m.rank}>{RK[m.rank]||'Участник'}</span></div>
    {below&&(P.setRank||P.kick||P.transfer)?<div className="clanRowActions">
     {P.setRank&&<select aria-label="Роль" value={m.rank} onChange={e=>act({action:'set_rank',clan_id:c.id,user_id:m.id,rank:e.target.value})}>{ASSIGN.filter(r=>ORDER[r]<myR||r===m.rank).map(r=><option key={r} value={r}>{RK[r]}</option>)}</select>}
     {P.transfer&&<button className="outline" onClick={()=>{if(window.confirm('Передать клан игроку '+m.username+'? Вы станете заместителем.'))act({action:'transfer',clan_id:c.id,user_id:m.id},()=>{setMsg('');detail(c.id);list()})}}>Передать клан</button>}
     {P.kick&&<button className="outline danger" onClick={()=>{if(window.confirm('Исключить '+m.username+' из клана?'))act({action:'kick',clan_id:c.id,user_id:m.id})}}>Исключить</button>}
    </div>:<div className="playerListArrow"> </div>}</article>})}</div>
   <details className="clanRoles"><summary>Роли клана и их права</summary><ul>{ROLE_INFO.map(([t,i])=><li key={t}><b>{t}</b>: {i}</li>)}</ul></details></>}</section>}

 return <section className="section"><div className="eyebrow">COMMUNITY</div><h2>Кланы <em>Hypego</em></h2>
  <div className="playersToolbar"><div className="searchLine playersSearch"><input placeholder="Найти клан по названию" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&list()}/><button className="primary" onClick={list}>Поиск</button></div>
   <select value={sort} onChange={e=>setSort(e.target.value)} style={{maxWidth:200}}><option value="top">Самые большие</option><option value="new">Новые</option></select></div>
  {d.authed&&!d.mine&&<article className="panel form" style={{margin:'14px 0'}}><label>Создать клан<input value={name} maxLength={24} onChange={e=>setName(e.target.value)} placeholder="Название клана"/></label><button className="primary" onClick={()=>act({action:'create',name},list)}>Создать</button></article>}
  {msg&&<p style={{color:'#ff6a00'}}>{msg}</p>}
  <div className="playerList">{loading&&<div className="panel playerListState">Загружаем кланы…</div>}{!loading&&!d.clans.length&&<div className="panel playerListState">Кланов по этому запросу нет.</div>}
   {!loading&&d.clans.map((c:any)=><article key={c.id} className="playerListRow clanRow" style={c.color?{['--clan' as any]:c.color}:undefined} role="link" tabIndex={0} onClick={()=>setSel(c.id)} onKeyDown={e=>(e.key==='Enter'||e.key===' ')&&setSel(c.id)}>
    <Badge c={c}/><div className="playerListIdentity"><strong>{c.tag&&<span className="clanTag">[{c.tag}]</span>}{c.name}</strong>{c.slogan&&<span className="clanSloganLine">“{c.slogan}”</span>}<span>Глава: {c.owner}{c.join_mode==='closed'?' · 🔒 закрыт':''}</span></div>
    <div className="playerListRole"><span>{c.members} уч.</span>{d.mine===c.id&&<small className="chspBadge" style={{background:'#ff6a0033',color:'#ffb347'}}>ваш клан</small>}</div><div className="playerListArrow">›</div></article>)}</div></section>}

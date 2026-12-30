'use client';
import {useEffect,useState} from 'react';
import FrameArt from './FrameArt';
const RK:Record<string,string>={leader:'Глава',officer:'Заместитель',member:'Участник'};
const Ava=({u}:{u:any})=><div className={`avatar-visual avatar-frame-${u.avatar_frame||'none'} avatar smallAvatar`}><div className="avatar-base">{u.avatar_url?<img src={u.avatar_url} alt=""/>:String(u.display_name||u.username||'?').slice(0,1).toUpperCase()}</div><FrameArt frame={u.avatar_frame||'none'}/></div>;
export default function ClansTab(){
 const [d,setD]=useState<any>({clans:[],mine:null,authed:false}),[q,setQ]=useState(''),[sort,setSort]=useState('top'),[sel,setSel]=useState<string|null>(null),[det,setDet]=useState<any>(null),[name,setName]=useState(''),[msg,setMsg]=useState(''),[loading,setLoading]=useState(true),[showSet,setShowSet]=useState(false),[form,setForm]=useState<any>({});
 const list=async()=>{setLoading(true);try{const r=await fetch(`/api/clans?q=${encodeURIComponent(q)}&sort=${sort}`);setD(await r.json())}catch{}setLoading(false)};
 const detail=async(id:string)=>{try{const r=await fetch('/api/clans?id='+id);const j=await r.json();setDet(r.ok?j:null);if(r.ok)setForm({name:j.clan.name,tag:j.clan.tag||'',description:j.clan.description||'',join_mode:j.clan.join_mode||'open'});if(!r.ok)setMsg(j.error||'Ошибка')}catch{}};
 useEffect(()=>{list()},[sort]);useEffect(()=>{setDet(null);if(sel)detail(sel)},[sel]);
 const act=async(body:any,after?:()=>void)=>{setMsg('');const r=await fetch('/api/clans',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json();if(!r.ok){setMsg(j.error||'Ошибка');return}setName('');after?after():(list(),sel&&detail(sel))};
 if(sel){const c=det?.clan;return <section className="section"><button className="outline" onClick={()=>{setSel(null);list()}}>← Все кланы</button>
  {msg&&<p style={{color:'#ff6a00'}}>{msg}</p>}{!det&&<p className="muted">Загрузка…</p>}
  {det&&<><article className="panel" style={{marginTop:14,display:'flex',gap:14,alignItems:'center',flexWrap:'wrap'}}><div className="clanBadge" style={{width:64,height:64,fontSize:28}}>{c.name.slice(0,1).toUpperCase()}</div>
    <div style={{flex:1,minWidth:180}}><div className="eyebrow">СТАТИСТИКА КЛАНА</div><h2 style={{margin:'4px 0'}}>{c.tag&&<span className="clanTag">[{c.tag}]</span>}{c.name}</h2><span className="muted">Глава: {c.owner} · {c.join_mode==='closed'?'🔒 закрыт для вступления':'🔓 открыт для вступления'}</span>{c.description&&<p className="clanDesc">{c.description}</p>}</div>
    {(det.myRank==='leader'||det.myRank==='officer')&&<button className="outline" onClick={()=>setShowSet(v=>!v)}>⚙ Настройки клана</button>}
    {det.authed!==false&&det.me&&(det.mine===c.id?<button className="outline" onClick={()=>act({action:'leave'},()=>{setSel(null);list()})}>{det.isOwner?'Распустить клан':'Выйти из клана'}</button>:!det.mine&&<button className="primary" onClick={()=>act({action:'join',clan_id:c.id})}>Вступить</button>)}</article>
   {showSet&&(det.myRank==='leader'||det.myRank==='officer')&&<article className="panel form clanSettings">
    <h3>Настройки клана</h3>
    {det.myRank==='leader'?<>
     <label>Название<input value={form.name||''} maxLength={24} onChange={e=>setForm({...form,name:e.target.value})}/></label>
     <label>Тег (2–5 символов, необязательно)<input value={form.tag||''} maxLength={5} onChange={e=>setForm({...form,tag:e.target.value})} placeholder="HG"/></label>
     <label>Вступление<select value={form.join_mode||'open'} onChange={e=>setForm({...form,join_mode:e.target.value})}><option value="open">Открыто: может вступить любой</option><option value="closed">Закрыто: новых участников не принимаем</option></select></label>
    </>:<p className="muted">Заместитель может менять только описание клана.</p>}
    <label>Описание (до 200 символов)<textarea rows={3} maxLength={200} value={form.description||''} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Расскажите, чем занимается клан"/></label>
    <button className="primary" onClick={()=>act({action:'update_settings',clan_id:c.id,...form},()=>{setMsg('');setShowSet(false);list();detail(c.id)})}>Сохранить настройки</button>
   </article>}
   <div className="clanStats"><div><b>{det.stats.members}</b><span>участников</span></div><div><b>{det.stats.officers}</b><span>заместителей</span></div><div><b>{det.stats.days}</b><span>дней существует</span></div><div><b>{new Date(c.created_at).toLocaleDateString('ru-RU')}</b><span>дата создания</span></div></div>
   <h3>Участники клана</h3><div className="playerList">{det.members.map((m:any)=><article key={m.id} className="playerListRow" style={{cursor:'default'}}><Ava u={m}/>
    <div className="playerListIdentity"><strong className={`nickname-effect-${m.nickname_effect||'none'}`} style={{color:m.nickname_color||undefined}}>{m.display_name||m.username}</strong><span>@{m.username} · {m.site_role}</span></div>
    <div className="playerListRole"><span className={'rankTag '+(m.rank==='leader'?'leader':'')}>{RK[m.rank]||'Участник'}</span></div>
    {m.rank!=='leader'&&(det.isOwner||(det.myRank==='officer'&&m.rank==='member'))?<div className="clanRowActions">
     {det.isOwner&&<button className="outline" onClick={()=>act({action:'set_rank',clan_id:c.id,user_id:m.id,rank:m.rank==='officer'?'member':'officer'})}>{m.rank==='officer'?'Снять ранг':'Повысить'}</button>}
     {det.isOwner&&<button className="outline" onClick={()=>{if(window.confirm('Передать клан игроку '+m.username+'? Вы станете заместителем.'))act({action:'transfer',clan_id:c.id,user_id:m.id},()=>{setMsg('');detail(c.id);list()})}}>Передать клан</button>}
     <button className="outline danger" onClick={()=>{if(window.confirm('Исключить '+m.username+' из клана?'))act({action:'kick',clan_id:c.id,user_id:m.id})}}>Исключить</button>
    </div>:<div className="playerListArrow"> </div>}</article>)}</div></>}</section>}
 return <section className="section"><div className="eyebrow">COMMUNITY</div><h2>Кланы <em>Hypego</em></h2>
  <div className="playersToolbar"><div className="searchLine playersSearch"><input placeholder="Найти клан по названию" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&list()}/><button className="primary" onClick={list}>Поиск</button></div>
   <select value={sort} onChange={e=>setSort(e.target.value)} style={{maxWidth:200}}><option value="top">Самые большие</option><option value="new">Новые</option></select></div>
  {d.authed&&!d.mine&&<article className="panel form" style={{margin:'14px 0'}}><label>Создать клан<input value={name} maxLength={24} onChange={e=>setName(e.target.value)} placeholder="Название клана"/></label><button className="primary" onClick={()=>act({action:'create',name},list)}>Создать</button></article>}
  {msg&&<p style={{color:'#ff6a00'}}>{msg}</p>}
  <div className="playerList">{loading&&<div className="panel playerListState">Загружаем кланы…</div>}{!loading&&!d.clans.length&&<div className="panel playerListState">Кланов по этому запросу нет.</div>}
   {!loading&&d.clans.map((c:any)=><article key={c.id} className="playerListRow" role="link" tabIndex={0} onClick={()=>setSel(c.id)} onKeyDown={e=>(e.key==='Enter'||e.key===' ')&&setSel(c.id)}>
    <div className="clanBadge">{c.name.slice(0,1).toUpperCase()}</div><div className="playerListIdentity"><strong>{c.tag&&<span className="clanTag">[{c.tag}]</span>}{c.name}</strong><span>Глава: {c.owner}{c.join_mode==='closed'?' · 🔒 закрыт':''}</span></div>
    <div className="playerListRole"><span>{c.members} уч.</span>{d.mine===c.id&&<small className="chspBadge" style={{background:'#ff6a0033',color:'#ffb347'}}>ваш клан</small>}</div><div className="playerListArrow">›</div></article>)}</div></section>}

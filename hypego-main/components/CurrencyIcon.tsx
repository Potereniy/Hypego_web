const P:Record<string,{c:string;d:React.ReactNode}>={
 KZT:{c:'#ffb347',d:<path d="M6 7h12M6 10h12M12 10v8" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="square"/>},
 RUB:{c:'#ff6a00',d:<path d="M8 19V6h5a3.5 3.5 0 010 7H8M6 16h8" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="square"/>},
 EUR:{c:'#ffd2a8',d:<path d="M17 7.5A6 6 0 1017 16.5M5 10.5h9M5 13.5h9" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="square"/>},
 HP:{c:'#ff3d00',d:<path d="M13 3L6 13h5l-1 8 8-11h-5z" fill="currentColor"/>}
};
export default function CurrencyIcon({c,label=true}:{c:string;label?:boolean}){const p=P[c]||P.RUB;
 return <span style={{whiteSpace:'nowrap'}}><svg className="curIcon" viewBox="0 0 24 24" style={{color:p.c}} aria-hidden>{p.d}</svg>{label&&c}</span>}

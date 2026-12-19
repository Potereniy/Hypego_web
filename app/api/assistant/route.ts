import {NextResponse} from 'next/server';
const hits=new Map<string,{n:number;t:number}>();
const SYSTEM=`Ты — помощник сайта Minecraft-проекта HypeGo. Отвечай по-русски, коротко и дружелюбно. Помогаешь с: регистрацией и подтверждением почты, входом, профилем (рамка, баннер, музыка), магазином и привилегиями, валютами (KZT, RUB, EUR; HP — только для персонала), правилами, тикетами поддержки, установкой Minecraft. Ты не выдаёшь привилегии, не меняешь баланс, не снимаешь баны и не просишь пароли, коды и данные карт. Если вопрос требует действий администрации — посоветуй создать тикет в тех.поддержку. Если не знаешь — честно скажи об этом.`;
export async function POST(req:Request){
 const ip=(req.headers.get('x-forwarded-for')||'x').split(',')[0],now=Date.now(),h=hits.get(ip);
 if(h&&now-h.t<60000){if(h.n>=12)return NextResponse.json({error:'Слишком много сообщений, подождите минуту.'},{status:429});h.n++}else hits.set(ip,{n:1,t:now});
 const key=process.env.ANTHROPIC_API_KEY;if(!key)return NextResponse.json({error:'Помощник пока не подключён администратором.'});
 let body:any;try{body=await req.json()}catch{return NextResponse.json({error:'Неверный запрос'},{status:400})}
 const messages=(Array.isArray(body.messages)?body.messages:[]).slice(-10).filter((m:any)=>(m.role==='user'||m.role==='assistant')&&typeof m.content==='string').map((m:any)=>({role:m.role,content:m.content.slice(0,500)}));
 while(messages.length&&messages[0].role!=='user')messages.shift();
 if(!messages.length)return NextResponse.json({error:'Пустой запрос'},{status:400});
 try{const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'x-api-key':key,'anthropic-version':'2023-06-01','content-type':'application/json'},body:JSON.stringify({model:process.env.ASSISTANT_MODEL||'claude-haiku-5-5',max_tokens:500,system:SYSTEM,messages})});
  const j=await r.json();const reply=j?.content?.find((b:any)=>b.type==='text')?.text;return NextResponse.json(reply?{reply}:{error:'Помощник временно недоступен.'})}
 catch{return NextResponse.json({error:'Помощник временно недоступен.'})}}

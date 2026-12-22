import {neon} from '@neondatabase/serverless';
import {readFile,readdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const url=process.env.DATABASE_URL;
if(!url){console.error('DATABASE_URL отсутствует (.env или переменная окружения).');process.exit(1)}
const sql=neon(url);
// делит SQL на запросы, не разрезая блоки $$ ... $$
function split(t){const out=[];let cur='',dollar=false;for(let i=0;i<t.length;i++){if(t.startsWith('$$',i)){dollar=!dollar;cur+='$$';i++;continue}if(t[i]===';'&&!dollar){if(cur.trim())out.push(cur.trim());cur=''}else cur+=t[i]}if(cur.trim())out.push(cur.trim());return out}
const root=new URL('..',import.meta.url).pathname;
const tasks=[['SQL','schema.sql']];
for(const f of (await readdir(root+'db/migrations')).filter(f=>f.endsWith('.sql')).sort())tasks.push(['SQL','db/migrations/'+f]);
for(const m of ['email-auth','news','privilege-controls','privilege-quantity','support-tickets','direct-messages','profile-effects','profile-music','punishment-evidence','trainee-applications','trainee-comments','rcon','global-chat','global-chat-moderation','audit-permissions','chsp']){try{await readFile(root+`scripts/migrate-${m}.mjs`);tasks.push(['JS',`scripts/migrate-${m}.mjs`])}catch{}}
for(const f of (await readdir(root)).filter(f=>/^migration-.*\.sql$/.test(f)).sort())tasks.push(['SQL',f]);
for(const f of (await readdir(root+'migrations')).filter(f=>f.endsWith('.sql')).sort())tasks.push(['SQL','migrations/'+f]);
async function run([k,f]){if(k==='JS'){execFileSync('node',[root+f],{stdio:'pipe',env:process.env});return}
 for(const q of split(await readFile(root+f,'utf8')))await sql.query(q)}
let failed=tasks;
for(let pass=1;pass<=3&&failed.length;pass++){const next=[];
 for(const t of failed){try{await run(t);console.log('✓',t[1])}catch(e){next.push(t);if(pass===3)console.log('✗',t[1],'—',String(e.stderr||e.message).split('\n')[0].slice(0,140))}}
 failed=next}
console.log(failed.length?`\nНе применено: ${failed.length}. Остальное готово.`:'\nБаза полностью настроена. Теперь: npm run admin:create');

// Redacted configuration inventory only. Never print env values or make calls.
import {readFileSync,existsSync,writeFileSync} from 'node:fs';
import {parseEnv} from 'node:util';
const path='docs/CREDENTIALS.md',source=readFileSync(path,'utf8'),template=parseEnv(readFileSync('.env.example','utf8')),local=existsSync('.env')?parseEnv(readFileSync('.env','utf8')):{};
const status=k=>!Object.hasOwn(local,k)?'Not present':!String(local[k]).trim()?'Blank':(/(?:_ENABLED|_CONFIRMED)$/.test(k)?(local[k]==='true'?'Enabled':local[k]==='false'?'Disabled':'Check format'):'Configured');
const rows=new Map();for(const line of source.split(/\r?\n/)){const fields=line.split('|').slice(1,-1).map(s=>s.trim());if(Object.hasOwn(template,fields[0])){if(rows.has(fields[0]))throw Error('Duplicate credential row: '+fields[0]);rows.set(fields[0],{status:status(fields[0]),service:fields[1],required:fields[3],location:fields[4],setup:fields[5],verification:fields[7]});}}
const missing=Object.keys(template).filter(k=>!rows.has(k));if(missing.length)throw Error('Missing credential rows: '+missing.join(', '));
if(process.argv.includes('--update-docs')){
 const out=source.split(/\r?\n/).map(line=>{if(line.startsWith('| Variable | Service |'))return line.replace(/\s*\|\s*Local status \|$/, '')+' Local status |';if(line.startsWith('|---|---|---|---|---|---|---|---|---|'))return '|---|---|---|---|---|---|---|---|---|---|';const fields=line.split('|').slice(1,-1).map(s=>s.trim());if(rows.has(fields[0]))return '| '+[...fields.slice(0,9),status(fields[0])].join(' | ')+' |';return line;}).join('\n');
 writeFileSync(path,out,'utf8');
}
console.log(JSON.stringify({scope:'Local .env presence / gate status only; not authentication or Vercel status',count:rows.size,variables:Object.fromEntries(rows)},null,2));

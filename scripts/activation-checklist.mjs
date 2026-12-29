// Redacted configuration inventory only. Never print env values or make calls.
import {readFileSync,existsSync,writeFileSync} from 'node:fs';
import {parseEnv} from 'node:util';
const path='docs/guides/CREDENTIALS.md';
const source=readFileSync(path,'utf8'), template=parseEnv(readFileSync('.env.example','utf8'));
const local=existsSync('.env')?parseEnv(readFileSync('.env','utf8')):{};
const processValue=k=>Object.entries(process.env).find(([name])=>name.toUpperCase()===k)?.[1];
const status=k=>{
 if(!Object.hasOwn(local,k)){
   if(processValue(k)?.trim())return 'CONFIGURED BUT UNVERIFIED — process only';
   return ['SUPABASE_ANON_KEY','SUPABASE_SERVICE_ROLE_KEY'].includes(k)?'DEPRECATED — not declared':Object.hasOwn(template,k)?'MISSING — not declared':'OPTIONAL — unset (runtime/temporary)';
 }
 const value=local[k];
 if(!String(value).trim())return 'MISSING — blank';
 if(/(?:_ENABLED|_CONFIRMED)$/.test(k))return value==='true'?'CONFIGURED AND VERIFIED (flag format only)':value==='false'?'DISABLED':'INVALID';
 return 'CONFIGURED BUT UNVERIFIED — presence only';
};
const rows=new Map();
for(const line of source.split(/\r?\n/)){
 const fields=line.split('|').slice(1,-1).map(s=>s.trim());
 if(fields.length!==7||! /^[A-Z][A-Z0-9_]+$/.test(fields[0]))continue;
 const k=fields[0];if(rows.has(k))throw Error('Duplicate credential row: '+k);
 rows.set(k,{status:status(k),feature:fields[1],vercelScope:fields[3],required:fields[4]});
}
const missing=[...new Set([...Object.keys(template),...Object.keys(local)])].filter(k=>!rows.has(k));
if(missing.length)throw Error('Undocumented environment names: '+missing.join(', '));
const overrides=Object.keys(local).filter(k=>processValue(k)!==undefined&&processValue(k)!==local[k]);
if(process.argv.includes('--update-docs')){
 const out=source.split(/\r?\n/).map(line=>{
   const fields=line.split('|').slice(1,-1).map(s=>s.trim());
   if(fields.length===7&&rows.has(fields[0])){fields[2]=status(fields[0]);return '| '+fields.join(' | ')+' |';}
   return line;
 }).join('\n');
 // A presence refresh must not imply a new validity, service, or Vercel audit.
 const note='**Presence refreshed by env:activation:** local status columns are current presence/flag format only; all validity, service evidence and Vercel status remain the separately dated audit snapshot.';
 const updated=out.includes(note)?out:out.replace('# Aariv — authoritative credential and environment register','# Aariv — authoritative credential and environment register\n\n'+note);
 writeFileSync(path,updated,'utf8');
}
console.log(JSON.stringify({scope:'Local declaration/process presence and flag format only; no authentication or Vercel assignments checked',count:rows.size,templateCount:Object.keys(template).length,localDeclarations:Object.keys(local).length,populated:Object.values(local).filter(v=>v.trim()).length,processOverrides:overrides,variables:Object.fromEntries(rows)},null,2));

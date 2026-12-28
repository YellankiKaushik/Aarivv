import {readFileSync, existsSync, appendFileSync} from 'node:fs';
import {parseEnv} from 'node:util';
import {resolve} from 'node:path';
import {randomBytes} from 'node:crypto';
import {cloudConfig,supabaseKeys} from '../cloud/config.mjs';
import {googleConfigured,googleRefreshConfigured} from '../api/calendar-auth.mjs';
import {rtcConfig} from '../cloud/rtc.mjs';
// Single source of local configuration; operator-only values never reach UI.
export const requiredGroups={
 sarvam:['SARVAM_API_KEY'], notion:['NOTION_API_KEY','NOTION_DATA_SOURCE_ID'],calendar:['GOOGLE_CALENDAR_ID'],calendarOAuth:['GOOGLE_OAUTH_CLIENT_ID','GOOGLE_OAUTH_CLIENT_SECRET','GOOGLE_OAUTH_REFRESH_TOKEN'],ragflow:['RAGFLOW_URL','RAGFLOW_API_KEY','RAGFLOW_DATASET_ID'],actual:['ACTUAL_SERVER_URL','ACTUAL_PASSWORD','ACTUAL_SYNC_ID','ACTUAL_ACCOUNT_ID','ACTUAL_CURRENCY'],voiceAgents:['VOICE_AGENTS_API_KEY','VOICE_AGENTS_ORG_ID','VOICE_AGENTS_WORKSPACE_ID','VOICE_AGENTS_DEPLOYMENT_ID'],managedVoice:['VOICE_AGENTS_API_KEY','VOICE_AGENTS_ORG_ID','VOICE_AGENTS_WORKSPACE_ID','VOICE_AGENTS_APP_ID','VOICE_AGENTS_APP_VERSION'],livekit:['LIVEKIT_URL','LIVEKIT_API_KEY','LIVEKIT_API_SECRET'],cloud:['SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY','SUPABASE_SECRET_KEY','AARIV_SESSION_HMAC'],actualService:['ACTUAL_SERVICE_URL','ACTUAL_SERVICE_TOKEN'],cloudVerification:['AARIV_VERIFY_URL','AARIV_VERIFY_EMAIL','AARIV_VERIFY_PASSWORD'],worker:['AARIV_WORKER_URL','AARIV_WORKER_TOKEN'],rtc:['AARIV_RTC_WORKER_URL','AARIV_RTC_WORKER_TOKEN']
};
const gates={livekit:'LIVEKIT_ENABLED',sarvam:'SARVAM_LIVE_ENABLED',notion:'NOTION_ENABLED',calendar:'CALENDAR_ENABLED',ragflow:'RAGFLOW_ENABLED',actual:'ACTUAL_ENABLED',voiceAgents:'VOICE_AGENTS_ENABLED',managedVoice:'VOICE_AGENTS_SESSION_ENABLED',actualService:'ACTUAL_SERVICE_ENABLED'};
const filled=(e,k)=>typeof e[k]==='string'&&e[k].trim().length>0;
export function diagnose(env){const groups={};const issues=[];for(const [id,keys] of Object.entries(requiredGroups)){const missing=keys.filter(k=>!filled(env,k)&&!(k==='SUPABASE_PUBLISHABLE_KEY'&&filled(env,'SUPABASE_ANON_KEY'))&&!(k==='SUPABASE_SECRET_KEY'&&filled(env,'SUPABASE_SERVICE_ROLE_KEY')));const enabled=gates[id]?env[gates[id]]==='true':null;groups[id]={configured:!missing.length,enabled,missing};if(enabled&&missing.length)issues.push(`${id}: enabled without required configuration`);}if(env.SARVAM_LIVE_ENABLED==='true'&&env.SARVAM_CREDIT_BALANCE_CONFIRMED!=='true')issues.push('sarvam: balance confirmation missing');for(const [key,max] of [['SARVAM_DAILY_CALL_LIMIT',30],['SARVAM_SESSION_CALL_LIMIT',10],['PORT',65535],['ACTUAL_SERVICE_PORT',65535]])if(filled(env,key)&&(!/^\d+$/.test(env[key])||Number(env[key])<1||Number(env[key])>max))issues.push(`${key}: invalid limit`);for(const k of [...Object.values(gates),'SARVAM_CREDIT_BALANCE_CONFIRMED','SARVAM_DUBBING_ENABLED','VOICE_AGENTS_SESSION_BALANCE_CONFIRMED','RAGFLOW_MUTATIONS_ENABLED','SARVAM_REALTIME_ENABLED'])if(filled(env,k)&&!['true','false'].includes(env[k]))issues.push(`${k}: expected true or false`);const urlOk=(key,{protocols=['https:'],originOnly=false,loopback=false}={})=>{if(!filled(env,key))return true;try{const u=new URL(env[key]);return !u.username&&!u.password&&!u.search&&!u.hash&&(protocols.includes(u.protocol)||loopback&&u.protocol==='http:'&&['localhost','127.0.0.1'].includes(u.hostname))&&(!originOnly||env[key]===u.origin);}catch{return false;}};
for(const [key,opts] of [['SUPABASE_URL',{originOnly:true}],['RAGFLOW_URL',{loopback:true}],['ACTUAL_SERVER_URL',{loopback:true}],['ACTUAL_SERVICE_URL',{originOnly:true}],['AARIV_VERIFY_URL',{}],['LIVEKIT_URL',{protocols:['wss:']}],['AARIV_WORKER_URL',{originOnly:true,loopback:true}]])if(!urlOk(key,opts))issues.push(key+': invalid service URL');
for(const k of ['AARIV_SESSION_HMAC','ACTUAL_SERVICE_TOKEN'])if(filled(env,k)&&env[k].length<32)issues.push(k+': minimum 32 characters');
if(groups.cloud.configured)try{supabaseKeys(env);}catch{issues.push('cloud: invalid or swapped API key roles');}
if(filled(env,'AARIV_EXTERNAL_OWNER_ID')&&!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(env.AARIV_EXTERNAL_OWNER_ID))issues.push('AARIV_EXTERNAL_OWNER_ID: expected a UUID');
if(filled(env,'AARIV_ORIGINS'))for(const entry of env.AARIV_ORIGINS.split(',').map(x=>x.trim())){try{const u=new URL(entry);if(u.protocol!=='https:'||u.origin!==entry)throw Error();}catch{issues.push('AARIV_ORIGINS: expected exact HTTPS origin list');break;}}
if(env.RAGFLOW_MUTATIONS_ENABLED==='true'&&env.RAGFLOW_ENABLED!=='true')issues.push('ragflow: management requires enabled dataset');
if(requiredGroups.calendarOAuth.some(k=>filled(env,k))&&!groups.calendarOAuth.configured)issues.push('calendarOAuth: partially configured');
if(!googleConfigured(env)){groups.calendar.configured=false;groups.calendar.missing.push('GOOGLE_CALENDAR_ACCESS_TOKEN or complete valid GOOGLE_OAUTH_* credentials');if(env.CALENDAR_ENABLED==='true')issues.push('calendar: access token or complete refresh credentials required');}
if(!googleRefreshConfigured(env))groups.calendarOAuth.configured=false;
// Credentials alone are not enough for hosted sign-in. Local loopback needs no cloud origin.
try{cloudConfig(env);groups.cloud.hostedConfigReady=true;}catch{groups.cloud.hostedConfigReady=false;}
if(env.ACTUAL_ENABLED==='true'&&env.ACTUAL_CURRENCY!=='INR')issues.push('ACTUAL_CURRENCY: confirm INR');
if(env.SARVAM_REALTIME_ENABLED==='true'&&env.SARVAM_LIVE_ENABLED!=='true')issues.push('realtime: explicit live processing required');
if(env.SARVAM_DUBBING_ENABLED==='true'&&env.SARVAM_LIVE_ENABLED!=='true')issues.push('dubbing: requires separately authorized live processing');
if(groups.rtc.configured&&!rtcConfig(env))issues.push('rtc: exact HTTPS public origin and independent signing token required');
for(const group of ['worker','cloudVerification','livekit','rtc'])if(requiredGroups[group].some(k=>filled(env,k))&&!groups[group].configured)issues.push(group+': partially configured');
if(['SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY','SUPABASE_SECRET_KEY','SUPABASE_ANON_KEY','SUPABASE_SERVICE_ROLE_KEY'].some(k=>filled(env,k))&&!groups.cloud.configured)issues.push('cloud: partially configured');
if(env.VOICE_AGENTS_SESSION_ENABLED==='true'&&(env.VOICE_AGENTS_ENABLED!=='true'||env.VOICE_AGENTS_SESSION_BALANCE_CONFIRMED!=='true'||!/^[1-9][0-9]{0,8}$/.test(env.VOICE_AGENTS_APP_VERSION||'')))issues.push('managedVoice: separate balance, enable gate and pinned positive app version required');return {groups,issues};}
export function addSessionSecret(original,generate=()=>randomBytes(48).toString('base64url')){
 const existing=parseEnv(original).AARIV_SESSION_HMAC;if(existing){if(existing.length<32)throw Error('Existing session secret is short; rotate it deliberately.');return {changed:false,text:original};}
 const pattern=/^([ \t]*(?:export[ \t]+)?AARIV_SESSION_HMAC[ \t]*=).*$/gm;const matches=[...original.matchAll(pattern)];if(matches.length>1)throw Error('Duplicate session-secret assignments; resolve privately.');
 const secret=generate();if(typeof secret!=='string'||!/^[a-zA-Z0-9_-]{32,128}$/.test(secret))throw Error('Invalid generated secret.');
 return {changed:true,text:matches.length?original.replace(pattern,(_,prefix)=>prefix+secret):original+'\nAARIV_SESSION_HMAC='+secret+'\n'};
}
export function appendMissing(original,template){const have=parseEnv(original),defaults=parseEnv(template);const out=Object.entries(defaults).filter(([k])=>!Object.hasOwn(have,k));return {keys:out.map(([k])=>k),suffix:out.length?`\n\n# Added optional configuration from consolidated template. Existing values preserved.\n${out.map(([k,v])=>`${k}=${v}`).join('\n')}\n`:''};}
if(process.argv[1]&&resolve(process.argv[1])===resolve(import.meta.filename)){
 const template=readFileSync('.env.example','utf8');const original=existsSync('.env')?readFileSync('.env','utf8'):'';
 if(process.argv.includes('--generate-session-secret')){const result=addSessionSecret(original);if(result.changed){const {writeFileSync}=await import('node:fs');writeFileSync('.env',result.text,{encoding:'utf8',mode:0o600});}console.log(JSON.stringify({sessionSecret:result.changed?'generated privately in .env':'existing retained',secretPrinted:false}));}
 else if(process.argv.includes('--add-missing')){const change=appendMissing(original,template);if(change.suffix)appendFileSync('.env',change.suffix,{encoding:'utf8',mode:0o600});console.log(JSON.stringify({addedKeys:change.keys,existingAssignmentsPreserved:true}));}
 else {const report=diagnose(parseEnv(original));console.log(JSON.stringify({file:existsSync('.env')?'present':'missing',mode:'redacted; no remote calls',...report},null,2));if(report.issues.length)process.exitCode=1;}
}

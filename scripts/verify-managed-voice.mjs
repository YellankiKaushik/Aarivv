import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import {existsSync} from 'node:fs';
const args=process.argv.slice(2);
if(!args.includes('--confirm-paid')||!args.includes('--confirm-no-tools')||process.env.VOICE_AGENTS_SESSION_ENABLED!=='true'||process.env.VOICE_AGENTS_SESSION_BALANCE_CONFIRMED!=='true'){console.error('Refused: separately authorize a managed session, confirm balance, and inspect exact committed sandbox agent for NO tools/hooks/telephony.');process.exit(2);}
const python=resolve('.aariv-data/venvs/managed-voice/Scripts/python.exe');
if(!existsSync(python)){console.error('Install managed-voice optional environment first.');process.exit(2);}
const env={};for(const key of ['PATH','Path','SystemRoot','SYSTEMROOT','TEMP','TMP','HOME','USERPROFILE','APPDATA','LOCALAPPDATA','VOICE_AGENTS_ENABLED','VOICE_AGENTS_SESSION_ENABLED','VOICE_AGENTS_SESSION_BALANCE_CONFIRMED','VOICE_AGENTS_API_KEY','VOICE_AGENTS_ORG_ID','VOICE_AGENTS_WORKSPACE_ID','VOICE_AGENTS_APP_ID','VOICE_AGENTS_APP_VERSION'])if(process.env[key]!==undefined)env[key]=process.env[key];
const result=spawnSync(python,['integrations/managed_voice.py',...args],{env,stdio:['ignore','ignore','ignore'],timeout:30000,windowsHide:true});
if(result.status!==0){console.error('Managed session refused or failed; no retry. Check private reservation and provider workspace history.');process.exit(1);}
console.log('Managed session returned an artifact in .aariv-data/transport. Privately review and import user transcript; no automatic task or paid follow-up.');

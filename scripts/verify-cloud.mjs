import {documentFixture} from './document-fixture.mjs';
// One authenticated, explicitly authorized operation per invocation; not CI.
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';import {randomUUID} from 'node:crypto';import {checkWav,checkPng,checkPdf} from '../api/sarvam.mjs';import {isoDay,validateState} from '../src/domain.mjs';
const [profile,...args]=process.argv.slice(2);const profiles=['preflight','translation-pdf','translation-poll','translation-export','transliterate','identify','embedding','smoke','catalog','saaras','bulbul','mayura','translate','document','document-poll','prism','dictate','coach','assess','voice-agent-status','dubbing','dubbing-poll'];
if(!profiles.includes(profile)||(profile!=='preflight'&&!args.includes('--confirm-paid'))||!process.env.AARIV_VERIFY_EMAIL||!process.env.AARIV_VERIFY_PASSWORD||!process.env.AARIV_VERIFY_URL){console.error('Refused: configure private preview verification credentials, select preflight or an authorized profile with --confirm-paid.');process.exit(2);}
const base=new URL(process.env.AARIV_VERIFY_URL);if(base.protocol!=='https:'||base.origin!==process.env.AARIV_VERIFY_URL){console.error('Use exact HTTPS deployment origin.');process.exit(2);}
const lang=args.find(a=>a.startsWith('--lang='))?.slice(7)||'en-IN',file=args.find(a=>a.startsWith('--file='))?.slice(7),job=args.find(a=>a.startsWith('--job='))?.slice(6);if(!['en-IN','hi-IN','te-IN'].includes(lang))process.exit(2);
const headers={'Origin':base.origin,'Content-Type':'application/json',...(process.env.AARIV_VERCEL_BYPASS?{'x-vercel-protection-bypass':process.env.AARIV_VERCEL_BYPASS}:{})};let cookie='',csrf='',requestId=randomUUID();
async function request(path,body,method=body===undefined?'GET':'POST'){const r=await fetch(base.origin+path,{method,headers:{...headers,...(cookie?{Cookie:cookie,'X-Aariv-CSRF':csrf}:{})},body:body===undefined?undefined:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(65000)});const j=await r.json();if(!r.ok||!j.ok){const e=Error(j.error?.code||`HTTP ${r.status}`);e.code=j.error?.code||'http_error';throw e;}return {j,r};}
async function media(kind,validate){if(!file||(await stat(file)).size>(kind==='wav'?2_000_000:1_000_000))throw Error('Select a bounded authorized fixture');const bytes=await readFile(file);if(validate)validate(bytes);else if(kind==='wav')checkWav(bytes);else if(kind==='pdf')checkPdf(bytes);else checkPng(bytes);return bytes.toString('base64');}
let evidence={profile,requestId,at:new Date().toISOString(),success:false};
try{await request('/api/health');const login=await request('/api/auth/login',{email:process.env.AARIV_VERIFY_EMAIL,password:process.env.AARIV_VERIFY_PASSWORD});cookie=login.r.headers.getSetCookie().find(c=>c.startsWith('__Host-aariv='))?.split(';')[0];if(!cookie)throw Error('No authenticated session');const s=(await request('/api/session')).j;csrf=s.csrf;evidence.before={global:s.provider.dailyCalls,user:s.provider.userDailyCalls,mode:s.provider.mode};let path,body;
 if(profile==='preflight'){
   const w=(await request('/api/workspace')).j;validateState(w.state);if(!Number.isInteger(w.version)||w.version<0||s.mode!=='cloud'||!csrf)throw Error('Invalid authenticated workspace contract');
   const after=(await request('/api/session')).j;if(after.provider.dailyCalls!==s.provider.dailyCalls||after.provider.userDailyCalls!==s.provider.userDailyCalls)throw Error('Usage changed during preflight; check concurrent activity');
   evidence={...evidence,success:true,scope:'health, authenticated session, saved workspace schema, unchanged quota; no provider operation',after:{global:after.provider.dailyCalls,user:after.provider.userDailyCalls}};
 }else{
 switch(profile){
 case 'smoke':path='/api/plan/extract';body={raw:'Read for 10 minutes.',day:isoDay(),lang};break;
 case 'catalog':path='/api/models/catalog';body={};break;
 case 'saaras':case 'dictate':path=profile==='saaras'?'/api/capture/transcribe':'/api/capture/dictate';body={audio:await media('wav'),lang};break;
 case 'bulbul':path='/api/speech/synthesize';body={raw:'Take one small step today.',lang};break;
 case 'mayura':case 'translate':path='/api/translate';body={raw:'Read chapter two for ten minutes.',from:'en-IN',to:lang==='en-IN'?'te-IN':lang,model:profile==='mayura'?'mayura:v1':'sarvam-translate:v1'};break;
 case 'document':{const fixture=documentFixture(file);path='/api/documents/start';body={format:fixture.format,image:await media(fixture.format,fixture.validate),lang};break;}
 case 'translation-pdf':path='/api/documents/translate-start';body={format:'pdf',file:await media('pdf'),from:'en-IN',to:lang==='en-IN'?'te-IN':lang};break;
 case 'translation-poll':path='/api/documents/translate-poll';body={id:job};break;
 case 'translation-export':path='/api/documents/translate-export';body={id:job};break;
 case 'document-poll':path='/api/documents/poll';body={id:job};break;
 case 'transliterate':path='/api/text/transliterate';body={raw:'namaste 2',from:'en-IN',to:'hi-IN'};break;
 case 'identify':path='/api/text/identify';body={raw:'Read chapter two.'};break;
 case 'embedding':path='/api/knowledge/rank';body={question:'How do I reset my password?',sources:[{quote:'Open account settings to change your password.'},{quote:'Read the chapter before class.'}]};break;
 case 'prism':path='/api/plan/classify';body={raw:'Read chapter two before class tomorrow.'};break;
 case 'coach':path='/api/focus/coach';body={task:'Read chapter two',question:'How should I begin?',lang};break;
 case 'assess':path='/api/learning/assess';body={reference:'Plants use sunlight to make food.',response:'Sunlight helps plants produce food.',lang};break;
 case 'voice-agent-status':path='/api/integrations/voice-agent-status';body={};break;
 case 'dubbing':if(!args.includes('--confirm-rights'))throw Error('Dubbing needs --confirm-rights');path='/api/learning/dub-start';body={audio:await media('wav'),from:'en-IN',to:lang==='en-IN'?'te-IN':lang,rightsConfirmed:true};break;
 case 'dubbing-poll':path='/api/learning/dub-poll';body={id:job};break;
 }
 if(!path||(['document-poll','dubbing-poll','translation-poll','translation-export'].includes(profile)&&!job))throw Error('Select a known scoped job');const result=(await request(path,{...body,consent:true,requestId})).j;evidence={...evidence,success:true,model:result.data?.model??null,status:result.data?.status??'response',fields:Object.keys(result.data||{}),jobId:result.data?.id??null,trace:(result.provider?.trace??[]).filter(t=>!(s.provider?.trace??[]).some(old=>old.id===t.id)),after:{global:result.provider?.dailyCalls,user:result.provider?.userDailyCalls}};await mkdir('.aariv-data/verification',{recursive:true});const stem=`.aariv-data/verification/cloud-${requestId}`;await writeFile(stem+'.response.json',JSON.stringify({...result.data,audio:undefined,pdf:undefined},null,2),{flag:'wx'});if(result.data?.audio)await writeFile(stem+'.wav',Buffer.from(result.data.audio,'base64'),{flag:'wx'});if(result.data?.pdf){await writeFile(stem+'.pdf',Buffer.from(result.data.pdf,'base64'),{flag:'wx'});evidence.pdfArtifact=stem+'.pdf';}evidence.artifact=stem+'.response.json';}
}catch(e){evidence.error=e.code||'verification_failed';process.exitCode=1;}
finally{if(cookie&&csrf)try{await request('/api/auth/logout',{},'POST');}catch{}await mkdir('.aariv-data/verification',{recursive:true});await writeFile(`.aariv-data/verification/cloud-${requestId}.evidence.json`,JSON.stringify(evidence,null,2),{flag:'wx'});console.log(JSON.stringify(evidence,null,2));}

// Explicitly operator-run, non-billable verification on two dedicated EMPTY
// synthetic preview accounts. No service key or arbitrary SQL in this client.
import {randomUUID} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import {makeTask,validateState,isoDay} from '../src/domain.mjs';
import {sharingPreview} from '../src/intelligence.mjs';
import assert from 'node:assert/strict';
const env=process.env,run=randomUUID(),evidence={run,at:new Date().toISOString(),scope:'synthetic preview auth, persistence, CAS, isolation and share revocation; no paid provider operations',checks:[],passed:false};
let base;
try{base=new URL(env.AARIV_VERIFY_URL);assert.equal(base.protocol,'https:');assert.equal(base.origin,env.AARIV_VERIFY_URL);assert.ok(process.argv.includes('--confirm-synthetic'));assert.ok(env.AARIV_VERIFY_EMAIL&&env.AARIV_VERIFY_PASSWORD&&env.AARIV_VERIFY_SECOND_EMAIL&&env.AARIV_VERIFY_SECOND_PASSWORD);assert.notEqual(env.AARIV_VERIFY_EMAIL.toLowerCase(),env.AARIV_VERIFY_SECOND_EMAIL.toLowerCase());}catch{console.error('Refused: exact protected HTTPS preview, two separate synthetic test logins and --confirm-synthetic required. Use scripts/Verify-CloudIsolation.ps1.');process.exit(2);}
const headers={'Origin':base.origin,'Content-Type':'application/json',...(env.AARIV_VERCEL_BYPASS?{'x-vercel-protection-bypass':env.AARIV_VERCEL_BYPASS}:{})};
function client(){let cookie='',csrf='';return {
 async request(path,body,expected=200){const r=await fetch(base.origin+path,{method:body===undefined?'GET':'POST',headers:{...headers,...(cookie?{Cookie:cookie,'X-Aariv-CSRF':csrf}:{})},body:body===undefined?undefined:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(20000)});if(r.status!==expected)throw Error('Unexpected status '+r.status+' for '+path);const j=await r.json();if(expected===200)assert.equal(j.ok,true);if(path==='/api/auth/login')cookie=r.headers.getSetCookie().find(v=>v.startsWith('__Host-aariv='))?.split(';')[0]||'';if(path==='/api/session'&&expected===200)csrf=j.csrf;return j;},
 get authenticated(){return !!cookie&&!!csrf;}
};}
const a=client(),b=client();let initialA,initialB,versionA,versionB,shareId,receiptA,receiptB,shared=false;const check=x=>evidence.checks.push(x);
try{
 await a.request('/api/health');await a.request('/api/workspace',undefined,401);
 await a.request('/api/auth/login',{email:env.AARIV_VERIFY_EMAIL,password:env.AARIV_VERIFY_PASSWORD});await b.request('/api/auth/login',{email:env.AARIV_VERIFY_SECOND_EMAIL,password:env.AARIV_VERIFY_SECOND_PASSWORD});
 const sa=await a.request('/api/session'),sb=await b.request('/api/session');assert.ok(a.authenticated&&b.authenticated);assert.notEqual(sa.shareAccountId,sb.shareAccountId);check('Two isolated authenticated sessions');
 const deny=await a.request('/api/plan/extract',{requestId:randomUUID(),consent:true,raw:'Synthetic unpaid admission check',lang:'en-IN',day:isoDay()},503);assert.equal(deny.error?.code,'live_disabled');check('Unpaid synthetic account denied before any provider request');
 const wa=await a.request('/api/workspace'),wb=await b.request('/api/workspace');initialA=validateState(wa.state);initialB=validateState(wb.state);
 // Only brand-new accounts with no previously saved workspace or shares.
 assert.equal(wa.version,0);assert.equal(wb.version,0);assert.equal(initialA.tasks.length,0);assert.equal(initialB.tasks.length,0);assert.equal((await a.request('/api/family/share',{action:'list'})).data.shares.length,0);assert.equal((await b.request('/api/family/share',{action:'list'})).data.shares.length,0);
 const taskA=makeTask('Aariv synthetic A '+run,{duration:10}),taskB=makeTask('Aariv synthetic B '+run,{duration:10});receiptA={...initialA,tasks:[taskA]};receiptB={...initialB,tasks:[taskB]};
 versionA=(await a.request('/api/workspace',{version:0,state:receiptA})).version;versionB=(await b.request('/api/workspace',{version:0,state:receiptB})).version;
 const readA=await a.request('/api/workspace'),readB=await b.request('/api/workspace');assert.deepEqual(readA.state.tasks,[taskA]);assert.deepEqual(readB.state.tasks,[taskB]);assert.equal(readA.version,versionA);assert.equal(readB.version,versionB);await a.request('/api/workspace',{version:0,state:receiptA},409);check('Durable user-specific workspace read/write and stale CAS denied');
 shareId=randomUUID();const review=sharingPreview(receiptA.tasks,[],[taskA.id],{includeTimes:false});await a.request('/api/family/share',{action:'create',approved:true,id:shareId,recipient:sb.shareAccountId,taskIds:[taskA.id],includeTimes:false,review});shared=true;
 const received=await b.request('/api/family/share',{action:'read',approved:true,id:shareId});assert.deepEqual(received.data.payload,review);await a.request('/api/family/share',{action:'read',approved:true,id:shareId},404);check('Only designated recipient can read approved share');
 await a.request('/api/family/share',{action:'revoke',approved:true,id:shareId});shared=false;await b.request('/api/family/share',{action:'read',approved:true,id:shareId},404);assert.equal((await b.request('/api/family/share',{action:'list'})).data.shares.length,0);check('Revocation removes recipient access');
 const endA=await a.request('/api/session'),endB=await b.request('/api/session');assert.equal(endA.provider.dailyCalls,sa.provider.dailyCalls);assert.equal(endA.provider.userDailyCalls,sa.provider.userDailyCalls);assert.equal(endB.provider.userDailyCalls,sb.provider.userDailyCalls);check('No provider quota change');evidence.passed=true;
}catch(e){evidence.error='Verification failed; check the named stage and retry only with fresh synthetic accounts.';evidence.stage=evidence.checks.length;process.exitCode=1;}
finally{
 let clean=true;if(shared)try{await a.request('/api/family/share',{action:'revoke',approved:true,id:shareId});}catch{clean=false;}
 // Restore only our exact saved version and content; never replace concurrent data.
 for(const [c,v,initial,expected] of [[a,versionA,initialA,receiptA],[b,versionB,initialB,receiptB]])if(v!==undefined)try{const w=await c.request('/api/workspace');assert.equal(w.version,v);assert.deepEqual(w.state,expected);await c.request('/api/workspace',{version:v,state:initial});}catch{clean=false;}
 for(const c of [a,b])if(c.authenticated)try{await c.request('/api/auth/logout',{});}catch{clean=false;}
 evidence.cleanup=clean?'Restored synthetic data and logged out (workspace versions advance)':'Cleanup could not be confirmed; inspect synthetic accounts manually; do not blindly reset';if(!clean){evidence.passed=false;process.exitCode=1;}
 await mkdir('.aariv-data/verification',{recursive:true});await writeFile('.aariv-data/verification/isolation-'+run+'.json',JSON.stringify(evidence,null,2),{flag:'wx'});console.log(JSON.stringify(evidence,null,2));
}

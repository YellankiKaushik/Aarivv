// Narrow follow-up: no synthetic user repetition, no paid calls or provider writes.
import {verifyNotion,verifyLiveKit,verifySarvamCatalog} from './verify-services.mjs';
import {activatePrivateEnv} from './activate-private-env.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
const checks={},safe=async(name,fn)=>{try{checks[name]=await fn();}catch(e){checks[name]={status:'BLOCKED',detail:['ENOTFOUND','EAI_AGAIN','ECONNREFUSED','ETIMEDOUT'].includes(e?.cause?.code)?e.cause.code:'Network/configuration verification unavailable'};}};
await Promise.all([safe('notion',()=>verifyNotion(process.env,fetch,{alignTitle:async title=>activatePrivateEnv('NOTION_TITLE_PROPERTY',title)})),safe('livekit',()=>verifyLiveKit(process.env)),safe('sarvam_catalog',()=>verifySarvamCatalog(process.env))]);
if(checks.notion.status==='PASS'){try{activatePrivateEnv('NOTION_ENABLED','true');checks.notion.localEnabled=true;}catch{checks.notion.localEnabled=false;checks.notion.status='FAIL';}}
const report={at:new Date().toISOString(),checks,paidRequests:0,syntheticUsersCreated:0};await mkdir('.aariv-data/verification',{recursive:true});await writeFile('.aariv-data/verification/recheck-services-'+randomUUID()+'.json',JSON.stringify(report,null,2),{flag:'wx'});console.log(JSON.stringify(report,null,2));if(Object.values(checks).some(x=>x.status!=='PASS'))process.exitCode=1;

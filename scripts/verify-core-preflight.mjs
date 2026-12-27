import {readdirSync,readFileSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {Sarvam} from '../api/sarvam.mjs';
import {validateTasks} from '../src/domain.mjs';

const checks=['singleTask','duration10','deadlineUnknown','noDependencies','quotedDuration','titleMatches'];
export function checkVerifiedSmoke(e,r){
  const t=e?.trace?.[0],u=t?.usage,d=t?.extraction,task=r?.tasks?.[0];
  try{
    validateTasks(r.tasks);
    return e.profile==='smoke'&&e.status==='schema-valid'&&e.model==='sarvam-105b'&&e.taskCount===1&&e.trace.length===1&&t.model==='sarvam-105b'&&t.reportedModel==='sarvam-105b'&&t.operation==='/v2/chat/completions'&&t.status==='success'&&t.httpStatus===200&&typeof t.providerId==='string'&&t.providerId.length>0&&Number.isSafeInteger(u.prompt_tokens)&&Number.isSafeInteger(u.completion_tokens)&&u.total_tokens===u.prompt_tokens+u.completion_tokens&&Number.isFinite(t.elapsedMs)&&t.elapsedMs>=0&&d.stage==='validated'&&d.reason==='ok'&&d.finishReason==='stop'&&checks.every(k=>e.smokeExpectation?.[k]===true)&&r.mode==='sarvam'&&r.model==='sarvam-105b'&&r.tasks.length===1&&task.duration===10&&task.due===null&&task.dependsOn.length===0&&'Read for 10 minutes.'.includes(task.source)&&task.source.includes('10 minutes')&&/read/i.test(task.title);
  }catch{return false;}
}
export function preservedSmoke(dir='.aariv-data/verification'){
  if(!existsSync(dir))return null;
  const candidates=[];
  for(const name of readdirSync(dir).filter(x=>/^operator-[a-f0-9-]{36}\.evidence\.json$/.test(x))){
    try{const bytes=readFileSync(join(dir,name)),e=JSON.parse(bytes),response=readFileSync(join(dir,name.replace('.evidence.json','.response.json'))),r=JSON.parse(response);
      if(checkVerifiedSmoke(e,r)){const t=e.trace[0];candidates.push({file:name,at:e.at,sha256:createHash('sha256').update(bytes).digest('hex'),model:e.model,usage:t.usage,elapsedMs:t.elapsedMs});}
    }catch{} // An incomplete or malformed receipt never counts.
  }
  return candidates.sort((a,b)=>b.at.localeCompare(a.at))[0]??null;
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(import.meta.filename)){
  const smoke=preservedSmoke(),p=new Sarvam(),s=p.status();const result={smoke,localRequestLedger:{used:s.dailyCalls,limit:s.dailyLimit,remaining:s.dailyCalls===null?null:s.dailyLimit-s.dailyCalls,sessionLimit:p.limit('SARVAM_SESSION_CALL_LIMIT',4,10)},controlledLive:s.mode==='controlled-live',ownerIdentityConfigured:Boolean(process.env.AARIV_EXTERNAL_OWNER_ID),livekitDisabled:process.env.LIVEKIT_ENABLED!=='true'};
  console.log(JSON.stringify(result,null,2));if(!smoke||!result.livekitDisabled)process.exitCode=1;
}

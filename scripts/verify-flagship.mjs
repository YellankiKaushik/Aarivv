// Operator-only, genuine provider verification. Never invoked by build/start/CI.
import {Sarvam,checkWav} from '../api/sarvam.mjs';
import * as D from '../src/domain.mjs';
import {lookup} from 'node:dns/promises';
import {mkdir,readFile,stat,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createInterface} from 'node:readline/promises';
import {randomUUID} from 'node:crypto';
import {askAvailability,digest,remainingAllowance,loadResume,extractionCheckpoint,validTranscriptionReceipt,validGuidanceReceipt} from './flagship-checkpoint.mjs';

const args=process.argv.slice(2),file=args.find(x=>x.startsWith('--file='))?.slice(7),resumeId=args.find(x=>x.startsWith('--resume='))?.slice(9),requestedLang=args.find(x=>x.startsWith('--lang='))?.slice(7);
const client=new Sarvam(),run='flagship-'+randomUUID(),dir=resolve('.aariv-data','verification');
if(!args.includes('--confirm-paid')||!args.includes('--reconciled')||!process.stdin.isTTY||Boolean(file)===Boolean(resumeId)||requestedLang&&!D.LANGS.includes(requestedLang)){
  console.error('Refused: use an interactive normal Windows terminal, exactly one --file=PATH or --resume=flagship-RUN-ID, optional --lang=en-IN|hi-IN|te-IN, --confirm-paid and --reconciled only after checking balance and prior reservations. Paid calls require both private live flags.');process.exit(2);
}
const rl=createInterface({input:process.stdin,output:process.stdout});
const question=p=>rl.question(p);
const confirm=async label=>{if((await question(label+' Type YES to continue: ')).trim()!=='YES')throw Error('Operator stopped the verification.');};
const save=async(name,value)=>writeFile(resolve(dir,run+'.'+name),value,{flag:'wx',mode:0o600});
const saveJson=(name,value)=>save(name,JSON.stringify(value,null,2));
const evidence={profile:'flagship',run,started:new Date().toISOString(),status:'incomplete',steps:[],trace:[]};
let session=run,lang=requestedLang||'en-IN',remaining=3;
try{
  const prior=resumeId?await loadResume(dir,resumeId):null;
  if(prior){session=prior.root;lang=prior.language;remaining=prior.required;if(requestedLang&&requestedLang!==lang)throw Error('Resume must preserve the previous verified language.');evidence.resumedFrom=prior.id;evidence.priorReceipts={transcription:prior.receipt.id,extraction:prior.extraction?.receipt.id??prior.priorExtraction?.id??null,guidance:prior.guidance?.receipt.id??null};}
  evidence.language=lang;evidence.quotaSession=session;
  if(remaining&&!client.config())throw Error('Live calls are disabled; no request was dispatched.');
  let bytes=null;
  if(!prior){if(!file.toLowerCase().endsWith('.wav')||(await stat(file)).size>2_000_000)throw Error('Supply a short, consented mono 16 kHz PCM WAV.');bytes=await readFile(file);checkWav(bytes);}
  console.log('Request allowance (not credits):',JSON.stringify(remainingAllowance(client,session,remaining)));
  if(prior)console.log(prior.extraction?'Recovered the exact previously validated task proposal. No repeated Saaras or extraction.':'Recovered genuine Saaras transcript. The prior extraction receipt confirms inference but task values were not saved; one new approved extraction is needed.');
  // Invalid HH:MM entries are corrected before any provider request or reservation.
  let selected=await askAvailability(question);
  const fresh=async()=>{if(D.isoDay()!==selected.day||selected.window.end<=Math.ceil(Date.now()/60000)*60000){console.log('The availability window expired. Set a new one before continuing.');selected=await askAvailability(question);}return selected;};
  const paid=async label=>{await confirm(label);await fresh();remainingAllowance(client,session,remaining);};
  if(remaining)await lookup('api.sarvam.ai'); // non-billable; no request if DNS fails
  await mkdir(dir,{recursive:true});
  if(prior){await saveJson('transcript.json',prior.transcript);await saveJson('transcription-receipt.json',{language:lang,quotaSession:session,receipt:prior.receipt,sha256:digest(JSON.stringify(prior.transcript))});evidence.steps.push({step:'transcription',model:prior.transcript.model,status:'reused-genuine',receipt:prior.receipt.id});}
  let r=prior?.transcript;
  if(!r){
    await paid('Authorize ONE Saaras transcription of this selected recording?');
    r=await client.transcribe(session,{audio:bytes.toString('base64'),lang});remaining--;
    const receipt=client.status().trace.at(-1);if(!validTranscriptionReceipt(receipt))throw Error('Successful transcription receipt unavailable. No automatic retry.');
    await saveJson('transcript.json',r);await saveJson('transcription-receipt.json',{language:lang,quotaSession:session,receipt,sha256:digest(JSON.stringify(r))});
    evidence.steps.push({step:'transcription',model:r.model,status:'schema-valid'});
  }
  let extraction=prior?.extraction;
  if(extraction){await saveJson('extraction.json',extraction);evidence.steps.push({step:'task-extraction',model:extraction.plan.model,status:'reused-genuine',tasks:extraction.plan.tasks.length,receipt:extraction.receipt.id});}
  else{
    console.log('Review transcript locally:',r.transcript);
    const edited=(await question('Enter corrected transcript, or press Enter to retain it: ')).trim()||r.transcript;
    if(!edited.trim()||edited.length>12000)throw Error('Transcript must be 1-12000 characters.');
    await paid(prior?'Authorize ONE replacement 105B extraction of this reviewed, retained transcript (no Saaras repeat)?':'Authorize ONE 105B task extraction of that reviewed transcript?');
    const reviewed={raw:edited,language:lang,day:D.isoDay()};await saveJson('reviewed-transcript.json',reviewed);
    const plan=await client.extract(session,{raw:edited,lang,day:reviewed.day});remaining--;
    // Persist immediately, before planning or any further operator input.
    extraction=extractionCheckpoint(reviewed,plan,client.status().trace.at(-1));await saveJson('extraction.json',extraction);
    evidence.steps.push({step:'task-extraction',model:plan.model,status:'schema-valid',tasks:plan.tasks.length});
  }
  const plan=extraction.plan;await fresh();
  if(extraction.reviewed.day!==selected.day)console.log('Previously extracted deadlines are retained exactly; review the new day carefully.');
  let state,candidate,next;
  for(let i=0;i<5;i++){
    await fresh();const now=Date.now();const start=Math.max(selected.window.start,Math.ceil(now/60000)*60000);
    state=D.newState();state.settings={...state.settings,lang,day:selected.day,start:new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(start),end:selected.end};
    candidate=D.propose(state,plan.tasks,{start,end:selected.window.end},'Operator live verification');
    const scheduled=new Set(candidate.slots.map(x=>x.id));next=D.actionFrontier(candidate.tasks).find(x=>scheduled.has(x.task.id))?.task;
    console.log('Review validated tasks, clarifications, timeline and unscheduled work:',JSON.stringify({tasks:plan.tasks,clarifications:plan.clarifications,slots:candidate.slots,unscheduled:candidate.unscheduled},null,2));
    if(next&&(!prior?.guidance||next.id===prior.guidance.taskId))break;
    if(i===4)throw Error('No compatible executable next action. Exact extraction is retained for a no-repeat resume after reviewing availability or task durations.');
    console.log('No compatible scheduled next action; choose a different availability window or stop and review task durations.');selected=await askAvailability(question);
  }
  await saveJson('proposal.json',candidate);
  await confirm('Approve this exact plan in the isolated verification workspace (not your actual task data)?');
  let accepted=D.approve(state,candidate);
  evidence.steps.push({step:'approval',status:'local-verified',revision:accepted.revision,scheduled:accepted.slots.length,unscheduled:accepted.unscheduled.length});
  if(prior?.guidance){await save('guidance.wav',prior.audio);await saveJson('guidance.json',prior.guidance);evidence.steps.push({step:'guidance',model:'bulbul:v3',status:'reused-genuine',receipt:prior.guidance.receipt.id});}
  else{
    await confirm('Authorize ONE Bulbul response for the next action shown above?');
    if(selected.day!==D.isoDay()||selected.window.end<=Math.ceil(Date.now()/60000)*60000)throw Error('Approved window expired. Resume the saved extraction with updated availability before any guidance request.');
    remainingAllowance(client,session,remaining);
    const speech=await client.speak(session,{raw:next.title,lang});remaining--;
    const receipt=client.status().trace.at(-1),audio=Buffer.from(speech.audio,'base64');
    if(!validGuidanceReceipt(receipt)||audio.toString('ascii',8,12)!=='WAVE')throw Error('Valid guidance audio/receipt unavailable; no automatic retry.');
    await save('guidance.wav',audio);await saveJson('guidance.json',{language:lang,taskId:next.id,title:next.title,receipt,sha256:digest(audio)});
    evidence.steps.push({step:'guidance',model:speech.model,status:'schema-valid'});
  }
  console.log('Listen locally to the saved guidance:',resolve(dir,run+'.guidance.wav'));
  await confirm('After listening, confirm the guidance is intelligible and appropriate?');
  evidence.steps.push({step:'audio-review',status:'operator-confirmed'});
  await confirm('Start focus on the approved next action in the isolated verification workspace?');
  accepted=D.startFocus(accepted,next.id);
  await confirm('After actually finishing or deliberately ending the short test action, mark it complete and review the remaining schedule?');
  accepted=D.complete(accepted,next.id);
  const remainingPlan=D.completionCandidate(accepted,Date.now());if(!remainingPlan.candidate)throw Error(remainingPlan.reason||'Remaining schedule requires review.');const revision=remainingPlan.candidate;
  console.log('Proposed remaining plan:',JSON.stringify({slots:revision.slots,unscheduled:revision.unscheduled},null,2));
  await confirm('Approve the exact revised schedule?');
  const revised=D.approve(accepted,revision);D.validateState(revised);await saveJson('completed-state.json',revised);
  evidence.steps.push({step:'completion-replan',status:'local-verified',revision:revised.revision,completed:D.progressOf(revised.tasks).done});
  evidence.status='operator-verified-cli-workflow'; // not browser/mobile/cloud acceptance
}catch(e){evidence.error=e.code||'verification_stopped';evidence.message=e.message;process.exitCode=1;}
finally{rl.close();evidence.trace=client.status().trace;await mkdir(dir,{recursive:true});await saveJson('evidence.json',evidence);console.log(JSON.stringify(evidence,null,2));console.log('Private evidence:',resolve(dir,run+'.evidence.json'));}

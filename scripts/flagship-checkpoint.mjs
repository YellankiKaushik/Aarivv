// Private operator verification checkpoints; never imported by server/start/build.
import {createHash} from 'node:crypto';
import {readFile,stat} from 'node:fs/promises';
import {join} from 'node:path';
import * as D from '../src/domain.mjs';

const runPattern=/^flagship-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const clockPattern=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
const insist=(ok,message)=>{if(!ok)throw Error(message);};
export const digest=value=>createHash('sha256').update(value).digest('hex');
export const validRun=id=>typeof id==='string'&&runPattern.test(id);
const hhmm=ms=>new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(ms);
const sourceOK=x=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=12000;
export function availability(day,start,end,now){
  insist(clockPattern.test(start)&&clockPattern.test(end),'Enter a time in 24-hour HH:MM format (for example 18:30).');
  const window=D.windowOf(day,start,end),earliest=Math.ceil(now/60000)*60000;
  insist(window.end>earliest,'Choose an availability end after the current time.');
  const actualStart=Math.max(window.start,earliest);
  insist(actualStart<window.end,'Choose an open availability window.');
  return {day,start:hhmm(actualStart),end,window:{start:actualStart,end:window.end}};
}
export async function askAvailability(question,{clock=Date.now,notice=console.log,maxAttempts=5}={}){
  for(let n=0;n<maxAttempts;n++){
    const now=clock(),day=D.isoDay(now),rounded=Math.ceil(now/60000)*60000;
    insist(D.isoDay(rounded)===day&&hhmm(rounded)<'23:59','No same-day availability remains. Resume tomorrow; no provider call is required now.');
    const startDefault=hhmm(rounded);
    const start=(await question(`Availability start in IST HH:MM (Enter = ${startDefault}): `)).trim()||startDefault;
    if(!clockPattern.test(start)){notice('Invalid start. Enter HH:MM, not YES, or press Enter for the default.');continue;}
    const end=(await question('Availability end in IST HH:MM (Enter = 23:59): ')).trim()||'23:59';
    if(!clockPattern.test(end)){notice('Invalid end. Enter HH:MM, not YES, or press Enter for the default.');continue;}
    try{insist(D.isoDay(clock())===day,'The day changed; choose a new window.');return availability(day,start,end,clock());}catch(e){notice(e.message);}
  }
  throw Error('No valid availability window after five attempts. Resume with valid times; no new provider request was dispatched by this prompt.');
}
export function remainingAllowance(client,session,required){
  insist(validRun(session)&&Number.isInteger(required)&&required>=0&&required<=3,'Invalid verification quota session.');
  const u=client.usage(),status=client.status();
  const sessionUsed=u.sessions[digest(session)]||0,sessionLimit=client.limit('SARVAM_SESSION_CALL_LIMIT',4,10);
  const result={dailyUsed:u.count,dailyLimit:status.dailyLimit,dailyRemaining:status.dailyLimit-u.count,sessionUsed,sessionLimit,sessionRemaining:sessionLimit-sessionUsed,required};
  insist(required===0||!u.stopped&&status.mode==='controlled-live'&&result.dailyRemaining>=required&&result.sessionRemaining>=required,'Insufficient remaining daily or original-session request allowance. No quota was reset or raised.');
  return result;
}
function receiptOK(t,model,operation){return t?.model===model&&t.operation===operation&&t.status==='success'&&t.httpStatus===200&&typeof t.providerId==='string'&&t.providerId.length>0&&typeof t.id==='string'&&t.id.length>0;}
export const validTranscriptionReceipt=t=>receiptOK(t,'saaras:v4','/speech-to-text');
export const validExtractionReceipt=t=>receiptOK(t,'sarvam-105b','/v2/chat/completions')&&t.reportedModel==='sarvam-105b'&&t.extraction?.stage==='validated'&&t.extraction?.reason==='ok';
export const validGuidanceReceipt=t=>receiptOK(t,'bulbul:v3','/text-to-speech');
export function validateExtraction(checkpoint,lang){
  const {reviewed,plan,receipt,sha256}=checkpoint??{};
  insist(D.LANGS.includes(lang)&&reviewed?.language===lang&&sourceOK(reviewed.raw)&&plan?.mode==='sarvam'&&plan.model==='sarvam-105b'&&validExtractionReceipt(receipt),'Invalid extraction checkpoint or provider receipt.');
  D.atIST(reviewed.day,'00:00');D.validateTasks(plan.tasks);
  insist(plan.tasks.length>0&&plan.tasks.length<=25&&receipt.extraction.taskCount===plan.tasks.length&&plan.tasks.every(t=>t.sourceKind==='model'&&t.status==='pending'&&t.locked===null&&t.completedAt===null&&t.actualMs===0&&typeof t.source==='string'&&t.source.trim()&&reviewed.raw.includes(t.source)),'Extraction checkpoint does not match source, count or canonical tasks.');
  insist(Array.isArray(plan.clarifications)&&plan.clarifications.length<=10&&plan.clarifications.every(x=>typeof x==='string'&&x.trim()&&x.length<=300),'Invalid extraction clarifications.');
  insist(sha256===digest(JSON.stringify({reviewed,plan,receipt})),'Extraction checkpoint integrity mismatch.');
  return checkpoint;
}
export function extractionCheckpoint(reviewed,plan,receipt){return validateExtraction({reviewed,plan,receipt,sha256:digest(JSON.stringify({reviewed,plan,receipt}))},reviewed.language);}
async function optionalJson(path){try{const info=await stat(path);insist(info.isFile()&&info.size<=1_000_000,'Invalid private checkpoint file.');return JSON.parse(await readFile(path,'utf8'));}catch(e){if(e.code==='ENOENT')return null;throw e;}}
export async function loadResume(dir,id){
  insist(validRun(id),'Use the exact flagship run identifier, not a path.');
  const read=suffix=>optionalJson(join(dir,`${id}.${suffix}`));
  const evidence=await read('evidence.json'),transcript=await read('transcript.json'),meta=await read('transcription-receipt.json');
  const root=evidence?.quotaSession??meta?.quotaSession??id;
  insist(validRun(root),'Invalid original quota session.');
  const language=evidence?.language??meta?.language;
  const receipt=meta?.receipt??evidence?.trace?.find(validTranscriptionReceipt);
  insist(D.LANGS.includes(language)&&transcript?.mode==='sarvam'&&transcript.model==='saaras:v4'&&sourceOK(transcript.transcript)&&validTranscriptionReceipt(receipt),'No recoverable, schema-valid genuine Saaras transcript and receipt.');
  if(meta){insist(meta.language===language&&meta.quotaSession===root&&meta.sha256===digest(JSON.stringify(transcript)),'Transcription checkpoint integrity mismatch.');}
  else insist(evidence?.profile==='flagship'&&evidence.steps?.some(x=>x.step==='transcription'&&x.status==='schema-valid'&&x.model==='saaras:v4'),'No validated prior transcription evidence.');
  if(root!==id){const original=await optionalJson(join(dir,`${root}.evidence.json`));const originalMeta=await optionalJson(join(dir,`${root}.transcription-receipt.json`));insist(original?.trace?.some(t=>validTranscriptionReceipt(t)&&t.id===receipt.id)||validTranscriptionReceipt(originalMeta?.receipt)&&originalMeta.receipt.id===receipt.id,'Original quota session does not match transcription receipt.');}
  const extraction=await read('extraction.json');if(extraction)validateExtraction(extraction,language);
  const guidance=await read('guidance.json');let audio=null;
  if(guidance){insist(extraction&&guidance.language===language&&validGuidanceReceipt(guidance.receipt)&&extraction.plan.tasks.some(t=>t.id===guidance.taskId&&t.title===guidance.title),'Invalid guidance checkpoint.');const path=join(dir,`${id}.guidance.wav`),info=await stat(path);insist(info.isFile()&&info.size>=12&&info.size<=7_500_000,'Invalid saved guidance size.');audio=await readFile(path);insist(audio.toString('ascii',0,4)==='RIFF'&&audio.toString('ascii',8,12)==='WAVE'&&digest(audio)===guidance.sha256,'Saved guidance integrity mismatch.');}
  // A successful legacy extraction receipt is evidence of inference, not recoverable task values.
  const priorExtraction=evidence?.trace?.find(validExtractionReceipt)??null;
  return {id,root,language,transcript,receipt,extraction,guidance,audio,priorExtraction,required:extraction?(guidance?0:1):2};
}

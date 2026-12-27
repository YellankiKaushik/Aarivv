import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import * as D from '../src/domain.mjs';
import {askAvailability,availability,digest,remainingAllowance,loadResume,extractionCheckpoint} from '../scripts/flagship-checkpoint.mjs';

const now=D.atIST('2026-12-27','17:13')+1000,day='2026-12-27';
const root='flagship-11111111-1111-4111-8111-111111111111',child='flagship-22222222-2222-4222-8222-222222222222';
const transcript={transcript:'Read for 10 minutes, then write for 5 minutes.',language:'en-IN',mode:'sarvam',model:'saaras:v4'};
const t={id:'fixture-stt',model:'saaras:v4',operation:'/speech-to-text',status:'success',httpStatus:200,providerId:'fixture-only-stt'};
const x={id:'fixture-llm',model:'sarvam-105b',reportedModel:'sarvam-105b',operation:'/v2/chat/completions',status:'success',httpStatus:200,providerId:'fixture-only-llm',extraction:{stage:'validated',reason:'ok',taskCount:2}};
const g={id:'fixture-tts',model:'bulbul:v3',operation:'/text-to-speech',status:'success',httpStatus:200,providerId:'fixture-only-tts'};
const reviewed={raw:transcript.transcript,language:'en-IN',day};
const taskA=D.makeTask('Read',{duration:10,source:'Read for 10 minutes',sourceKind:'model'}),taskB=D.makeTask('Write',{duration:5,source:'write for 5 minutes',sourceKind:'model',dependsOn:[taskA.id]});
const plan={mode:'sarvam',model:'sarvam-105b',tasks:[taskA,taskB],clarifications:[]};
const receipt={profile:'flagship',language:'en-IN',status:'incomplete',error:'verification_stopped',message:'Invalid date or time',steps:[{step:'transcription',model:'saaras:v4',status:'schema-valid'},{step:'task-extraction',model:'sarvam-105b',status:'schema-valid',tasks:2}],trace:[t,x]};
async function fixture(fn){const dir=await mkdtemp(join(tmpdir(),'aariv-flagship-'));const put=(id,suffix,value)=>writeFile(join(dir,`${id}.${suffix}`),Buffer.isBuffer(value)?value:JSON.stringify(value));try{await put(root,'evidence.json',receipt);await put(root,'transcript.json',transcript);await fn(dir,put);}finally{await rm(dir,{recursive:true,force:true});}}
const client=(used=4,sessionUsed=2,stopped=false)=>({usage:()=>({count:used,sessions:{[digest(root)]:sessionUsed},stopped}),status:()=>({mode:'controlled-live',dailyLimit:6}),limit:()=>4});

test('availability rejects YES and impossible HH:MM, reprompts and accepts documented defaults before dispatch',async()=>{
 const answers=['YES','17:75','17:20','YES','',''];const notices=[];const result=await askAvailability(async()=>answers.shift(),{clock:()=>now,notice:x=>notices.push(x)});
 assert.equal(result.start,'17:14');assert.equal(result.end,'23:59');assert.equal(notices.length,3);assert.equal(answers.length,0);
});
test('availability rejects expired, reversed, midnight and past times; clamps start to the next minute',()=>{
 for(const [a,b] of [['YES','23:00'],['18:00','17:30'],['16:00','17:00'],['17:00','24:00']])assert.throws(()=>availability(day,a,b,now));
 assert.equal(availability(day,'16:00','19:00',now).start,'17:14');
});
test('invalid input is bounded, no valid window means no workflow advance',async()=>{let prompts=0;await assert.rejects(askAvailability(async()=>{prompts++;return 'YES';},{clock:()=>now,notice:()=>{}}),/No valid availability/);assert.equal(prompts,5);});
test('old genuine-shaped transcript and validated extraction metadata do not reconstruct missing task values; original quota retained',()=>fixture(async(dir)=>{
 const r=await loadResume(dir,root);assert.equal(r.root,root);assert.equal(r.required,2);assert.equal(r.extraction,null);assert.equal(r.priorExtraction.extraction.taskCount,2);assert.deepEqual(remainingAllowance(client(),r.root,r.required),{dailyUsed:4,dailyLimit:6,dailyRemaining:2,sessionUsed:2,sessionLimit:4,sessionRemaining:2,required:2});
 assert.throws(()=>remainingAllowance(client(5,2),r.root,r.required),/Insufficient/);assert.throws(()=>remainingAllowance(client(4,3),r.root,r.required),/Insufficient/);assert.throws(()=>remainingAllowance(client(4,2,true),r.root,r.required),/Insufficient/);
}));
test('new extraction checkpoint permits one guidance call and dependency-aware approval, completion and adaptive replan (fixture)',()=>fixture(async(dir,put)=>{
 const checkpoint=extractionCheckpoint(reviewed,plan,x);await put(root,'extraction.json',checkpoint);const r=await loadResume(dir,root);assert.equal(r.required,1);assert.deepEqual(r.extraction.plan,plan);
 const window=availability(day,'17:30','19:00',now),state=D.newState();state.settings={...state.settings,day,start:window.start,end:window.end};const proposal=D.propose(state,r.extraction.plan.tasks,window.window);let accepted=D.approve(state,proposal);assert.equal(accepted.slots.length,2);assert.equal(D.actionFrontier(accepted.tasks)[0].task.id,taskA.id);accepted=D.startFocus(accepted,taskA.id);accepted=D.complete(accepted,taskA.id);const revised=D.completionCandidate(accepted,D.atIST(day,'17:40'));assert.ok(revised.candidate);const final=D.approve(accepted,revised.candidate);D.validateState(final);assert.equal(D.progressOf(final.tasks).done,1);assert.equal(final.slots[0].id,taskB.id);
}));
test('checkpoint source, receipt, task count, hash and path fail closed',()=>fixture(async(dir,put)=>{
 await assert.rejects(loadResume(dir,'../private'),/exact flagship/);const checkpoint=extractionCheckpoint(reviewed,plan,x);const bad=structuredClone(checkpoint);bad.plan.tasks[0].title='Changed';await put(root,'extraction.json',bad);await assert.rejects(loadResume(dir,root),/integrity/);
 assert.throws(()=>extractionCheckpoint(reviewed,{...plan,tasks:[{...taskA,source:'invented'},taskB]},x),/source/);assert.throws(()=>extractionCheckpoint(reviewed,plan,{...x,httpStatus:401}),/receipt/);
}));
test('resume after guidance checkpoint requires zero new provider requests and validates original reservation session',()=>fixture(async(dir,put)=>{
 const checkpoint=extractionCheckpoint(reviewed,plan,x);await put(child,'transcript.json',transcript);await put(child,'transcription-receipt.json',{language:'en-IN',quotaSession:root,receipt:t,sha256:digest(JSON.stringify(transcript))});await put(child,'extraction.json',checkpoint);
 const wave=Buffer.from('RIFF0000WAVEfixture');await put(child,'guidance.wav',wave);await put(child,'guidance.json',{language:'en-IN',taskId:taskA.id,title:taskA.title,receipt:g,sha256:digest(wave)});
 const r=await loadResume(dir,child);assert.equal(r.root,root);assert.equal(r.required,0);assert.deepEqual(r.audio,wave);assert.equal(remainingAllowance(client(6,4),r.root,0).dailyRemaining,0);
 await put(child,'guidance.wav',Buffer.from('RIFF0000WAVEchanged'));await assert.rejects(loadResume(dir,child),/integrity/);
}));

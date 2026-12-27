import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import * as D from '../src/domain.mjs';
import {taskRequest} from '../api/task-extraction.mjs';
import {localized} from '../public/i18n.mjs';

test('Hazlo port preserves numbered, bullet, plain and compound capture evidence without splitting noun conjunctions',()=>{
  const raw='1. Read for 10 minutes\n- Write a summary\nCall family and email mentor\nBuy bread and milk\nతెలుగు పని';
  const tasks=D.manualExtract(raw,'2026-12-26');
  assert.deepEqual(tasks.map(t=>t.title),['Read for 10 minutes','Write a summary','Call family','email mentor','Buy bread and milk','తెలుగు పని']);
  assert.ok(tasks.every(t=>raw.includes(t.source)));
  assert.equal(tasks[0].duration,10);assert.equal(tasks[2].duration,null);
});
test('Retraza dependency leverage prioritizes actionable prerequisites but never bypasses a hard dependency',()=>{
  const a=D.makeTask('Gather inputs',{duration:30}),b=D.makeTask('Write report',{duration:30,dependsOn:[a.id]}),c=D.makeTask('Submit',{duration:30,dependsOn:[a.id,b.id]}),other=D.makeTask('A separate task',{duration:30});
  const ranked=D.actionFrontier([other,c,b,a]);assert.equal(ranked[0].task.id,a.id);assert.equal(ranked[0].unlocks,2);assert.deepEqual(ranked.map(r=>r.task.id),[a.id,other.id]);
  assert.equal(D.actionFrontier([a,b,c,other].map(t=>t.id===a.id?{...t,status:'active'}:t))[0].task.id,a.id);
  assert.throws(()=>D.actionFrontier([b,c,other]),/Unknown prerequisite/);
});
test('Reverse progressOf calculates real approved goal completion, including empty state and deferred work',()=>{
  const a=D.makeTask('One',{status:'completed'}),b=D.makeTask('Two',{status:'deferred'}),c=D.makeTask('Three');
  assert.deepEqual(D.progressOf([a,b,c]),{done:1,total:3,percent:33});assert.deepEqual(D.progressOf([]),{done:0,total:0,percent:0});
});
test('Vaani timetable source port retains strict extraction and no invented clock times',()=>{
  const content=taskRequest({raw:'First, then second',lang:'en-IN',day:'2026-12-26'}).messages[0].content;
  assert.match(content,/structured actions for a daily timetable\. Be concise\. Order tasks chronologically/);
  assert.match(content,/do not invent clock times/);
  assert.match(content,/Every quote MUST be an exact substring/);
  const state=D.newState(),a=D.makeTask('First',{duration:20}),b=D.makeTask('Then',{duration:10,dependsOn:[a.id]});
  const draft=D.propose(state,[b,a],D.windowOf('2026-12-26','09:00','11:00'));
  assert.deepEqual(draft.slots.map(t=>t.id),[a.id,b.id]);assert.equal(state.tasks.length,0);
});
test('Today prioritizes next action, capture review stays editable and microphone status is accessible',()=>{
  const app=readFileSync('public/app.mjs','utf8');
  assert.match(app,/next\?nextCard\+voice:voice\+nextCard/);
  assert.match(app,/record-status" role="status" aria-live="polite"/);
  assert.match(app,/epoch!==recordEpoch/);assert.match(app,/advanced-capture/);
  for(const lang of ['hi-IN','te-IN'])for(const key of ['More options','dependent actions','Clip ready','Recording'])assert.notEqual(localized(key,lang),key);
});
test('Completion automatically proposes remaining-time schedule without altering accepted work, respects fixed slots and ended days',()=>{
  const state=D.newState();state.settings={...state.settings,day:'2026-12-26',start:'09:00',end:'11:00'};
  const a=D.makeTask('Read',{duration:30}),b=D.makeTask('Write',{duration:20,dependsOn:[a.id]});
  const win=D.windowOf(state.settings.day,state.settings.start,state.settings.end);
  const accepted=D.approve(state,D.propose(state,[a,b],win)),completed=D.complete(accepted,a.id,D.atIST(state.settings.day,'09:50'));
  const {candidate}=D.completionCandidate(completed,D.atIST(state.settings.day,'09:50'));
  assert.equal(candidate.slots[0].id,b.id);assert.equal(candidate.slots[0].start,D.atIST(state.settings.day,'09:50'));
  assert.notDeepEqual(completed.slots,candidate.slots);assert.equal(D.approve(completed,candidate).tasks[0].status,'completed');
  assert.equal(D.completionCandidate(completed,win.end).candidate,null);
  const fixed=D.makeTask('Fixed',{duration:10,locked:{start:win.start,end:win.start+600000}});
  assert.match(D.completionCandidate({...state,tasks:[fixed]},D.atIST(state.settings.day,'09:15')).reason,/fixed commitment/);
});
test('Reverse revision diff matches retained IDs despite duplicate titles, records additions, removals and editable changes',()=>{
  const a=D.makeTask('Same',{duration:10}),b=D.makeTask('Same',{duration:20}),c=D.makeTask('New');
  const changes=D.diffTasks([a,b],[{...a,title:'Renamed',duration:15},c]);
  assert.deepEqual(changes.map(x=>[x.id,x.type,x.fields]),[[a.id,'MODIFIED',['title','duration']],[c.id,'ADDED',[]],[b.id,'REMOVED',[]]]);
  assert.equal(a.title,'Same');assert.equal(D.diffTasks([a],[a]).length,0);
});
test('Hazlo microphone error port provides actionable localized recovery, never triggers automatic recording',()=>{
  for(const name of ['NotAllowedError','NotFoundError','NotReadableError','OtherError']){
    const msg=D.microphoneError(name);assert.match(msg,/type instead/);
    for(const lang of ['hi-IN','te-IN'])assert.notEqual(localized(msg,lang),msg);
  }
});
test('Operator flagship verifier refuses non-interactive invocations even with synthetic configured flags',()=>{
  const r=spawnSync(process.execPath,['scripts/verify-flagship.mjs','--confirm-paid','--reconciled','--file=unused.wav'],{encoding:'utf8',env:{...process.env,SARVAM_API_KEY:'test-secret-never-echo',SARVAM_LIVE_ENABLED:'true',SARVAM_CREDIT_BALANCE_CONFIRMED:'true'}});
  assert.equal(r.status,2);assert.match(r.stderr,/Refused/);assert.doesNotMatch(r.stderr+r.stdout,/test-secret-never-echo/);
});

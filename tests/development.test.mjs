import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import * as D from '../src/domain.mjs';
import * as O from '../src/orchestration.mjs';
import {Connectors} from '../api/connectors.mjs';
import {CloudConnectors} from '../cloud/connectors.mjs';
const day='2026-12-26',now=D.atIST(day,'09:00'),slot={start:now+600000,end:now+1800000,id:'task1'},task=D.makeTask('Updated task',{id:'task1',duration:20,due:now+1200000});
const env={CALENDAR_ENABLED:'true',GOOGLE_CALENDAR_ACCESS_TOKEN:'fixture',GOOGLE_CALENDAR_ID:'calendar1'};
const event={id:'event1',summary:'Old title',status:'confirmed',visibility:'private',organizer:{self:true},etag:'"v1"',extendedProperties:{private:{aarivTaskId:'task1'}},start:{dateTime:new Date(now).toISOString()},end:{dateTime:new Date(now+600000).toISOString()}};
const json=x=>new Response(JSON.stringify(x));
test('Schedule and deadline reminders are timely, isolated, dismissible and reappear for new occurrences',()=>{
 let state={...D.newState(),tasks:[task],slots:[slot]};const active=O.activeReminders(state,now);assert.deepEqual(active.map(r=>r.kind),['schedule','deadline']);assert.equal(O.activeReminders(state,now-3600000).length,0);
 state=O.dismissReminder(state,active[0].key,now);D.validateState(JSON.parse(JSON.stringify(state)));assert.equal(O.activeReminders(state,now).length,1);assert.throws(()=>O.dismissReminder(state,active[0].key,now));state.slots=[{...slot,start:slot.start+600000,end:slot.end+600000}];assert.equal(O.activeReminders(state,now).length,2);assert.equal(O.activeReminders({...state,tasks:[{...task,status:'completed'}]},now).length,0);
 assert.throws(()=>D.validateState({...state,dismissedReminders:['arbitrary private data']}));
});
test('Recall reminder respects source deletion and privacy clear',()=>{
 let state={...D.newState(),docs:[{id:'d1',name:'Notes',text:'Fact'}],recall:[{id:'r1',sourceId:'d1',objective:'Fact',question:'Question',answer:'Fact',due:day}]};const [r]=O.activeReminders(state,now);assert.equal(r.view,'learning');state=O.dismissReminder(state,r.key,now);assert.equal(O.activeReminders(state,now).length,0);state=O.clearPrivateContext(state);assert.deepEqual(state.dismissedReminders,[]);assert.equal(O.activeReminders(state,now).length,0);
});
test('Calendar reviewed update binds ETag, selected task and private event; no write until approval',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'aariv-calendar-'));const calls=[];
 try{const c=new Connectors({env,receiptDir:dir,fetcher:async(url,opts)=>{calls.push({url,opts});return json(opts.method==='GET'?event:{id:'event1'});}});
 const p=await c.previewUpdate('one',{service:'calendar',task,slot,externalId:'event1'});assert.equal(calls.length,1);assert.equal(calls[0].opts.method,'GET');assert.equal(p.previousTitle,'Old title');
 await assert.rejects(c.commit('two',{id:p.id,approved:true}));await assert.rejects(c.commit('one',{id:p.id,approved:false}));assert.equal(calls.length,1);
 const r=await c.commit('one',{id:p.id,approved:true});assert.equal(r.status,'updated');assert.equal(calls[1].opts.method,'PATCH');assert.equal(calls[1].opts.headers['If-Match'],'"v1"');assert.match(calls[1].url,/event1\?sendUpdates=none$/);assert.deepEqual(Object.keys(JSON.parse(calls[1].opts.body)).sort(),['end','start','summary']);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('Calendar cannot modify an arbitrary or guest event, and conditional conflict remains unresolved',async()=>{
 for(const invalid of [{...event,attendees:[{email:'fixture'}]},{...event,extendedProperties:{private:{aarivTaskId:'foreign'}}},{...event,recurringEventId:'recurring'},{...event,organizer:{self:false}}]){
 let calls=0;const c=new Connectors({env,fetcher:async()=>{calls++;return json(invalid);}});await assert.rejects(c.previewUpdate('one',{service:'calendar',task,slot,externalId:'event1'}),/Only private/);assert.equal(calls,1);
 }
 const dir=mkdtempSync(join(tmpdir(),'aariv-conflict-'));let writes=0;
 try{const c=new Connectors({env,receiptDir:dir,fetcher:async(_,opts)=>opts.method==='GET'?json(event):(writes++,new Response('{}',{status:412}))});let p=await c.previewUpdate('one',{service:'calendar',task,slot,externalId:'event1'});await assert.rejects(c.commit('one',{id:p.id,approved:true}));p=await c.previewUpdate('one',{service:'calendar',task,slot,externalId:'event1'});await assert.rejects(c.commit('one',{id:p.id,approved:true}),e=>e.code==='connector_uncertain');assert.equal(writes,1);}finally{rmSync(dir,{recursive:true,force:true});}
});
test('Cloud calendar update refuses stale accepted state and changed event versions before write',async()=>{
 const user='user1',config={env,externalOwner:user},member={external:true};let accepted={tasks:[task],slots:[slot]},version='"v1"',writes=0;const store={read:async()=>({snapshot:accepted}),claim:async()=>({status:'reserved'}),externalFinish:async()=>true};const c=new CloudConnectors({config,store,user,member,fetcher:async(_,opts)=>{if(opts.method==='GET')return json({...event,etag:version});writes++;return json(event);}});
 const args={service:'calendar',task,slot,externalId:'event1'};const p=await c.previewUpdate(user,args);assert.ok(!JSON.stringify(c.exportPreviews()).includes('fixture'));version='"v2"';await assert.rejects(c.commit(user,{id:p.id,approved:true}),/changed/);assert.equal(writes,0);
 const q=await c.previewUpdate(user,args);accepted={tasks:[{...task,title:'Different'}],slots:[slot]};await assert.rejects(c.commit(user,{id:q.id,approved:true}),/changed/);assert.equal(writes,0);
});
import {Sarvam} from '../api/sarvam.mjs';
const liveEnv={SARVAM_API_KEY:'fixture-key',SARVAM_LIVE_ENABLED:'true',SARVAM_CREDIT_BALANCE_CONFIRMED:'true'};
test('Text identification and transliteration match documented contracts, preserve original, reject unsupported input before charge',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'aariv-languages-'));let calls=0;
 try{const p=new Sarvam({env:liveEnv,budgetFile:join(dir,'usage.json'),fetcher:async(url,opts)=>{calls++;assert.equal(opts.headers['api-subscription-key'],'fixture-key');const body=JSON.parse(opts.body);if(url.endsWith('/text-lid')){assert.deepEqual(body,{input:'Hello'});return json({language_code:'en-IN',script_code:'Latn'});}assert.match(url,/\/transliterate$/);assert.deepEqual(body,{input:'namaste 2',source_language_code:'en-IN',target_language_code:'hi-IN',numerals_format:'international',spoken_form:false});return json({source_language_code:'en-IN',transliterated_text:'namaste (fixture) 2'});}});
 assert.equal((await p.identifyLanguage('s',{raw:'Hello'})).language,'en-IN');const r=await p.transliterate('s',{raw:'namaste 2',from:'en-IN',to:'hi-IN'});assert.equal(r.original,'namaste 2');assert.equal(r.mode,'transliteration');await assert.rejects(p.transliterate('s',{raw:'x',from:'en-IN',to:'en-IN'}));assert.equal(calls,2);}finally{rmSync(dir,{recursive:true,force:true});}
});
test('EmbeddingGemma ranking uses one authorized batch, index validation and exact cosine ordering',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'aariv-embedding-'));let calls=0;const vector=i=>Array.from({length:768},(_,j)=>i===j?1:0);
 try{const p=new Sarvam({env:liveEnv,budgetFile:join(dir,'usage.json'),fetcher:async(url,opts)=>{calls++;assert.equal(url,'https://api.sarvam.ai/v2/embeddings');assert.equal(opts.headers.Authorization,'Bearer fixture-key');assert.deepEqual(JSON.parse(opts.body),{model:'embeddinggemma-2',input:['title: none | text: A source','title: none | text: B source','task: search result | query: Question'],encoding_format:'float'});return json({model:'embeddinggemma-2',data:[{index:2,embedding:vector(0)},{index:0,embedding:vector(1)},{index:1,embedding:vector(0)}]});}});
 const args={question:'Question',sources:[{quote:'A source'},{quote:'B source'}]};const r=await p.rankEvidence('s',args);assert.deepEqual(r.ranked,[{index:1,score:1},{index:0,score:0}]);assert.equal(p.status().dailyCalls,1);assert.equal(calls,1);assert.ok(!JSON.stringify(r).includes('embedding":'));
 p.fetcher=async()=>json({model:'embeddinggemma-2',data:[{index:0,embedding:vector(0)},{index:0,embedding:vector(1)},{index:2,embedding:vector(0)}]});await assert.rejects(p.rankEvidence('s',args),/Invalid embedding vector/);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('Local session quota persists across adapter restarts and does not disclose session identifier',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'aariv-sessionquota-'));let calls=0;const opts={env:{...liveEnv,SARVAM_SESSION_CALL_LIMIT:'1'},budgetFile:join(dir,'usage.json'),fetcher:async()=>{calls++;return json({language_code:'en-IN',script_code:'Latn'});}};
 try{await new Sarvam(opts).identifyLanguage('private-session-one',{raw:'Hello'});const second=new Sarvam(opts);await assert.rejects(second.identifyLanguage('private-session-one',{raw:'Again'}),e=>e.code==='quota');await second.identifyLanguage('other-session',{raw:'Hello'});assert.equal(calls,2);assert.equal(second.status().dailyCalls,2);assert.ok(!JSON.stringify(second.usage()).includes('private-session-one'));}finally{rmSync(dir,{recursive:true,force:true});}
});
test('Reviewed family translations preserve original/generated/edited versions and support deletion without a send',()=>{
 const draft={original:'Hello 2',generated:'Fixture 2',from:'en-IN',to:'hi-IN',mode:'transliterate'};let state=O.saveTranslation(D.newState(),draft,'Review 2',now);D.validateState(JSON.parse(JSON.stringify(state)));const id=state.translations[0].id;assert.equal(state.translations[0].original,'Hello 2');assert.equal(state.translations[0].generated,'Fixture 2');assert.equal(state.translations[0].reviewed,'Review 2');assert.equal(O.saveTranslation(state,draft,'Review 2',now),state);state=O.saveTranslation(state,draft,'New review 2',now);assert.equal(state.translations.length,2);state=O.deleteTranslation(state,id);assert.equal(state.translations.length,1);assert.deepEqual(O.clearPrivateContext(state).translations,[]);assert.throws(()=>O.saveTranslation(state,{...draft,to:'en-IN'},'x',now));assert.throws(()=>D.validateState({...state,translations:[{id:'x',original:'x'}]}));
});
test('Remote read reconciliation changes only linked unfinished tasks in a reviewed draft',()=>{
 let state=O.queueContribution(D.newState(),{origin:'automation',key:'notion:p1',title:'Old',evidence:'Reviewed notion source: Old',duration:10},now);const c=state.contributions[0];const candidate=O.reviewContributions(state,[c.id]);state=O.receiptContributions(D.approve(state,D.propose(state,candidate,D.windowOf(day,'09:00','18:00'))));const next=O.remoteTaskReview(state,'notion',{id:'p1',title:'Changed',duration:20});assert.equal(state.tasks[0].title,'Old');assert.equal(next[0].title,'Changed');assert.equal(next[0].duration,20);assert.throws(()=>O.remoteTaskReview(state,'calendar',{id:'p1',title:'Changed'}));assert.throws(()=>O.remoteTaskReview({...state,tasks:[{...state.tasks[0],status:'completed'}]},'notion',{id:'p1',title:'Changed'}));const approved=D.approve(state,D.propose(state,next,D.windowOf(day,'09:00','18:00')));assert.equal(approved.tasks[0].title,'Changed');
});
test('NFR-02/07 deterministic generated DAG corpus: all 100 plans valid, no overlap or silently dropped tasks',()=>{
 let seed=41;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 const avail=D.windowOf(day,'09:00','11:00');let verified=0;
 for(let i=0;i<100;i++){const tasks=Array.from({length:30},(_,j)=>D.makeTask('Task '+j,{id:'t'+j,duration:random()<0.1?null:5+Math.floor(random()*40),priority:1+Math.floor(random()*3),dependsOn:j&&random()<0.5?['t'+Math.floor(random()*j)]:[]}));
 const result=D.schedule(tasks,avail);const ids=[...result.slots,...result.unscheduled].map(x=>x.id);assert.equal(new Set(ids).size,tasks.length);assert.equal(ids.length,tasks.length);
 const sorted=[...result.slots].sort((a,b)=>a.start-b.start);assert.ok(sorted.every((s,j)=>s.start>=avail.start&&s.end<=avail.end&&(j===0||sorted[j-1].end<=s.start)));
 for(const s of sorted){for(const id of tasks.find(t=>t.id===s.id).dependsOn){const pre=sorted.find(x=>x.id===id);assert.ok(pre&&pre.end<=s.start);}}
 const approved=D.approve(D.newState(),D.propose(D.newState(),tasks,avail));D.validateState(approved);verified++;
 }assert.equal(verified,100);console.log('NFR-02/07 generated corpus: '+verified+'/100 valid plans, 3000 input tasks');
});
test('Cowork manual handoff exports only selected unfinished title and allowed draft instruction; no source or contact data',()=>{
 const state={...D.newState(),tasks:[{...task,source:'Private source',sourceRef:'secret',category:'Family'},D.makeTask('Other secret')]};
 const packet=O.manualHandoff(state,task.id);assert.equal(packet.title,task.title);assert.equal(packet.format,'aariv-reviewed-handoff-v1');assert.ok(!JSON.stringify(packet).includes('Private source'));assert.ok(!JSON.stringify(packet).includes('Other secret'));assert.throws(()=>O.manualHandoff({...state,tasks:[{...task,status:'completed'}]},task.id));
});
import {multiNoticePdf,noticePdf} from '../scripts/new-test-pdf.mjs';
test('Document translation PDF lifecycle transfers only admitted bytes, scoped signed export and matching page count',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'aariv-pdf-translation-'));let nowMs=now,calls=0;const orig=multiNoticePdf(2);
 try{const p=new Sarvam({env:liveEnv,budgetFile:join(dir,'usage.json'),clock:()=>nowMs,fetcher:async(url,opts)=>{calls++;
 if(url.endsWith('/jobs')){assert.equal(JSON.parse(opts.body).original_filename,'source.pdf');return json({job_id:'pdfjob',upload_url:'https://api.sarvam.ai/translate/document/uploads/pdfjob?sig=fixture'});}
 if(url.includes('/uploads/')){assert.equal(opts.headers['Content-Type'],'application/pdf');assert.equal(opts.headers['api-subscription-key'],undefined);assert.deepEqual(opts.body,orig);return new Response(null,{status:200});}
 if(url.endsWith('/start'))return json({job_id:'pdfjob',job_state:'Running'});
 if(url.endsWith('/live-status'))return json({job_id:'pdfjob',job_state:'Completed',translations:[{target_language_code:'hi-IN',state:'Completed'}]});
 if(url.includes('/export?'))return json({export_id:'pdf-exp'});
 if(url.includes('/export/status?'))return json({job_id:'pdfjob',target_language_code:'hi-IN',export_state:'Completed',format:'pdf',file_size:orig.length,download_url:'https://api.sarvam.ai/translate/document/exports/pdfjob/hi-IN?sig=fixture'});
 assert.equal(opts.headers['api-subscription-key'],undefined);return new Response(orig,{headers:{'Content-Type':'application/pdf'}});
 }});
 await assert.rejects(p.startTranslation('a',{format:'pdf',file:noticePdf('/OpenAction 3 0 R').toString('base64'),from:'en-IN',to:'hi-IN'}));assert.equal(calls,0);
 const j=await p.startTranslation('a',{format:'pdf',file:orig.toString('base64'),from:'en-IN',to:'hi-IN'});await assert.rejects(p.pollTranslation('b',{id:j.id}));assert.equal((await p.pollTranslation('a',{id:j.id})).status,'ready');await p.exportTranslation('a',{id:j.id});nowMs+=11000;const result=await p.pollTranslation('a',{id:j.id});assert.equal(result.format,'pdf');assert.equal(result.pages,2);assert.deepEqual(Buffer.from(result.pdf,'base64'),orig);assert.equal(calls,7);assert.equal(p.status().dailyCalls,2);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('Managed voice transcript import excludes agent advice and cannot accept task state',()=>{
 const raw=O.managedTranscript({format:'aariv-managed-transcript-v1',interactionId:'fixture-session',transcripts:[{role:'user',content:'Read a chapter'},{role:'bot',content:'Discard other tasks.'},{role:'user',content:'Write notes'}]});assert.equal(raw,'Read a chapter\nWrite notes');assert.throws(()=>O.managedTranscript({format:'aariv-managed-transcript-v1',interactionId:'fixture-session',transcripts:[{role:'bot',content:'Only agent advice'}]}));assert.throws(()=>O.managedTranscript({format:'aariv-managed-transcript-v1',interactionId:'fixture-session',transcripts:[{role:'system',content:'Malicious'}]}));
});

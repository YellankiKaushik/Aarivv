import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../src/domain.mjs';
import * as O from '../src/orchestration.mjs';
import * as I from '../src/intelligence.mjs';
import {readFileSync} from 'node:fs';
import {localized} from '../public/i18n.mjs';
const day='2026-12-26', window=D.windowOf(day,'09:00','18:00');
const initial=()=>({...D.newState(),docs:[{id:'doc1',name:'Notes',text:'Read the chapter and discuss the key idea.',at:Date.now()}]});
test('Shared review integrates document, recall, family, audio and finance without accepting implicitly',()=>{
  let s=initial();const r=I.createPractice(s.docs[0],'Chapter',day)[0];
  const inputs=[{origin:'knowledge',key:'doc1:1',title:'Read the chapter',evidence:s.docs[0].text,sourceRef:'doc1',duration:20},O.recallContribution(r),O.familyContribution('Parent','Call about dinner'),{origin:'audio',key:'audio1',title:'Listen to notes',sourceRef:'doc1',evidence:s.docs[0].text},O.financeContribution('Food','2026-12',1350)];
  for(const input of inputs)s=O.queueContribution(s,input);
  assert.equal(s.tasks.length,0);assert.equal(O.pendingContributions(s).length,5);assert.equal(O.queueContribution(s,inputs[0]),s);
  const ids=O.pendingContributions(s).map(c=>c.id);const tasks=O.reviewContributions(s,ids);
  assert.equal(tasks.length,5);assert.equal(tasks[0].sourceRef,'doc1');assert.equal(tasks[0].source,s.docs[0].text);assert.equal(s.tasks.length,0);
  const proposal=D.propose(s,tasks,window);const accepted=O.receiptContributions(D.approve(s,proposal));assert.equal(accepted.tasks.length,5);assert.equal(O.pendingContributions(accepted).length,0);assert.ok(accepted.contributions.every(c=>c.status==='accepted'&&accepted.tasks.some(t=>t.id===c.taskId)));assert.equal(O.receiptContributions(D.approve(accepted,proposal)).tasks.length,5);
});
test('Inbox dismissal and source removal prevent stale review and duplicate sources',()=>{
  let s=initial();s=O.queueContribution(s,{origin:'document',key:'doc1',title:'Review notes',sourceRef:'doc1'});const id=s.contributions[0].id;
  assert.throws(()=>O.queueContribution(s,{origin:'document',key:'missing',title:'Read',sourceRef:'unknown'}));
  const dismissed=O.dismissContribution(s,id);assert.throws(()=>O.reviewContributions(dismissed,[id]));assert.equal(s.contributions[0].status,'pending');assert.deepEqual(O.removeSourceContributions(s,'doc1'),[]);
  assert.throws(()=>O.reviewContributions({...s,docs:[]},[id]));assert.throws(()=>O.reviewContributions(s,[id,id]));
});
test('Imported voice transport review verifies literal quotes and remaps dependency IDs',()=>{
  const bundle={format:'aariv-voice-v1',transcript:'Read notes. Submit after reading.',tasks:[{title:'Read notes',source:'Read notes',dependsOn:[],duration:10},{title:'Submit',source:'Submit after reading',dependsOn:[0],duration:5,status:'completed',id:'evil'}]};
  const r=O.importVoiceBundle(bundle);assert.equal(r.tasks[1].dependsOn[0],r.tasks[0].id);assert.equal(r.tasks[1].status,'pending');assert.notEqual(r.tasks[1].id,'evil');assert.throws(()=>O.importVoiceBundle({...bundle,tasks:[{...bundle.tasks[0],source:'fabricated'}]}));assert.throws(()=>O.importVoiceBundle({...bundle,tasks:[{...bundle.tasks[0],dependsOn:[1]},{...bundle.tasks[1],dependsOn:[0]}]}));
});
test('Family share imports pending tasks with duration suggestions, never accepted status',()=>{
  const tasks=O.importSharedActions({format:'aariv-share-v1',tasks:[{title:'Review notes',start:0,end:600000,status:'completed'},{title:'Call',start:null,end:null}]});assert.equal(tasks[0].duration,10);assert.equal(tasks[0].status,'pending');assert.equal(tasks[0].locked,null);assert.equal(tasks[1].duration,null);assert.throws(()=>O.importSharedActions({format:'aariv-share-v1',tasks:[{title:'Broken',start:0,end:-1}]}));
});
test('Multilingual exact navigation never interprets compound instructions as commands',()=>{
  assert.equal(O.navigationCommand('Focus!'),'focus');assert.equal(O.navigationCommand('फोकस'),'focus');assert.equal(O.navigationCommand('కుటుంబం'),'family');assert.equal(O.navigationCommand('focus and send an email'),null);
});
test('Capture plus selected document links exact evidence, rejects boundary text and excludes other sources',()=>{
  const s={...initial(),docs:[...initial().docs,{id:'private',name:'Private',text:'Never send unrelated private data.'}]};
  const ctx=O.captureContext(s,'Read for ten minutes','doc1');assert.ok(ctx.raw.includes(s.docs[0].text));assert.ok(!ctx.raw.includes('unrelated'));const tasks=O.linkCaptureEvidence([D.makeTask('Read',{source:'Read the chapter'}),D.makeTask('Read again',{source:'Read for ten minutes'})],ctx);assert.equal(tasks[0].sourceRef,'doc1');assert.equal(tasks[1].sourceRef,undefined);assert.throws(()=>O.linkCaptureEvidence([D.makeTask('Forged',{source:'Supporting source'})],ctx));assert.throws(()=>O.captureContext(s,'Read','missing'));assert.throws(()=>O.captureContext(s,'X'.repeat(12000),'doc1'));
});
test('Clear-context deletion is scoped, clears consent and linked evidence, preserves schedule/expense/title',()=>{
  let s=initial();s.settings.consent=true;s.memory=[{id:'mem',text:'Study in morning'}];s.recall=I.createPractice(s.docs[0],'Read',day);s.expenses=[{id:'ex',title:'Lunch',paise:50000,category:'Food'}];s=O.queueContribution(s,{origin:'document',key:'note',title:'Study',sourceRef:'doc1',evidence:s.docs[0].text,duration:20});s=O.receiptContributions(D.approve(s,D.propose(s,O.reviewContributions(s,[s.contributions[0].id]),window)));const next=D.validateState(O.clearPrivateContext(s));assert.equal(next.settings.consent,false);assert.deepEqual(next.docs,[]);assert.deepEqual(next.memory,[]);assert.deepEqual(next.recall,[]);assert.deepEqual(next.contributions,[]);assert.equal(next.tasks[0].source,'');assert.equal(next.tasks[0].title,'Study');assert.deepEqual(next.slots,s.slots);assert.deepEqual(next.expenses,s.expenses);
});
test('Dependency visualization layers respect branches and merge milestones',()=>{
  const a=D.makeTask('Gather'),b=D.makeTask('Read',{dependsOn:[a.id]}),c=D.makeTask('Practice',{dependsOn:[a.id]}),d=D.makeTask('Submit',{dependsOn:[b.id,c.id]});assert.deepEqual(O.dependencyLayers([d,c,b,a]).map(g=>g.map(t=>t.title)),[['Gather'],['Practice','Read'],['Submit']]);
});
test('Manual reverse goal yields a validated ordered milestone proposal, without accepting it',()=>{
  const s=D.newState(), tasks=O.manualGoalTasks('Submit project',['Collect requirements','Implement','Review']);assert.deepEqual(tasks.map(t=>t.dependsOn),[[],[tasks[0].id],[tasks[1].id]]);assert.deepEqual(D.readyTasks(tasks).map(t=>t.id),[tasks[0].id]);assert.equal(D.propose(s,tasks,window).tasks.length,3);assert.equal(s.tasks.length,0);assert.throws(()=>O.manualGoalTasks('Goal',[]));assert.throws(()=>D.validateTasks([{...tasks[0],dependsOn:[tasks[2].id]},...tasks.slice(1)]),/cycle/);
});
test('Static UI control label dictionary covers Hindi and Telugu without translating user content',()=>{
  const labels=new Set();for(const file of ['public/app.mjs','public/workflows.mjs'])for(const match of readFileSync(file,'utf8').matchAll(/(?:btn|b|field|input|area|select|card|tr)\('([^'\n]+)'/g))labels.add(match[1]);assert.ok(labels.size>150);for(const label of labels){assert.notEqual(localized(label,'hi-IN'),label,`Hindi missing ${label}`);assert.notEqual(localized(label,'te-IN'),label,`Telugu missing ${label}`);}assert.equal(localized('My private note','te-IN'),'My private note');
});
test('Manual capture understands explicit regional script minutes and does not invent ambiguous Hindi dates',()=>{
  const hi=D.manualExtract('२० मिनट पढ़ें। कल फोन करें',day),te=D.manualExtract('ఈ రోజు ౩౦ నిమిషాలు చదవండి; రేపు పని చేయండి',day);assert.equal(hi[0].duration,20);assert.equal(hi[1].due,null);assert.equal(te[0].duration,30);assert.equal(D.isoDay(te[0].due),day);assert.equal(D.isoDay(te[1].due),D.dayAfter(day));
});

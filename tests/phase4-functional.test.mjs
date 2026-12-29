import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import * as D from '../src/domain.mjs';
import * as I from '../src/intelligence.mjs';
import {Sarvam,checkWav} from '../api/sarvam.mjs';
import {Workflows} from '../public/workflows.mjs';
import {admitAudio,decodeShortAudio,CAPTURE_ACCEPT,MAX_CAPTURE_BYTES} from '../public/capture-audio.mjs';
import {oauthRequest,callbackCode,exchangeCalendarCode,fillBlankRefreshToken} from '../scripts/calendar-oauth-setup.mjs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
const day='2026-12-28',window=D.windowOf(day,'09:00','11:00');
test('AT-02/03 selected short audio uses explicit container admission and bounded local decoding',async()=>{
 const bytes=(tag,offset=0)=>{const b=new Uint8Array(48);b.set(Buffer.from(tag),offset);return b.buffer;};
 const wav=new Uint8Array(bytes('RIFF'));wav.set(Buffer.from('WAVE'),8);
 for(const [name,clip] of [['a.wav',wav.buffer],['a.mp3',bytes('ID3')],['a.m4a',bytes('ftyp',4)],['a.ogg',bytes('OggS')],['a.webm',Uint8Array.from([0x1a,0x45,0xdf,0xa3,...Array(44).fill(0)]).buffer]]){
   assert.equal(admitAudio(name,clip),name.split('.')[1]);assert.ok(CAPTURE_ACCEPT.includes('.'+name.split('.')[1]));
 }
 assert.throws(()=>admitAudio('fake.wav',bytes('ID3')),/Choose a WAV/);
 assert.throws(()=>admitAudio('too-big.mp3',new ArrayBuffer(2_000_001)),/2 MB/);
 let closed=0;
 const context=duration=>class{async decodeAudioData(){return {duration};}async close(){closed++;}};
 assert.equal((await decodeShortAudio(wav.buffer,{Context:context(2)})).duration,2);
 for(const duration of [0,31,NaN])await assert.rejects(decodeShortAudio(wav.buffer,{Context:context(duration)}),/30 seconds/);
 await assert.rejects(decodeShortAudio(wav.buffer,{Context:class{async decodeAudioData(){throw Error('private');}async close(){closed++;}}}),/could not be decoded/);
 assert.equal(closed,5);
});
test('AT-02/03 canceling a pending microphone request releases its late grant without unlocking a newer request',async()=>{
 const app=readFileSync('public/app.mjs','utf8'),source=app.slice(app.indexOf('async function startRecording()'),app.indexOf('async function encodeWav('));
 const permissions=[],notices=[],element={disabled:false,textContent:''};
 const context={window:{MediaRecorder:class{}},navigator:{mediaDevices:{getUserMedia:()=>new Promise((resolve,reject)=>permissions.push({resolve,reject}))}},D,MAX_CAPTURE_BYTES,decodeShortAudio,localized:s=>s,clearInterval:()=>{},render:()=>{},getRaw:()=>{},setNotice:s=>notices.push(s),$:()=>element};
 vm.runInNewContext("let recordEpoch=0,requestingMic=false,decodingClip=false,view='capture',recorder=null,listening=null,recorded=null,recordTimer=null; const rtcClient={active:false},state={settings:{lang:'en-IN'}};\n"+source+"\nglobalThis.start=startRecording;globalThis.cancel=cancelRecording;globalThis.pending=()=>requestingMic;",context);
 const first=context.start();assert.equal(context.pending(),true);
 context.cancel({announce:true});assert.equal(context.pending(),false);assert.equal(notices.at(-1),'Microphone request cancelled.');
 context.cancel({announce:true});assert.equal(notices.at(-1),'Recording discarded.');
 const second=context.start();assert.equal(context.pending(),true);
 let stopped=0;permissions[0].resolve({getTracks:()=>[{stop:()=>stopped++}]});await first;
 assert.equal(stopped,1);assert.equal(context.pending(),true);
 const denied=Error('fixture denied');denied.name='NotAllowedError';permissions[1].reject(denied);
 await assert.rejects(second,/Microphone permission denied/);assert.equal(context.pending(),false);
});
test('AT-07/11 next action follows the approved timeline without erasing frontier advantage or focus',()=>{
 const prep=D.makeTask('Prepare',{duration:20}),fixed=D.makeTask('Meeting',{duration:20,locked:{start:D.atIST(day,'10:00'),end:D.atIST(day,'10:20')}});
 const state=D.approve(D.newState(),D.propose(D.newState(),[fixed,prep],window));
 assert.equal(D.recommendedAction(state,D.atIST(day,'09:10')).task.id,prep.id);
 assert.equal(D.recommendedAction(state,D.atIST(day,'10:05')).task.id,fixed.id);
 const focused=D.startFocus(state,prep.id,0);assert.equal(D.recommendedAction(focused,D.atIST(day,'10:05')).task.id,prep.id);
 assert.throws(()=>D.startFocus(focused,fixed.id,1),/Pause current/);assert.equal(D.pauseFocus(focused,1000).tasks.find(t=>t.id===prep.id).actualMs,1000);
});
test('AT-06/13 invalid fractional or signed durations and out-of-range timestamps are not silently accepted',()=>{
 assert.deepEqual(D.manualExtract('Read for 20.5 minutes; Write for -5 minutes; Study 1,000 minutes; Review for 25 minutes',day).map(t=>t.duration),[null,null,null,25]);
 assert.throws(()=>D.validateTasks([D.makeTask('Bad date',{due:1e99})]),/Invalid deadline/);
 const task=D.makeTask('Test',{duration:10});const state=D.approve(D.newState(),D.propose(D.newState(),[task],window));
 assert.throws(()=>D.validateState({...state,slots:[{id:task.id,start:1e99,end:2e99}]}),/Invalid schedule/);
});
test('AT-23 practice creation is replay-safe, preserving assessment progress and distinguishing objectives',()=>{
 const source={id:'practice-source',name:'Study notes',text:'Photosynthesis produces glucose in plants.'};
 const first=I.addPractice([],source,'Understand',day),assessed=I.assessRecall(first.cards[0],'Photosynthesis produces glucose',day);
 const replay=I.addPractice([assessed],source,'Understand',day);
 assert.equal(replay.added,0);assert.equal(replay.cards[0],assessed);
 assert.equal(I.addPractice(replay.cards,source,'Explain',day).added,1);
});
test('AT-49 document translation review exports the edited text and queues only a current source-linked action',async()=>{
 const state=D.newState(),doc={id:'translation-source',name:'Notes',text:'Original text'};state.docs=[doc];
 const ui=new Workflows();ui.docTranslation={id:'fixture',status:'complete',sourceId:doc.id,original:doc.text,translated:'Generated text',to:'te-IN'};
 const field={value:'Reviewed text'},exports=[],queued=[];
 const oldDocument=globalThis.document,oldConfirm=globalThis.confirm;
 globalThis.document={getElementById:id=>id==='int-dt-reviewed'?field:null};globalThis.confirm=()=>true;
 try{
  const context={state,exportFile:(name,mime,body)=>exports.push(body),queue:r=>queued.push(r)};
  await ui.act('int-dt-download',context);assert.deepEqual(exports,['Reviewed text']);
  await ui.act('int-dt-queue',context);assert.equal(queued[0].sourceRef,doc.id);assert.equal(queued[0].evidence,doc.text);
  state.docs=[{...doc,text:'Changed source'}];await assert.rejects(ui.act('int-dt-queue',context),/source changed/);assert.equal(queued.length,1);
 }finally{globalThis.document=oldDocument;globalThis.confirm=oldConfirm;}
});
test('AT-31 Calendar desktop OAuth uses PKCE, exact state and fixed token endpoint; no secret overwrite',async()=>{
 const request=oauthRequest('fixture.apps.googleusercontent.com','http://127.0.0.1:43210/oauth/callback');
 assert.equal(request.url.origin,'https://accounts.google.com');
 assert.equal(request.url.searchParams.get('code_challenge'),createHash('sha256').update(request.verifier).digest('base64url'));
 assert.equal(request.url.searchParams.get('code_challenge_method'),'S256');assert.equal(request.url.searchParams.get('access_type'),'offline');
 const cb=new URL(request.redirect);cb.searchParams.set('state','wrong');cb.searchParams.set('code','fixture-code');assert.equal(callbackCode(cb,request.state),null);
 cb.searchParams.set('state',request.state);assert.equal(callbackCode(cb,request.state),'fixture-code');
 cb.searchParams.append('state',request.state);assert.equal(callbackCode(cb,request.state),null);
 const token=await exchangeCalendarCode({clientId:'fixture-client',secret:'fixture-secret',request,code:'fixture-code',fetcher:async(url,options)=>{
  assert.equal(url,'https://oauth2.googleapis.com/token');assert.equal(options.redirect,'error');assert.equal(options.body.get('code_verifier'),request.verifier);assert.equal(options.body.get('grant_type'),'authorization_code');
  return Response.json({refresh_token:'fixture-refresh',token_type:'Bearer',scope:'https://www.googleapis.com/auth/calendar.events'});
 }});
 assert.equal(fillBlankRefreshToken('X=unchanged\r\nGOOGLE_OAUTH_REFRESH_TOKEN=\r\n',token),'X=unchanged\r\nGOOGLE_OAUTH_REFRESH_TOKEN=fixture-refresh\r\n');
 assert.throws(()=>fillBlankRefreshToken('GOOGLE_OAUTH_REFRESH_TOKEN=existing',token),/not be overwritten/);
 assert.throws(()=>fillBlankRefreshToken('GOOGLE_OAUTH_REFRESH_TOKEN=\nGOOGLE_OAUTH_REFRESH_TOKEN=',token),/exactly once/);
});
test('AT-08 ready frontier re-evaluates newly unlocked urgent tasks',()=>{
 const prerequisite=D.makeTask('A prerequisite',{duration:20,due:D.atIST(day,'09:30')});
 const low=D.makeTask('C low',{duration:60});
 const urgent=D.makeTask('B urgent',{duration:30,dependsOn:[prerequisite.id],due:D.atIST(day,'10:00')});
 const result=D.schedule([low,urgent,prerequisite],window);
 assert.deepEqual(result.slots.map(s=>s.id),[prerequisite.id,urgent.id,low.id]);
});
test('AT-08 fixed appointment constrains transitive prerequisites before competing high priority work',()=>{
 const prep=D.makeTask('Preparation',{duration:15}),check=D.makeTask('Check',{duration:15,dependsOn:[prep.id]});
 const fixed=D.makeTask('Meeting',{duration:15,dependsOn:[check.id],locked:{start:D.atIST(day,'09:30'),end:D.atIST(day,'09:45')}});
 const competitor=D.makeTask('A priority',{duration:60,priority:3});
 for(const strategy of D.PLAN_POLICIES){
  const p=D.schedule([competitor,fixed,check,prep],window,strategy);
  assert.deepEqual(p.slots.map(s=>s.id),[prep.id,check.id,fixed.id,competitor.id]);assert.equal(p.unscheduled.length,0);
 }
});
test('AT-09/12 baseline rejects stale edited draft and active focus cannot be overwritten',()=>{
 const task=D.makeTask('Task',{duration:20}),state=D.approve(D.newState(),D.propose(D.newState(),[task],window));
 const active=D.startFocus(state,task.id,100);
 assert.throws(()=>D.assertReviewBase(active,state.revision),/Workspace changed/);
 assert.throws(()=>D.propose(active,active.tasks,window),/Pause current focus/);
 assert.equal(D.completionCandidate(active,200).candidate,null);
 const paused=D.pauseFocus(active,200);const revision=D.revise(paused,{availability:window,policy:'priority'});assert.equal(revision.policy,'priority');assert.equal(D.approve(paused,revision).tasks[0].actualMs,100);
});
test('AT-06 manual explicit dates, ambiguous ranges and more than 25 actions fail safely',()=>{
 const t=D.manualExtract('Submit by 2026-12-30 for 20 minutes; read today or tomorrow; revise for 10-20 minutes; file due 2026-02-30',day);
 assert.equal(D.isoDay(t[0].due),'2026-12-30');assert.equal(t[1].due,null);assert.equal(t[2].duration,null);assert.equal(t[3].due,null);
 assert.throws(()=>D.manualExtract(Array.from({length:26},(_,i)=>'Read '+i).join(';'),day),/1-25/);
 assert.throws(()=>D.manualExtract(';;;',day),/1-25/);
});
test('AT-22 regional-script literal source and reviewed receipt digits preserved',()=>{
 const word='\u092a\u0930\u0940\u0915\u094d\u0937\u093e',docs=[{id:'h',name:'Source',page:2,text:word+' details'}];
 assert.equal(D.findEvidence(docs,word)[0].page,2);assert.deepEqual(D.findEvidence([],word),[]);
 const quote='Total INR \u096b\u0966\u0966.\u096b\u0966',r=I.receiptDraft({id:'receipt',name:'Receipt',text:quote});assert.equal(r.paise,50050);assert.equal(r.quote,quote);
});
test('FR-018 weekly expense summary exact IST dates, INR and no private description leakage in speech preview',()=>{
 const expense=(at,paise)=>({at,paise,title:'PRIVATE_DESCRIPTION',category:'Food'});
 const records=[expense(D.atIST('2026-12-22','00:00'),50000),expense(D.atIST(day,'23:59'),20050),expense(D.atIST('2026-12-21','23:59'),99999),expense(D.atIST('2026-12-29','00:00'),10000),expense(undefined,100)];
 const result=I.weeklyExpenses(records,day);assert.deepEqual(result,{from:'2026-12-22',to:day,count:2,paise:70050,undated:1});
 for(const lang of D.LANGS){const text=I.weeklyExpenseText(result,lang);assert.match(text,/700\.50/);assert.doesNotMatch(text,/PRIVATE_DESCRIPTION/);}
 const state=D.newState();state.expenses=records;const ui=new Workflows();const html=ui.render('budget',state,{live:false});
 assert.match(html,/Weekly expense summary/);assert.match(html,/id="finance-summary-consent"/);assert.match(html,/data-action="int-finance-speech" disabled/);
});
test('AT-14 structurally malformed provider audio is rejected as schema error; no retry or charge release',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'aariv-phase4-audio-'));let calls=0;try{
  const p=new Sarvam({env:{SARVAM_API_KEY:'fixture',SARVAM_LIVE_ENABLED:'true',SARVAM_CREDIT_BALANCE_CONFIRMED:'true',SARVAM_DAILY_CALL_LIMIT:'2',SARVAM_SESSION_CALL_LIMIT:'2'},budgetFile:join(dir,'usage.json'),fetcher:async(_url,request)=>{calls++;assert.equal(request.redirect,'error');return Response.json({audios:[Buffer.from('RIFFfake').toString('base64')]});}});
  await assert.rejects(p.speak('s',{raw:'Read',lang:'en-IN'}),e=>e.code==='provider_schema');assert.equal(calls,1);assert.equal(p.status().dailyCalls,1);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('AT-03 short clip WAV refuses trailing bytes and repeated data chunks',()=>{
 const wav=Buffer.alloc(44+8);wav.write('RIFF',0);wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(16000,24);wav.writeUInt32LE(32000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(8,40);
 assert.equal(checkWav(wav),8/32000);
 const trailing=Buffer.concat([wav,Buffer.from([1])]);trailing.writeUInt32LE(trailing.length-8,4);assert.throws(()=>checkWav(trailing));
 const repeated=Buffer.concat([wav,wav.subarray(36)]);repeated.writeUInt32LE(repeated.length-8,4);assert.throws(()=>checkWav(repeated));
});
test('AT-01 comprehensive native disclosure navigation reaches every major homepage section without legacy routing collision',()=>{
 const html=readFileSync('public/landing.html','utf8');const nav=html.match(/<nav id="site-nav"[\s\S]*?<\/nav>/)[0];
 for(const id of ['problem','how-it-works','workspaces','planning','reverse-goals','next-action','documents','learn-recall','audio','family-coordination','expenses','languages','intelligence','integrations','mobile','desktop-preview','scenarios','trust','faq','get-started'])assert.ok(nav.includes('href="#'+id+'"'),id);
 assert.equal((nav.match(/<details class="nav-group">/g)||[]).length,3);assert.match(nav,/href="\/login.html"/);assert.match(nav,/href="\/app"/);
});

test('AT-56 knowledge summary export requires explicit permission, exact review and source revision; no document body exported',async()=>{
 const doc={id:'secret-id',name:'Synthetic',text:'PRIVATE_SOURCE_BODY'};
 const args={summary:'Reviewed summary',attribution:'Synthetic page 1',recipient:'Class group',language:'te-IN',authorized:true};
 assert.throws(()=>I.knowledgeSharePreview(doc,{...args,authorized:false}),/permission/);
 const exact=I.knowledgeSharePreview(doc,args);assert.doesNotMatch(JSON.stringify(exact),/PRIVATE_SOURCE_BODY|secret-id/);assert.equal(exact.scope,'local export only');
 const state=D.newState();state.docs=[doc];const ui=new Workflows(),exports=[];
 const fields={'int-ks-source':{value:doc.id},'int-ks-summary':{value:args.summary},'int-ks-attribution':{value:args.attribution},'int-ks-recipient':{value:args.recipient},'int-ks-language':{value:args.language},'int-ks-rights':{checked:true}};
 const oldDocument=globalThis.document,oldConfirm=globalThis.confirm;globalThis.document={getElementById:k=>fields[k]};globalThis.confirm=()=>true;
 try{const ctx={state,render:()=>{},exportFile:(name,mime,body)=>exports.push({name,mime,body})};
 await ui.act('int-ks-preview',ctx);fields['int-ks-summary'].value='Changed';
 await assert.rejects(ui.act('int-ks-export',ctx),/Preview again/);assert.equal(exports.length,0);
 fields['int-ks-summary'].value=args.summary;
 await ui.act('int-ks-preview',ctx);state.revision++;await assert.rejects(ui.act('int-ks-export',ctx),/Preview again/);
 await ui.act('int-ks-preview',ctx);await ui.act('int-ks-export',ctx);assert.equal(exports.length,1);
 assert.deepEqual(JSON.parse(exports[0].body),exact);
 }finally{globalThis.document=oldDocument;globalThis.confirm=oldConfirm;}
});
test('FR-018 weekly narration cannot dispatch without consent and refuses stale preview',async()=>{
 const state=D.newState(),ui=new Workflows(),field={checked:false};let calls=0;
 const oldDocument=globalThis.document;globalThis.document={getElementById:k=>k==='finance-summary-consent'?field:null};
 try{ui.render('budget',state,{live:false});const ctx={state,render:()=>{},api:async()=>{calls++;throw Error('Unexpected request');}};
 await assert.rejects(ui.act('int-finance-speech',ctx),/Approve sending/);field.checked=true;
 state.expenses=[{at:Date.now(),title:'Synthetic',paise:100,category:'Food'}];
 await assert.rejects(ui.act('int-finance-speech',ctx),/Review the updated/);assert.equal(calls,0);
 const result=I.weeklyExpenses([{at:1e99,paise:100}],day);assert.equal(result.undated,1);
 }finally{globalThis.document=oldDocument;}
});


test('Completion review cannot schedule into elapsed windows and clamps the start to the next minute',()=>{const w=D.windowOf(day,'09:00','12:00');assert.throws(()=>D.completionWindow(w,w.end),/Day ended/);assert.deepEqual(D.completionWindow(w,w.start+61000),{start:w.start+120000,end:w.end});assert.deepEqual(D.completionWindow(w,w.start-1000),w);});

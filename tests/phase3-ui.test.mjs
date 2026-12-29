import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ReviewInputs,keyboardObstructs} from '../public/review-inputs.mjs';
import {Workflows} from '../public/workflows.mjs';
import {localized} from '../public/i18n.mjs';
import {createApp} from '../server.mjs';
import {Sarvam,ApiError} from '../api/sarvam.mjs';
import {Connectors} from '../api/connectors.mjs';
import * as D from '../src/domain.mjs';
import * as I from '../src/intelligence.mjs';
import * as O from '../src/orchestration.mjs';
import {localizedDisplay,localizedError} from '../public/i18n.mjs';
import {CloudWorkspace} from '../public/cloud-client.mjs';
import {BrowserRtc} from '../public/rtc-client.mjs';
import {LiveKitRtc} from '../public/livekit-client.mjs';
import {Conversation} from '../public/conversation.mjs';
import {documentFormat,previewPages} from '../public/document-preview.mjs';
import vm from 'node:vm';
import {CAPTURE_ACCEPT} from '../public/capture-audio.mjs';

test('Draft-only inputs preserve partial text, times and checked prerequisites across a rerender, never across a different review',()=>{
  const cache=new ReviewInputs();
  const control=(id,value,{type='text',group=null,checked=false,within=true}={})=>({id,value,type,checked,matches:()=>true,closest:s=>s==='#review'?(within?{}:null):group});
  cache.remember(control('title-task','Unfinished title ქართულ Telugu'));
  cache.remember(control('plan-start','11:30',{type:'time'}));
  const group={id:'dep-task',closest:()=>({}),querySelectorAll:()=>[a,b]};
  const a=control('','task-one',{type:'checkbox',group,checked:true}),b=control('','task-two',{type:'checkbox',group});
  cache.remember(a);cache.remember(b);cache.remember(control('other','do not capture',{within:false}));
  const title=control('title-task','Original'),time=control('plan-start','09:00',{type:'time'}),outside=control('other','outside',{within:false});a.checked=false;b.checked=true;
  const elements={'title-task':title,'plan-start':time,'dep-task':group,other:outside};cache.restore(id=>elements[id]);
  assert.equal(title.value,'Unfinished title ქართულ Telugu');assert.equal(time.value,'11:30');assert.equal(a.checked,true);assert.equal(b.checked,false);assert.equal(outside.value,'outside');
  cache.clear();title.value='New proposal';a.checked=false;cache.restore(id=>elements[id]);assert.equal(title.value,'New proposal');assert.equal(a.checked,false);
});

test('Virtual keyboard only hides the mobile bar for an actual unzoomed editing viewport obstruction',()=>{
  const sample={editing:true,mobile:true,scale:1,baseline:844,layoutHeight:844,visualHeight:520};assert.equal(keyboardObstructs(sample),true);
  for(const change of [{editing:false},{mobile:false},{scale:1.4},{visualHeight:800},{visualHeight:NaN}])assert.equal(keyboardObstructs({...sample,...change}),false);
  assert.equal(keyboardObstructs({...sample,layoutHeight:520}),true);
});

test('Redesigned real workspace sheet has native dialog semantics, all actual routes, localized labels and a separate public entry',()=>{
  const html=readFileSync('public/index.html','utf8'),js=readFileSync('public/app.mjs','utf8');
  const sheet=html.match(/<dialog[^>]+id="workspace-dialog"[\s\S]*?<\/dialog>/)?.[0];assert.ok(sheet);assert.match(sheet,/aria-labelledby="workspace-title"/);
  assert.deepEqual([...sheet.matchAll(/data-view="([a-z]+)"/g)].map(x=>x[1]).sort(),['budget','capture','family','focus','goals','inbox','knowledge','learning','settings','today']);
  for(const label of [...sheet.matchAll(/data-nav-label="([^"]+)"/g)].map(m=>m[1]).concat(['Close','Back to Aariv','Main navigation','Sign out','Low','Normal','High']))for(const lang of ['hi-IN','te-IN'])assert.notEqual(localized(label,lang),label,label+' '+lang);
  assert.match(js,/sheet\.showModal\(\)/);assert.match(js,/closeWorkspaceSheet\(\);if\(preserveCapture&&view==='capture'/);assert.match(js,/\$\('main'\)\.focus/);assert.match(html,/href="\/"/);
});

test('Real auxiliary renderers use jump destinations, native advanced disclosures, accurate availability and preserved review controls',()=>{
  const state=D.newState();state.docs=[{id:'source1',name:'Synthetic notes',text:'A source for practice.'}];state.tasks=[D.makeTask('Read notes')];const ui=new Workflows();
  for(const lang of ['en-IN','hi-IN','te-IN']){
    state.settings.lang=lang;
    const knowledge=ui.render('knowledge',state),learning=ui.render('learning',state),settings=ui.render('settings',state),budget=ui.render('budget',state);
    for(const [html,id] of [[knowledge,'knowledge-ask'],[learning,'learn-audio'],[settings,'pref-integrations']])assert.match(html,new RegExp('id="'+id+'"'));
    for(const [html,action] of [[knowledge,'int-rag-upload'],[learning,'int-dub-start'],[settings,'int-preview'],[budget,'int-actual-read']])assert.match(html,new RegExp('data-action="'+action+'"[^>]*disabled'));
    assert.match(settings,/data-panel="token-catalog"/);assert.match(settings,/data-action="int-handoff"/);assert.match(knowledge,/data-action="int-answer"/);assert.match(learning,/data-action="int-practice"/);assert.match(budget,/data-action="int-limit"/);
    assert.match(ui.render('family',state),/data-action="int-share"/);assert.match(ui.render('focus',state),/data-action="int-coach"[^>]*disabled/);
  }
  const enabled=ui.render('settings',state,{connectors:{notion:true}});assert.doesNotMatch(enabled,/data-action="int-preview"[^>]*disabled/);
});

test('Actual app workspace templates render in every locale with long user content, unique IDs and working jump targets',()=>{
  // Execute the trusted application source with real domain/UI imports and a minimal
  // no-I/O boot harness. This verifies runtime templates, not browser geometry or events.
  const source=readFileSync('public/app.mjs','utf8');const boot=source.lastIndexOf('setInterval(updateClock,300);');assert.ok(boot>0);
  const setup=source.slice(0,boot).replace(/^import .*;\r?$/gm,'');
  const noop=()=>{};const storage={getItem:()=>null,setItem:()=>{throw Error('Template must not persist');}};
  const context={CAPTURE_ACCEPT,D,I,O,Workflows,localized,localizedDisplay,localizedError,CloudWorkspace,BrowserRtc,LiveKitRtc,Conversation,documentFormat,previewPages,ReviewInputs,keyboardObstructs,
    window:{addEventListener:noop,innerHeight:844},navigator:{},sessionStorage:storage,localStorage:storage,document:{querySelector:()=>({content:'local'}),getElementById:()=>({addEventListener:noop}),addEventListener:noop},structuredClone,Intl,URL,console,fetch:()=>{throw Error('Template must not contact API');}};
  vm.runInNewContext(setup+`\nglobalThis.fixtureRender=(route,fixture,proposal)=>{state=fixture;view=route;reviewTasks=proposal;reviewReason='Captured thought';draft=null;return (route==='today'?onboarding():'')+({today,capture,goals,focus,inbox:inboxPanel,knowledge,learning,family,budget,settings}[route])()+workflows.render(route,state,{live:false,connectors:{}});};`,context);
  for(const language of ['en-IN','hi-IN','te-IN']){
    const state=D.newState();state.settings.lang=language;const task=D.makeTask('Synthetic long title తెలుగు हिन्दी '+ 'important review '.repeat(9),{duration:25});state.tasks=[task];state.docs=[{id:'source-fixture',name:'Sample document',text:'A source-grounded practice example.'}];
    for(const route of ['today','capture','goals','focus','inbox','knowledge','learning','family','budget','settings']){
      const proposal=route==='capture'?[task,D.makeTask('Write summary',{duration:20,dependsOn:[task.id]})]:null;
      const markup=context.fixtureRender(route,state,proposal);assert.ok(markup.length>150,route+' '+language);
      const ids=[...markup.matchAll(/\s+id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'Duplicate ID: '+route+' '+language);
      for(const match of markup.matchAll(/data-jump="([^"]+)"/g))assert.ok(ids.includes(match[1]),'Missing jump target: '+route+' '+match[1]);
      if(route==='capture'){assert.match(markup,/id="review-heading"/);assert.match(markup,/class="prerequisites"/);assert.match(markup,/id="capture-processing"/);assert.match(markup,/id="consent"/);assert.doesNotMatch(markup,/data-action="confirm-plan"/,'Approval unavailable before preview');}
    }
  }
});

test('New controls maintain explicit consent, immediate stale candidate denial, local recording save, no credential fields or changed hosted sign-in endpoint',()=>{
  const js=readFileSync('public/app.mjs','utf8'),login=readFileSync('public/login.mjs','utf8'),html=readFileSync('public/login.html','utf8'),style=readFileSync('public/styles.css','utf8');
  assert.match(js,/fieldset class="prerequisites"/);assert.match(js,/querySelectorAll\('input\[type=checkbox\]:checked'\)/);assert.match(js,/if\(b\)b\.disabled=true;const msg=\$\('review-stale'\)/);
  assert.match(js,/recorded&&!clipBusy\?'':'disabled'/);assert.match(js,/recorded=wav;if\(view==='capture'\)\{listening=null;recorder=null;getRaw\(\);render\(\)/);assert.match(js,/if\(!body\.approvedConsent&&/);assert.match(js,/body:JSON\.stringify\(\{\.\.\.body,consent:true,requestId:crypto\.randomUUID\(\)\}\)/);
  assert.match(html,/id="password" type="password" autocomplete="current-password"/);assert.match(login,/fetch\('\/api\/auth\/login'/);assert.match(login,/location\.replace\('\/app'\)/);assert.match(login,/\$\('password'\)\.value=''/);assert.match(html,/aria-controls="password" aria-pressed="false"/);
  assert.match(style,/safe-area-inset-bottom/);assert.match(style,/prefers-reduced-motion:reduce/);assert.match(style,/data-keyboard-open=true/);assert.doesNotMatch(style,/body\s*\{[^}]*overflow-x\s*:\s*hidden/);
});

test('Safe review HTTP serves all redesigned assets; review session explicitly disables local realtime, provider and connector access',async()=>{
  let external=0,worker=0;const deny=async()=>{external++;throw Error('No provider');};
  const server=createApp({provider:new Sarvam({env:{},fetcher:deny}),connectors:new Connectors({env:{},fetcher:deny}),realtimeChecker:async()=>{worker++;throw new ApiError('local_capture','Disabled in review',503);}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;
  try{
    const root=await fetch(base+'/');assert.match(await root.text(),/id="product-hero"/);assert.equal(root.headers.get('set-cookie'),null);
    const workspace=await fetch(base+'/app');assert.match(await workspace.text(),/id="workspace-dialog"/);assert.match(workspace.headers.get('content-security-policy'),/script-src 'self'/);
    for(const route of ['/styles.css','/app.mjs','/review-inputs.mjs','/capture-audio.mjs','/workflows.mjs','/i18n.mjs','/sw.mjs']){const r=await fetch(base+route);assert.equal(r.status,200,route);assert.ok((await r.text()).length>0);}
    const session=await fetch(base+'/api/session');const {csrf,provider,connectors,localRealtimeAvailable}=await session.json();assert.equal(localRealtimeAvailable,false);assert.equal(provider.mode,'local-only');assert.equal(connectors.notion,false);
    const post=(route,body)=>fetch(base+route,{method:'POST',headers:{'Content-Type':'application/json',origin:base,cookie:session.headers.get('set-cookie').split(';')[0],'x-aariv-csrf':csrf},body:JSON.stringify(body)});
    assert.equal((await post('/api/voice/realtime-status',{action:'read',consent:true})).status,503);assert.equal(worker,1);assert.equal(external,0);
  }finally{await new Promise(resolve=>server.close(resolve));}
});

test('Actual UI handler rejects stale review before DOM reading and clears every temporary workspace artifact on scope reset',async()=>{
 const source=readFileSync('public/app.mjs','utf8'),setup=source.slice(0,source.lastIndexOf('setInterval(updateClock,300);')).replace(/^import .*;\r?$/gm,'');
 const noop=()=>{},node={addEventListener:noop,setAttribute:noop,removeAttribute:noop},storage={getItem:()=>null,setItem:()=>{throw Error('unexpected persistence');}};
 let dispatched=0;
 const ctx={D,I,O,Workflows,localized,localizedDisplay,localizedError,CloudWorkspace,BrowserRtc,LiveKitRtc,Conversation,documentFormat,previewPages,ReviewInputs,keyboardObstructs,window:{addEventListener:noop,innerHeight:844},navigator:{},sessionStorage:storage,localStorage:storage,document:{querySelector:()=>({content:'local'}),getElementById:()=>node,addEventListener:noop},structuredClone,Intl,URL,console,AbortController,DOMException,crypto,clearInterval,fetch:async()=>{dispatched++;return Response.json({ok:true,data:{status:'canceled_locally'},provider:{mode:'local-only'}});}};
 vm.runInNewContext(setup+[
  "globalThis.exercise=async()=>{",
  " state=D.newState();state.revision=2;reviewBase=1;reviewTasks=[D.makeTask('Stale draft')];",
  " let refused=false;try{await act('preview',{dataset:{}});}catch(e){refused=e.message.includes('Workspace changed');}",
  " raw='private transcript';goal='private goal';recorded='clip';pendingExpense={record:{title:'private expense'},base:2};selectedFocus='old';documentJob={id:'old'};reviewEdits.remember({id:'title',value:'private title',type:'text',matches:()=>true,closest:()=>({})});",
  " clearTransientWorkspace();const transientCleared=!raw&&!goal&&!recorded&&!pendingExpense&&!selectedFocus&&!documentJob&&!reviewTasks&&reviewBase===null;",
  " csrf='synthetic-local-session';provider={mode:'local-only'};let denied=false;try{await api('/api/speech/synthesize',{raw:'do not dispatch',cancel:true,approvedConsent:true});}catch(e){denied=e.message.includes('locked');}",
  " const result=await api('/api/documents/poll',{id:'existing-job',cancel:true,approvedConsent:true});return {refused,transientCleared,denied,status:result.status};",
  "}"].join('\n'),ctx);
 const result=await ctx.exercise();assert.equal(result.refused,true);assert.equal(result.transientCleared,true);assert.equal(result.denied,true);assert.equal(result.status,'canceled_locally');assert.equal(dispatched,1);
});

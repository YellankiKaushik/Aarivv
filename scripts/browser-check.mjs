// Opt-in real Chromium UI checks with a temporary, isolated profile, no live provider calls.
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,writeFile,rm,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {createApp} from '../server.mjs';
import {Sarvam} from '../api/sarvam.mjs';
import {Connectors} from '../api/connectors.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const binary=process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profile=await mkdtemp(join(tmpdir(),'aariv-browser-'));
const extractionFixture=process.env.AARIV_BROWSER_EXTRACTION_FIXTURE==='1';let fixtureCalls=0;
const testSource='Read notes for 20 minutes; Write summary for 30 minutes';
const fixtureProvider=new Sarvam(extractionFixture?{env:{SARVAM_API_KEY:'synthetic-browser-fixture',SARVAM_LIVE_ENABLED:'true',SARVAM_CREDIT_BALANCE_CONFIRMED:'true',SARVAM_DAILY_CALL_LIMIT:'2',SARVAM_SESSION_CALL_LIMIT:'2'},budgetFile:join(profile,'fixture-usage.json'),fetcher:async(url,req)=>{
  assert.equal(url,'https://api.sarvam.ai/v2/chat/completions');const body=JSON.parse(req.body);assert.equal(body.reasoning_effort,'none');assert.equal(JSON.parse(body.messages[1].content).raw,testSource);fixtureCalls++;
  if(fixtureCalls===1)return Response.json({model:'sarvam-105b',choices:[{finish_reason:'length',message:{content:null,reasoning_content:'synthetic fixture'}}],usage:{prompt_tokens:227,completion_tokens:1400,total_tokens:1627}});
  assert.equal(fixtureCalls,2);return Response.json({model:'sarvam-105b',choices:[{finish_reason:'stop',message:{content:JSON.stringify({tasks:[{title:'Read notes',quote:'Read notes for 20 minutes',minutes:20,deadline:null,priority:2,dependencies:[]},{title:'Write summary',quote:'Write summary for 30 minutes',minutes:30,deadline:null,priority:2,dependencies:[0]}],clarifications:[]})}}]});
}}:{env:{}});
const server=createApp({provider:fixtureProvider,connectors:new Connectors({env:{}})});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url=`http://127.0.0.1:${server.address().port}`;
let browser,ws;
try{
  browser=spawn(binary,['--headless=new','--disable-gpu','--no-first-run','--disable-background-networking','--disable-component-update','--disable-sync','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{stdio:['ignore','ignore','pipe'],windowsHide:true});
  let launchError='',chromeError='';browser.on('error',e=>{launchError=e.code||'spawn error';});browser.stderr?.on('data',d=>{chromeError=(chromeError+d.toString()).slice(-1000);});let port;
  for(let i=0;i<40;i++){try{port=(await readFile(join(profile,'DevToolsActivePort'),'utf8')).split(/\r?\n/)[0];if(port)break;}catch{}if(browser.exitCode!==null)break;await sleep(250);}
  if(!port)throw Error(`Chromium did not expose a debug port in the isolated profile (exit=${browser.exitCode}, launch=${launchError||'none'}${chromeError?', diagnostic='+chromeError.trim().replaceAll(profile,'<test-profile>'):''}).`);
  const pages=await (await fetch(`http://127.0.0.1:${port}/json/list`,{signal:AbortSignal.timeout(5000)})).json();
  const target=pages.find(p=>p.type==='page');assert.ok(target,'Browser page unavailable');ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true});});
  let id=0;const pending=new Map(),errors=[];ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const {r,j,t}=pending.get(m.id);clearTimeout(t);pending.delete(m.id);m.error?j(Error(m.error.message)):r(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);});
  const cdp=(method,params={})=>new Promise((r,j)=>{const i=++id;const t=setTimeout(()=>{pending.delete(i);j(Error('CDP timeout: '+method));},method==='Page.navigate'?20000:6000);pending.set(i,{r,j,t});ws.send(JSON.stringify({id:i,method,params}));});
  const js=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error('UI script failed: '+r.exceptionDetails.text);return r.result.value;};
  await cdp('Runtime.enable');await cdp('Page.enable');let relayPaused=0,relayFailed=0;const relay=process.env.AARIV_BROWSER_RELAY==='1';
  if(relay){
    // Only the isolated test app origin is relayed across the restricted process boundary.
    // No public requests, no live vendors, and no arbitrary navigation are permitted.
    ws.addEventListener('message',async e=>{const m=JSON.parse(e.data);if(m.method!=='Fetch.requestPaused')return;relayPaused++;const {requestId,request}=m.params;try{if(new URL(request.url).origin!==url){await cdp('Fetch.failRequest',{requestId,errorReason:'BlockedByClient'});return;}const headers={...request.headers};for(const k of Object.keys(headers))if(['host','content-length','connection','accept-encoding'].includes(k.toLowerCase()))delete headers[k];const response=await fetch(request.url,{method:request.method,headers,body:request.postData,redirect:'manual',signal:AbortSignal.timeout(3000)});const responseHeaders=[...response.headers].filter(([name])=>!['content-encoding','content-length','transfer-encoding','connection'].includes(name)).map(([name,value])=>({name,value}));await cdp('Fetch.fulfillRequest',{requestId,responseCode:response.status,responseHeaders,body:Buffer.from(await response.arrayBuffer()).toString('base64')});}catch{relayFailed++;try{await cdp('Fetch.failRequest',{requestId,errorReason:'Failed'});}catch{}}});
    await cdp('Fetch.enable',{patterns:[{urlPattern:'*'}]});
  }
  // Start the desktop journey with an explicit desktop viewport, not the
  // platform-dependent headless default (which can be below the mobile breakpoint).
  await cdp('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});
  try{await cdp('Page.navigate',{url});}catch(e){throw Error(e.message+'; loopback relay='+relay+' intercepted='+relayPaused+' failed='+relayFailed);}
  await cdp('Page.bringToFront');
  await cdp('Emulation.setFocusEmulationEnabled',{enabled:true});
  for(let i=0;i<30&&!await js(`Boolean(document.querySelector('[data-action="to-capture"]'))`);i++)await sleep(150);
  const click=async(action,attribute='data-action')=>{const result=await js(`(()=>{const nodes=[...document.querySelectorAll('[${attribute}="${action}"]')],e=nodes.find(x=>x.getClientRects().length>0&&getComputedStyle(x).visibility==='visible'&&!x.disabled);if(!e)return {clicked:false,viewport:innerWidth,view:location.hash,candidates:nodes.map(x=>({visible:!!x.getClientRects().length,disabled:!!x.disabled}))};e.click();return {clicked:true}})()`);assert.equal(result.clicked,true,action+' '+JSON.stringify(result));await sleep(80);};
  // Chromium native button activation uses its full keyboard event, including
  // the character generated by Enter (CR). A keyDown with empty text can
  // report focus without generating the native click. Require trusted events.
  const keyboardNavigate=async(view,key='Enter')=>{
    const focused=await js(`(()=>{const e=[...document.querySelectorAll('button[data-view="${view}"]')].find(x=>x.getClientRects().length>0&&getComputedStyle(x).visibility==='visible'&&!x.disabled);if(!e)return false;window.__aarivKeyEvents=[];window.__aarivKeyListener=event=>{if(event.type==='click'||event.key==='Enter'||event.key===' ')window.__aarivKeyEvents.push({type:event.type,key:event.key||null,view:event.target.closest?.('[data-view]')?.dataset.view||null,trusted:event.isTrusted,defaultPrevented:event.defaultPrevented})};for(const type of ['keydown','keypress','keyup','click'])document.addEventListener(type,window.__aarivKeyListener,true);e.focus();return document.activeElement===e&&document.hasFocus()})()`);
    assert.equal(focused,true,'Keyboard focus on '+view);
    const enter=key==='Enter',code=enter?'Enter':'Space',vk=enter?13:32,text=enter?'\r':' ';
    await cdp('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk,text,unmodifiedText:text});
    await cdp('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk});
    const receipt=await js(`(()=>{const trace=window.__aarivKeyEvents;for(const type of ['keydown','keypress','keyup','click'])document.removeEventListener(type,window.__aarivKeyListener,true);delete window.__aarivKeyEvents;delete window.__aarivKeyListener;return {route:location.hash,active:document.activeElement.id,trace}})()`);
    assert.ok(receipt.trace.some(x=>x.type==='keydown'&&x.trusted&&x.view===view),'Native keydown '+JSON.stringify(receipt));
    assert.ok(receipt.trace.some(x=>x.type==='click'&&x.trusted&&x.view===view),'Native button activation '+JSON.stringify(receipt));
    assert.equal(receipt.route,'#'+view,'Keyboard focus navigation '+JSON.stringify(receipt));
    assert.equal(receipt.active,'main','Focus moves to main after navigation '+JSON.stringify(receipt));
  };
  const fill=async(id,value)=>js(`(()=>{const e=document.getElementById(${JSON.stringify(id)});if(!e)throw Error('Missing field');e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
  const contains=async text=>assert.ok(await js(`document.body.innerText.includes(${JSON.stringify(text)})`),text);
  const screenshots=[];const captureShot=async label=>{if(process.env.AARIV_CAPTURE_SCREENSHOTS!=='1')return;const dir='.aariv-data/verification';await mkdir(dir,{recursive:true});const path=join(dir,'browser-local-synthetic-'+label+'-'+randomUUID()+'.png');const shot=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(path,Buffer.from(shot.data,'base64'),{flag:'wx'});screenshots.push(path);};
  if(extractionFixture){
    const waitFor=async(expression,label)=>{for(let i=0;i<40;i++){if(await js(expression))return;await sleep(100);}assert.fail(label);};
    await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await click('capture','data-view');await fill('raw',testSource);
    await waitFor('Boolean(document.querySelector("[data-action=ai-draft]:not(:disabled)"))','Fixture AI control enabled');
    const consent=()=>js("document.getElementById('consent').checked=true");
    await consent();await click('ai-draft');
    await waitFor("Boolean(document.querySelector('#notice .error'))",'Schema rejection is visible');
    assert.equal(fixtureCalls,1);assert.equal(await js("document.getElementById('raw').value"),testSource,'Failed extraction preserves original capture');
    assert.ok(!await js("Boolean(document.querySelector('#review'))"),'Rejected response must not open a task review');
    await sleep(200);assert.equal(fixtureCalls,1,'No automatic retry');
    await consent();await click('ai-draft');await waitFor("Boolean(document.querySelector('#review'))",'Valid response opens review');
    await contains('Read notes');await contains('Write summary');await captureShot('mobile-review');
    await fill('plan-start','10:00');await fill('plan-end','13:00');await click('preview');await contains('Candidate timeline');await click('confirm-plan');await contains('Plan confirmed');
    await click('settings','data-view');await keyboardNavigate('focus',' ');
    await click('start-focus');await click('complete');await contains('Completion replan');await click('preview');await click('confirm-plan');await contains('Plan confirmed');
    assert.equal(fixtureCalls,2);assert.deepEqual(errors,[]);await captureShot('mobile-replan');console.log(JSON.stringify({status:'pass',screenshots,scope:'actual Chromium 390px synthetic-provider extraction failure/review/retry/focus/replan',fixtureRequests:2,liveProviderCalls:0,transport:relay?'CDP relay of local HTTP only':'direct loopback'}));
  }else{
  await contains('Aariv');await captureShot('desktop-today');await click('capture','data-view');await fill('raw','Read notes for 20 minutes; Write summary for 30 minutes');await click('manual-draft');await fill('plan-start','10:00');await fill('plan-end','13:00');await click('preview');await contains('Candidate timeline');await click('confirm-plan');await contains('Plan confirmed');await keyboardNavigate('focus');await click('start-focus');await click('complete');await contains('Completion replan');await click('preview');await click('confirm-plan');await contains('Plan confirmed');await click('knowledge','data-view');await fill('doc-name','Browser source');await fill('doc-text','Light travels quickly.\nA photon carries energy.');await click('save-doc');await fill('int-question','photon energy');await click('int-answer');await contains('A photon carries energy.');await click('int-queue-evidence');await click('inbox','data-view');await contains('Suggested actions');await js(`document.querySelector('[data-contribution]').checked=true`);await click('review-contributions');await contains('Shared action review');await click('reject');await click('learning','data-view');await js(`document.querySelector('#int-source').selectedIndex=1`);await fill('int-objective','Learn physics');await click('int-practice');await contains('Recall the key point');await click('today','data-view');await contains('Reminders');const dismissed=await js("(()=>{const e=document.querySelector('[data-action=dismiss-reminder][data-id^=recall]');if(!e)return false;const id=e.dataset.id;e.click();return id})()");assert.ok(dismissed,'Due recall shown');await sleep(100);assert.ok(await js("!Array.from(document.querySelectorAll('[data-action=dismiss-reminder]')).some(e=>e.dataset.id==="+JSON.stringify(dismissed)+")"));await click('settings','data-view');await click('family','data-view');assert.ok(await js("document.querySelector('[data-action=transliterate]').disabled&&document.querySelector('[data-action=detect-language]').disabled"));await click('settings','data-view');await click('knowledge','data-view');assert.ok(await js("document.querySelector('[data-action=int-rank]').disabled"));
  await click('budget','data-view');await fill('expense-title','Lunch');await fill('expense-amount','50.25');await click('review-expense');await click('confirm-expense');await fill('int-limit','100');await click('int-limit');await contains('Lunch');await contains('remaining');
  for(const width of [320,390,768]){await cdp('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true});await sleep(150);for(const view of ['today','capture','goals','inbox','settings','focus','knowledge','learning','family','budget']){if(['focus','knowledge','learning','family','budget'].includes(view))await click('settings','data-view');if(view==='focus')await keyboardNavigate('focus',width===390?' ':'Enter');else await click(view,'data-view');assert.ok(await js('document.documentElement.scrollWidth <= innerWidth+2'),'Horizontal page overflow: '+view+' width '+width);assert.equal(await js('document.querySelectorAll(".bottom-nav button").length'),5);assert.ok(await js('document.querySelector(".bottom-nav").getBoundingClientRect().height>0'));}}
  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await click('today','data-view');await captureShot('mobile-today');assert.ok(await js('document.querySelector(".next").getBoundingClientRect().top < document.querySelector(".voice-home").getBoundingClientRect().top'));await click('type-instead');assert.equal(await js('document.activeElement.id'),'raw');
  // Real browser denied permission and original, silent 1-second test WAV. No provider call.
  await cdp('Browser.setPermission',{permission:{name:'microphone'},setting:'denied',origin:url});await click('record');for(let i=0;i<20&&!await js('Boolean(document.querySelector("#notice .error"))');i++)await sleep(150);assert.ok(await js('Boolean(document.querySelector("#notice .error"))'),'Microphone denial must recover');
  const fixture=Buffer.alloc(44+32000);fixture.write('RIFF');fixture.writeUInt32LE(fixture.length-8,4);fixture.write('WAVEfmt ',8);fixture.writeUInt32LE(16,16);fixture.writeUInt16LE(1,20);fixture.writeUInt16LE(1,22);fixture.writeUInt32LE(16000,24);fixture.writeUInt32LE(32000,28);fixture.writeUInt16LE(2,32);fixture.writeUInt16LE(16,34);fixture.write('data',36);fixture.writeUInt32LE(32000,40);
  const fixturePath=join(profile,'original-test.wav');await writeFile(fixturePath,fixture);await cdp('DOM.enable');const root=(await cdp('DOM.getDocument')).root.nodeId;const nodeId=(await cdp('DOM.querySelector',{nodeId:root,selector:'#capture-wav'})).nodeId;assert.ok(nodeId);await cdp('DOM.setFileInputFiles',{nodeId,files:[fixturePath]});for(let i=0;i<20&&!await js('document.querySelector("#record-status")?.textContent==="Clip ready"');i++)await sleep(150);await contains('Clip ready');assert.ok(await js('document.querySelector("#transcribe").disabled'));await cdp('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:profile});await click('save-record');let saved;for(let i=0;i<30;i++){try{saved=await readFile(join(profile,'aariv-voice-note.wav'));break;}catch{await sleep(100);}}assert.deepEqual(saved,fixture,'Local WAV download preserves the selected clip exactly');await click('discard-record');
  await click('settings','data-view');await fill('settings-lang','hi-IN');await click('save-settings');await js(`document.documentElement.lang==='hi-IN'`);assert.equal(await js('document.documentElement.lang'),'hi-IN');await fill('settings-lang','te-IN');await click('save-settings');assert.equal(await js('document.documentElement.lang'),'te-IN');await fill('settings-lang','en-IN');await click('save-settings');await cdp('Page.reload');await sleep(700);await click('settings','data-view');await click('knowledge','data-view');await contains('Browser source');assert.deepEqual(errors,[]);console.log(JSON.stringify({status:'pass',screenshots,browser:'Chromium headless isolated profile',transport:relay?'CDP relay of local HTTP only':'direct loopback',widths:[320,390,768],journeys:['capture','review','focus','replan','knowledge','grounded evidence','shared inbox review/reject','Hindi/Telugu language selection','adaptive practice','expense confirmation','budget limit','ten mobile views','five bottom tabs','type-first fallback','denied microphone','local WAV decoding','next-action first','reload persistence','recall reminder dismissal','locked text and semantic search buttons'],providerCalls:0}));
  }
}finally{ws?.close();browser?.kill();await new Promise(r=>server.close(r));await sleep(700);try{await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:100});}catch{console.error('Temporary isolated browser profile cleanup incomplete.');}}

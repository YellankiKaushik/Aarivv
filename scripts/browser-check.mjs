// Opt-in real Chromium UI checks with a temporary, isolated profile, no provider calls.
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {createApp} from '../server.mjs';
import {Sarvam} from '../api/sarvam.mjs';
import {Connectors} from '../api/connectors.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const binary=process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profile=await mkdtemp(join(tmpdir(),'aariv-browser-'));
const server=createApp({provider:new Sarvam({env:{}}),connectors:new Connectors({env:{}})});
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
  const cdp=(method,params={})=>new Promise((r,j)=>{const i=++id;const t=setTimeout(()=>{pending.delete(i);j(Error('CDP timeout: '+method));},6000);pending.set(i,{r,j,t});ws.send(JSON.stringify({id:i,method,params}));});
  const js=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error('UI script failed: '+r.exceptionDetails.text);return r.result.value;};
  await cdp('Runtime.enable');await cdp('Page.enable');const relay=process.env.AARIV_BROWSER_RELAY==='1';
  if(relay){
    // Only the isolated test app origin is relayed across the restricted process boundary.
    // No public requests, no live vendors, and no arbitrary navigation are permitted.
    ws.addEventListener('message',async e=>{const m=JSON.parse(e.data);if(m.method!=='Fetch.requestPaused')return;const {requestId,request}=m.params;try{if(new URL(request.url).origin!==url){await cdp('Fetch.failRequest',{requestId,errorReason:'BlockedByClient'});return;}const headers={...request.headers};for(const k of Object.keys(headers))if(['host','content-length','connection','accept-encoding'].includes(k.toLowerCase()))delete headers[k];const response=await fetch(request.url,{method:request.method,headers,body:request.postData,redirect:'manual',signal:AbortSignal.timeout(3000)});const responseHeaders=[...response.headers].filter(([name])=>!['content-encoding','content-length','transfer-encoding','connection'].includes(name)).map(([name,value])=>({name,value}));await cdp('Fetch.fulfillRequest',{requestId,responseCode:response.status,responseHeaders,body:Buffer.from(await response.arrayBuffer()).toString('base64')});}catch{try{await cdp('Fetch.failRequest',{requestId,errorReason:'Failed'});}catch{}}});
    await cdp('Fetch.enable',{patterns:[{urlPattern:'*'}]});
  }
  await cdp('Page.navigate',{url});
  for(let i=0;i<30&&!await js(`Boolean(document.querySelector('[data-action="to-capture"]'))`);i++)await sleep(150);
  const click=async(action,attribute='data-action')=>{assert.equal(await js(`Boolean(document.querySelector('[${attribute}="${action}"]')?.click()===undefined&&document.querySelector('[${attribute}="${action}"]'))`),true,action);await sleep(80);};
  const fill=async(id,value)=>js(`(()=>{const e=document.getElementById(${JSON.stringify(id)});if(!e)throw Error('Missing field');e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
  const contains=async text=>assert.ok(await js(`document.body.innerText.includes(${JSON.stringify(text)})`),text);
  await contains('Aariv');await click('capture','data-view');await fill('raw','Read notes for 20 minutes; Write summary for 30 minutes');await click('manual-draft');await fill('plan-start','10:00');await fill('plan-end','13:00');await click('preview');await contains('Candidate timeline');await click('confirm-plan');await contains('Plan confirmed');await click('focus','data-view');await click('start-focus');await click('complete');await contains('Completion replan');await click('preview');await click('confirm-plan');await contains('Plan confirmed');await click('knowledge','data-view');await fill('doc-name','Browser source');await fill('doc-text','Light travels quickly.\nA photon carries energy.');await click('save-doc');await fill('int-question','photon energy');await click('int-answer');await contains('A photon carries energy.');await click('learning','data-view');await js(`document.querySelector('#int-source').selectedIndex=1`);await fill('int-objective','Learn physics');await click('int-practice');await contains('Recall the key point');
  await click('budget','data-view');await fill('expense-title','Lunch');await fill('expense-amount','50.25');await click('review-expense');await click('confirm-expense');await fill('int-limit','100');await click('int-limit');await contains('Lunch');await contains('remaining');
  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(150);for(const view of ['today','capture','goals','focus','knowledge','learning','family','budget','settings']){await click(view,'data-view');assert.ok(await js('document.documentElement.scrollWidth <= innerWidth+2'),`Horizontal page overflow: ${view}`);}
  await cdp('Page.reload');await sleep(700);await click('knowledge','data-view');await contains('Browser source');assert.deepEqual(errors,[]);console.log(JSON.stringify({status:'pass',browser:'Chromium headless isolated profile',transport:relay?'CDP relay of local HTTP only':'direct loopback',widths:[390],journeys:['capture','review','focus','replan','knowledge','grounded evidence','adaptive practice','expense confirmation','budget limit','nine mobile views','reload persistence'],providerCalls:0}));
}finally{ws?.close();browser?.kill();await new Promise(r=>server.close(r));await sleep(700);try{await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:100});}catch{console.error('Temporary isolated browser profile cleanup incomplete.');}}

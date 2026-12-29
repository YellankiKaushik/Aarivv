// Focused localhost browser acceptance: isolated profile, no external provider access.
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {createApp} from '../server.mjs';
import {Sarvam} from '../api/sarvam.mjs';
import {Connectors} from '../api/connectors.mjs';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const binary=process.env.CHROME_PATH||['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe','C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'].find(existsSync);
if(!binary)throw Error('Chrome/Edge not found; set CHROME_PATH temporarily.');
const profile=await mkdtemp(join(tmpdir(),'aariv-landing-'));
let externalCalls=0;const deny=async()=>{externalCalls++;throw Error('External requests forbidden in public review');};
const server=createApp({provider:new Sarvam({env:{},fetcher:deny}),connectors:new Connectors({env:{},fetcher:deny})});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port,relay=process.argv.includes('--relay');
let browser,ws;let relayed=0;const shots=[],errors=[],requests=[];
try{
 browser=spawn(binary,['--headless=new','--disable-gpu','--no-first-run','--disable-background-networking','--disable-component-update','--disable-sync','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe'],windowsHide:true});
 let port,launchError='';browser.on('error',e=>launchError=e.code||'spawn failed');browser.stderr.resume();
 for(let i=0;i<40;i++){try{port=(await readFile(join(profile,'DevToolsActivePort'),'utf8')).split(/\r?\n/)[0];if(port)break;}catch{}if(browser.exitCode!==null)break;await wait(250);}
 if(!port)throw Error('Chromium debug port unavailable: '+(launchError||browser.exitCode||'timeout'));
 const tabs=await (await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(5000)})).json();
 const tab=tabs.find(x=>x.type==='page');assert.ok(tab);
 ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true});});
 let n=0;const pending=new Map();
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);else if(m.method==='Network.requestWillBeSent'){const u=new URL(m.params.request.url);if(u.origin===origin)requests.push(u.pathname);else if(/^https?:/.test(u.protocol))requests.push('external');}});
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++n,timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout: '+method+'; relayed='+relayed));},method==='Page.navigate'?16000:6000);pending.set(id,{timer,resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 const js=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error('Browser evaluation failed: '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text)+'; expression='+expression.slice(0,200));return r.result.value;};
 const until=async(expression,msg)=>{for(let i=0;i<40;i++){if(await js(expression))return;await wait(120);}throw Error(msg);};
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Network.enable');await cdp('Emulation.setFocusEmulationEnabled',{enabled:true});
 if(relay){
  ws.addEventListener('message',async e=>{const m=JSON.parse(e.data);if(m.method!=='Fetch.requestPaused')return;const {requestId,request}=m.params;try{if(new URL(request.url).origin!==origin){await cdp('Fetch.failRequest',{requestId,errorReason:'BlockedByClient'});return;}relayed++;const headers={...request.headers};for(const k of Object.keys(headers))if(['host','content-length','connection','accept-encoding'].includes(k.toLowerCase()))delete headers[k];const r=await fetch(request.url,{method:request.method,headers,body:request.postData,redirect:'manual',signal:AbortSignal.timeout(3000)});await cdp('Fetch.fulfillRequest',{requestId,responseCode:r.status,responseHeaders:[...r.headers].filter(([k])=>!['content-length','content-encoding','transfer-encoding','connection'].includes(k)).map(([name,value])=>({name,value})),body:Buffer.from(await r.arrayBuffer()).toString('base64')});}catch{await cdp('Fetch.failRequest',{requestId,errorReason:'Failed'}).catch(()=>{});}});
  await cdp('Fetch.enable',{patterns:[{urlPattern:'*'}]});
 }
 const dims=async(width,height,mobile)=>cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});
 const click=async(sel)=>{assert.equal(await js('(()=>{const e=document.querySelector('+JSON.stringify(sel)+');if(!e||e.disabled||!e.getClientRects().length)return false;e.click();return true})()'),true,'Click '+sel);};
 const shot=async(name)=>{const dir='.aariv-data/verification';await mkdir(dir,{recursive:true});const path=join(dir,'landing-local-'+name+'-'+randomUUID()+'.png');const s=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(path,Buffer.from(s.data,'base64'),{flag:'wx'});shots.push(path);};
 await dims(1440,900,false);
 await cdp('Page.navigate',{url:origin+'/'});await until('document.documentElement.classList.contains("js-enabled")','Landing not rendered');
 await until('Array.from(document.querySelectorAll("#product-hero img")).every(i=>i.complete&&i.naturalWidth>0)','Hero images not loaded');await shot('desktop');
 const noOverflow=async width=>assert.ok(await js('document.documentElement.scrollWidth<=innerWidth+2'),'Horizontal overflow at '+width);
 await noOverflow(1440);
 assert.equal(await js('document.querySelector(".hero h1").textContent.includes("Your day")'),true);
 await click('[data-language="hi-IN"]');assert.equal(await js('document.querySelector(".sample-quote").lang'),'hi-IN');
 await click('[data-language="te-IN"]');assert.equal(await js('document.querySelector(".sample-quote").lang'),'te-IN');
 await click('[data-language="en-IN"]');await click('#demo-next');await click('#demo-next');await click('#demo-next');
 assert.equal(await js('document.querySelectorAll(".demo-review-row input").length'),3);
 await js('(()=>{const e=document.querySelector("#sample-duration-0");e.value="0";e.dispatchEvent(new Event("input",{bubbles:true}));})()');await click('#demo-next');assert.equal(await js('document.querySelector("#demo-count").textContent'),'4 of 7');
 await js('(()=>{const e=document.querySelector("#sample-duration-0");e.value="25";e.dispatchEvent(new Event("input",{bubbles:true}));})()');await click('#demo-next');assert.equal(await js('document.querySelector("#demo-count").textContent'),'5 of 7');assert.ok(await js('document.querySelector(".demo-timeline-row").textContent.includes("25 min")'));
 await js('document.querySelector("#how-it-works").scrollIntoView({behavior:"instant"})');await shot('desktop-demo');
 await click('#demo-next');await click('#demo-next');assert.ok(await js('document.querySelector(".done-line").textContent.includes("completed")'));assert.ok(await js('Boolean(document.querySelector(".unscheduled"))'));await click('#demo-next');assert.ok(await js('document.querySelector("#demo-preview").textContent.includes("approved for this page only")'));
 await click('[data-step="3"]');await click('#demo-next');assert.ok(await js('document.querySelector(\'[data-step="6"]\').disabled'),'Revisiting review invalidates later demo stages');await click('#demo-next');await click('#demo-next');await click('#demo-next');await click('#demo-next');assert.equal(await js('document.querySelector("#demo-count").textContent'),'1 of 7');
 const faq=await js('(()=>{const e=document.querySelector("#faq summary");e.focus();return document.activeElement===e})()');assert.ok(faq);
 await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r',unmodifiedText:'\r'});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});assert.ok(await js('document.querySelector("#faq details").open'),'Native keyboard FAQ activation');
 for(const width of [320,390,768]){await dims(width,844,true);await wait(100);await noOverflow(width);}
 await dims(390,844,true);await js('window.scrollTo({top:0,behavior:"instant"})');await shot('mobile');
 await click('#nav-toggle');assert.equal(await js('document.querySelector("#nav-toggle").getAttribute("aria-expanded")'),'true');
 await click('#site-nav details:first-of-type summary');assert.equal(await js('document.querySelector("#site-nav details:first-of-type").open'),true);await noOverflow(390);
 await js('document.querySelector("#site-nav details:first-of-type summary").focus()');await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});assert.equal(await js('document.querySelector("#site-nav details:first-of-type").open'),false);
 await click('#site-nav details:first-of-type summary');await click('#site-nav a[href="#documents"]');await until('location.hash==="#documents"&&document.activeElement.id==="documents"','Document navigation/focus failed');assert.equal(await js('document.querySelector("#nav-toggle").getAttribute("aria-expanded")'),'false');
 await js('window.scrollTo({top:0,behavior:"instant"})');await click('#nav-toggle');await click('#site-nav a[href="#how-it-works"]');assert.equal(await js('document.querySelector("#nav-toggle").getAttribute("aria-expanded")'),'false');await js('document.querySelector("#how-it-works").scrollIntoView({behavior:"instant"})');await shot('mobile-demo');
 assert.ok(!requests.some(x=>x.startsWith('/api/')||x==='external'),'Public landing must not request API or external services');
 assert.equal(await js('document.cookie'),'');
 await cdp('Page.navigate',{url:origin+'/#focus'});await until('location.pathname==="/app"&&location.hash==="#focus"&&Boolean(document.querySelector(".shell:not([hidden])"))','Legacy hash route failed');
 await noOverflow(390);await cdp('Page.navigate',{url:origin+'/login.html'});await until('location.pathname==="/app"&&Boolean(document.querySelector(".shell:not([hidden])"))','Local sign-in alias failed');
 assert.deepEqual(errors,[]);assert.equal(externalCalls,0);
 console.log(JSON.stringify({status:'pass',widths:[1440,768,390,320],checks:['seven-step demo','duration validation and actual schedule','completion/replan','English/Hindi/Telugu sample','mobile navigation','native keyboard FAQ','no public API requests','workspace/legacy/sign-in routing','no browser errors'],screenshots:shots,liveProviderCalls:0,relay},null,2));
}finally{ws?.close();browser?.kill();await new Promise(r=>server.close(r));await wait(400);try{await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:100});}catch{console.error('Isolated browser test profile cleanup incomplete.');}}

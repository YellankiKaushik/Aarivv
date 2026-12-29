import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createApp} from '../server.mjs';
import {Sarvam} from '../api/sarvam.mjs';
import {Connectors} from '../api/connectors.mjs';
import {sampleProposal,approveSample,completeSample,approveSampleReplan,legacyWorkspacePath,validDurations,SAMPLE_COPY} from '../public/landing-demo.mjs';
test('Public demo uses the actual canonical scheduler and respects dependency, approval and shortened availability',()=>{
 for(const language of Object.keys(SAMPLE_COPY)){
  const sample=sampleProposal(language);
  assert.deepEqual(sample.draft.slots.map(x=>x.id),['sample-notes','sample-summary','sample-call']);
  assert.equal(sample.state.tasks.length,0);
  const accepted=approveSample(sample);assert.equal(accepted.tasks.length,3);
  const completed=completeSample(accepted);assert.equal(completed.state.tasks[0].status,'completed');
  assert.equal(accepted.tasks[0].status,'pending');
  assert.deepEqual(completed.candidate.slots.map(x=>x.id),['sample-summary']);
  assert.deepEqual(completed.candidate.unscheduled.map(x=>x.id),['sample-call']);
  assert.equal(completed.state.revision,2);const final=approveSampleReplan(completed);
  assert.equal(final.revision,3);assert.equal(final.tasks[0].status,'completed');
  assert.equal(final.slots[0].start,completed.completedAt);assert.equal(final.unscheduled[0].id,'sample-call');
 }
});
test('Sample duration review changes the schedule, rejects unsafe/invalid input, and does not modify default example',()=>{
 const changed=sampleProposal('en-IN',[25,15,10]);assert.equal(changed.draft.slots[0].end-changed.draft.slots[0].start,25*60000);assert.equal(changed.draft.slots[1].start,changed.draft.slots[0].end);
 assert.equal(sampleProposal().draft.tasks[0].duration,20);
 for(const durations of [[0,20,10],[5,46,10],[5,6.5,10],['20',30,10],[20,30],[]]){assert.equal(validDurations(durations),false);assert.throws(()=>sampleProposal('en-IN',durations));}
 assert.throws(()=>sampleProposal('invalid-language'));
});
test('All original workspace hashes migrate safely and landing anchors never redirect',()=>{
 for(const hash of ['today','capture','goals','inbox','focus','knowledge','learning','family','budget','settings'])assert.equal(legacyWorkspacePath('#'+hash),'/app#'+hash);
 for(const hash of ['#how-it-works','#workspaces','#scenarios','#faq','#trust','#reverse-goals','#next-action','#learn-recall','#family-coordination','#https://bad.example','#%74oday','#today?x'])assert.equal(legacyWorkspacePath(hash),null);
});
test('Landing sections, sample disclosures, local app CTAs and media are all deliberate and self-contained',()=>{
 const html=readFileSync('public/landing.html','utf8'),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length);
 for(const id of ['product-hero','problem','how-it-works','workspaces','planning','reverse-goals','next-action','documents','learn-recall','audio','family-coordination','expenses','languages','intelligence','integrations','mobile','scenarios','trust','faq','final-heading'])assert.ok(ids.includes(id),id);
 for(const m of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(m[1]),m[1]);
 assert.equal([...html.matchAll(/data-step="\d+"/g)].length,7);
 assert.match(html,/no recording or AI request/i);assert.match(html,/no microphone|never requests microphone/i);
 assert.match(html,/Synthetic fixture/i);assert.match(html,/Original AI-generated lifestyle illustration/);
 assert.match(html,/href="\/app"/);assert.match(html,/href="\/login.html"/);
 assert.doesNotMatch(html,/<script[^>]+src="\/app\.mjs"/);
 for(const file of ['public/landing.mjs','public/landing-demo.mjs'])assert.doesNotMatch(readFileSync(file,'utf8'),/\bfetch\s*\(|\b(localStorage|sessionStorage|getUserMedia|WebSocket|XMLHttpRequest)\b/);
 const manifest=JSON.parse(readFileSync('public/manifest.webmanifest','utf8'));assert.equal(manifest.start_url,'/app');assert.equal(manifest.id,'/');
 assert.match(readFileSync('public/landing.css','utf8'),/prefers-reduced-motion/);
 assert.match(readFileSync('public/login.mjs','utf8'),/location\.replace\('\/app'\)/);
});
test('Actual HTTP root and workspace routes remain separate; public sample creates no session or provider request',async()=>{
 let calls=0;const deny=async()=>{calls++;throw Error('External provider called');};const server=createApp({provider:new Sarvam({env:{},fetcher:deny}),connectors:new Connectors({env:{},fetcher:deny})});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 try{
  for(const path of ['/','/index.html']){const r=await fetch(base+path);assert.equal(r.status,200);assert.equal(r.headers.get('set-cookie'),null);assert.match(r.headers.get('content-security-policy'),/script-src 'self'/);assert.match(await r.text(),/id="product-hero"/);}
  for(const path of ['/app','/app/','/app.html']){const r=await fetch(base+path);assert.equal(r.status,200);const body=await r.text();assert.match(body,/name="aariv-runtime" content="local"/);assert.match(body,/id="view"/);}
  const login=await fetch(base+'/login.html',{redirect:'manual'});assert.equal(login.status,302);assert.equal(login.headers.get('location'),'/app');
  for(const asset of ['/landing.css','/landing.mjs','/landing-demo.mjs','/src/domain.mjs','/showcase/today.png','/showcase/review.png','/showcase/desktop.png','/showcase/everyday.png','/manifest.webmanifest','/sw.mjs']){const r=await fetch(base+asset);assert.equal(r.status,200,asset);assert.ok((await r.arrayBuffer()).byteLength>0,asset);}
  for(const path of ['/.env','/.aariv-data/verification/activation.json','/docs/guides/CREDENTIALS.md','/server.mjs'])assert.equal((await fetch(base+path)).status,404,path);
  assert.equal((await fetch(base+'/api/plan/extract',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"consent":true}'})).status,403);
  assert.equal(calls,0);
 }finally{await new Promise(r=>server.close(r));}
});

// Local release gate. Actual HTTP server, no provider calls or real credentials.
import assert from 'node:assert/strict';
import {createApp} from '../server.mjs';
import {Sarvam} from '../api/sarvam.mjs';
import {Connectors} from '../api/connectors.mjs';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {readDocsContract} from './docs-contract.mjs';
let externalRequests=0;const deny=async()=>{externalRequests++;throw Error('Release check must never contact a provider');};
const server=createApp({provider:new Sarvam({env:{},fetcher:deny}),connectors:new Connectors({env:{},fetcher:deny})});
await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
const url=`http://127.0.0.1:${server.address().port}`;const checks=[];
async function request(path,opts){return fetch(url+path,{signal:AbortSignal.timeout(3000),...opts});}
try{
  const start=performance.now();const health=await request('/api/health');assert.equal(health.status,200);const h=await health.json();assert.equal(h.paidProbe,false);assert.equal(h.mode,'local');checks.push('actual loopback health');const healthMs=performance.now()-start;
  for(const path of ['/','/app','/landing.css','/landing.mjs','/landing-demo.mjs','/styles.css','/app.mjs','/review-inputs.mjs','/capture-audio.mjs','/rtc-client.mjs','/livekit-client.mjs','/conversation.mjs','/document-preview.mjs','/workflows.mjs','/i18n.mjs','/domain.mjs','/intelligence.mjs','/orchestration.mjs','/src/domain.mjs','/src/intelligence.mjs','/src/podcast-audio.mjs','/manifest.webmanifest','/icon.svg','/sw.mjs','/icon-192.png','/icon-512.png','/licenses/Hazlo-MIT.txt','/licenses/Sarvam-Cookbook-Apache-2.0.txt']){const r=await request(path);assert.equal(r.status,200,path);assert.match(r.headers.get('content-security-policy'),/frame-ancestors 'none'/);assert.equal(r.headers.get('x-content-type-options'),'nosniff');const b=await r.text();assert.ok(b.length>0,path);assert.ok(!/sk-[A-Za-z0-9]{30,}|SARVAM_API_KEY\s*=/.test(b),path);}checks.push('27 static paths and CSP/no credential patterns');
  for(const p of ['/.env','/.env.livekit','/.aariv-data/usage.json','/docs/STATUS.md','/api/sarvam.mjs','/server.mjs','/integrations/aariv_bridge.py','/docs/release/STATUS.md'])assert.equal((await request(p)).status,404,p);checks.push('8 private/source paths denied');
  const session=await request('/api/session');const cookie=session.headers.get('set-cookie');assert.match(cookie,/HttpOnly/);assert.match(cookie,/SameSite=Strict/);const {csrf,provider,connectors}=await session.json();assert.equal(provider.mode,'local-only');assert.equal(provider.keyConfigured,false);assert.equal(connectors.voiceAgents,false);assert.equal((await request('/api/session',{headers:{'sec-fetch-site':'cross-site'}})).status,403);checks.push('safe session cookie and cross-site session denial');
  const post=(path,body,origin=url,token=csrf)=>request(path,{method:'POST',headers:{cookie:cookie.split(';')[0],origin,'x-aariv-csrf':token,'content-type':'application/json'},body:JSON.stringify(body)});
  assert.equal((await post('/api/models/catalog',{consent:true},'http://example.test')).status,403);assert.equal((await post('/api/models/catalog',{consent:false})).status,403);assert.equal((await post('/api/models/catalog',{consent:true,requestId:randomUUID()})).status,503);assert.equal((await post('/api/learning/dub-start',{consent:true})).status,503);assert.equal((await post('/api/integrations/voice-agent-status',{consent:true})).status,503);checks.push('consent/origin and provider/connector off gates');
  const id=randomUUID();assert.equal((await post('/api/models/catalog',{consent:true,requestId:id})).status,503);assert.equal((await post('/api/models/catalog',{consent:true,requestId:id})).status,409);checks.push('duplicate ID denied');assert.equal(externalRequests,0);
  const {contract,scope:specEvidence}=readDocsContract();const sourceSha256=contract.sourceHashes.v3;
  console.log(JSON.stringify({status:'pass',scope:'local release configuration only',checks,healthMs:Number(healthMs.toFixed(3)),externalRequests,sourceSha256,specEvidence,publicDeployment:false,browserAcceptance:false},null,2));
}finally{await new Promise(r=>server.close(r));}

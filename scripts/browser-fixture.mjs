// Test-only loopback HTTP fixture. Never import this into production routes.
import http from 'node:http';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {join,resolve,relative,isAbsolute} from 'node:path';
import {tmpdir} from 'node:os';
import {createApp} from '../server.mjs';
import {Sarvam,ApiError} from '../api/sarvam.mjs';
import {Connectors} from '../api/connectors.mjs';
export const testSource='Read notes for 20 minutes; Write summary for 30 minutes';
const staticFixture=Object.freeze({'/__test/login':{path:'public/login.html',type:'text/html; charset=utf-8'},'/login.mjs':{path:'public/login.mjs',type:'text/javascript; charset=utf-8'}});
export function createBrowserFixture({profile,extractionFixture=false}={}){
 if(typeof profile!=='string'||!isAbsolute(profile))throw Error('Fixture requires an isolated absolute profile path.');
 let fixtureCalls=0,loginFixtureCalls=0,unexpectedExternalCalls=0;
 const deny=async()=>{unexpectedExternalCalls++;throw Error('External calls disabled during browser review');};
 const provider=new Sarvam(extractionFixture?{env:{SARVAM_API_KEY:'synthetic-browser-fixture',SARVAM_LIVE_ENABLED:'true',SARVAM_CREDIT_BALANCE_CONFIRMED:'true',SARVAM_DAILY_CALL_LIMIT:'2',SARVAM_SESSION_CALL_LIMIT:'2'},budgetFile:join(profile,'fixture-usage.json'),fetcher:async(url,req)=>{
  assert.equal(url,'https://api.sarvam.ai/v2/chat/completions');const body=JSON.parse(req.body);assert.equal(body.reasoning_effort,'none');assert.equal(JSON.parse(body.messages[1].content).raw,testSource);fixtureCalls++;
  if(fixtureCalls===1)return Response.json({model:'sarvam-105b',choices:[{finish_reason:'length',message:{content:null,reasoning_content:'synthetic fixture'}}],usage:{prompt_tokens:227,completion_tokens:1400,total_tokens:1627}});
  assert.equal(fixtureCalls,2);return Response.json({model:'sarvam-105b',choices:[{finish_reason:'stop',message:{content:JSON.stringify({tasks:[{title:'Read notes',quote:'Read notes for 20 minutes',minutes:20,deadline:null,priority:2,dependencies:[]},{title:'Write summary',quote:'Write summary for 30 minutes',minutes:30,deadline:null,priority:2,dependencies:[0]}],clarifications:[]})}}]});
 }}:{env:{},fetcher:deny});
 const localApp=createApp({provider,connectors:new Connectors({env:{},fetcher:deny}),realtimeChecker:async()=>{throw new ApiError('local_capture','Realtime operator disabled in review.',503);}});
 const status=()=>({extractionFixture,fixtureCalls,loginFixtureCalls,unexpectedExternalCalls,liveProviderCalls:0});
 const server=http.createServer(async(req,res)=>{
  const asset=req.method==='GET'&&Object.hasOwn(staticFixture,req.url)?staticFixture[req.url]:null;
  if(asset){try{const bytes=await readFile(new URL('../'+asset.path,import.meta.url));res.writeHead(200,{'content-type':asset.type,'cache-control':'no-store','x-content-type-options':'nosniff','content-security-policy':"default-src 'self'; script-src 'self'; style-src 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'"});return res.end(bytes);}catch{res.writeHead(500,{'cache-control':'no-store'});return res.end('Fixture asset unavailable');}}
  if(req.method==='GET'&&req.url==='/__test/status'){res.writeHead(200,{'content-type':'application/json','cache-control':'no-store'});return res.end(JSON.stringify(status()));}
  if(req.method==='POST'&&req.url==='/api/auth/login'){loginFixtureCalls++;req.resume();res.writeHead(401,{'content-type':'application/json','cache-control':'no-store'});return res.end(JSON.stringify({ok:false,error:{code:'authentication'}}));}
  localApp.emit('request',req,res);
 });
 return {server,status};
}
// Optional dedicated fixture for an actual-browser manual check when the isolated
// Chromium launcher is blocked. New temporary profile; no .env, Supabase or live API.
if(process.argv[1]&&resolve(process.argv[1])===resolve(import.meta.filename)){
 const mode=process.argv[2];if(!['--login','--extraction'].includes(mode))throw Error('Choose --login or --extraction (local synthetic only).');
 const parent=resolve(tmpdir()),profile=await mkdtemp(join(parent,'aariv-manual-fixture-'));const rel=relative(parent,resolve(profile));assert.ok(!isAbsolute(rel)&&!rel.startsWith('..')&&/^aariv-manual-fixture-[^\\/]+$/.test(rel));
 const {server}=createBrowserFixture({profile,extractionFixture:mode==='--extraction'});await new Promise((r,j)=>{server.once('error',j);server.listen(0,'127.0.0.1',r);});
 console.log(JSON.stringify({mode,base:`http://127.0.0.1:${server.address().port}`,paidCalls:0}));
 let closing=false;const close=async()=>{if(closing)return;closing=true;await new Promise(r=>server.close(r));await rm(profile,{recursive:true,force:true});};process.once('SIGINT',()=>void close());process.once('SIGTERM',()=>void close());
}

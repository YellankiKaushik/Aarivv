import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {previewOrigin,hostedPreflight,verifyHosted} from '../scripts/verify-protected-preview.mjs';
import {checkVerifiedSmoke} from '../scripts/verify-core-preflight.mjs';
import {makeTask} from '../src/domain.mjs';

test('Core evidence gate requires valid normalized task and all six smoke checks, not just HTTP 200',()=>{
 const r={model:'sarvam-105b',mode:'sarvam',tasks:[makeTask('Read',{duration:10,source:'Read for 10 minutes.'})]};
 const e={profile:'smoke',status:'schema-valid',taskCount:1,model:'sarvam-105b',trace:[{model:'sarvam-105b',reportedModel:'sarvam-105b',operation:'/v2/chat/completions',status:'success',httpStatus:200,providerId:'fixture',usage:{prompt_tokens:330,completion_tokens:45,total_tokens:375},elapsedMs:262,extraction:{stage:'validated',reason:'ok',finishReason:'stop'}}],smokeExpectation:{singleTask:true,duration10:true,deadlineUnknown:true,noDependencies:true,quotedDuration:true,titleMatches:true}};
 assert.equal(checkVerifiedSmoke(e,r),true);assert.equal(checkVerifiedSmoke({...e,status:'failed'},r),false);assert.equal(checkVerifiedSmoke(e,{...r,tasks:[makeTask('Read',{duration:11,source:'Read for 10 minutes.'})]}),false);
});
test('Hosted verifier restricts destination to exact Aarivv preview and requires unsigned workspace denial',async()=>{
 const url='https://aarivv-preview-example.vercel.app';assert.equal(previewOrigin(url),url);
 for(const wrong of ['https://aarivv.vercel.app','https://aarivv-fake.vercel.app:9999','https://aarivv-fake.vercel.app/path','https://external.example','http://aarivv-test.vercel.app'])assert.equal(previewOrigin(wrong),null);
 const calls=[];assert.equal(await hostedPreflight(url,'fixture-bypass',async(u,opts)=>{calls.push(u);assert.equal(opts.headers['x-vercel-protection-bypass'],'fixture-bypass');return u.endsWith('/health')?Response.json({ok:true,app:'Aariv',mode:'cloud',configured:true,paidProbe:false}):new Response('{}',{status:401});}),true);assert.equal(calls.length,2);
});
test('Hosted synthetic lifecycle creates only unpaid members, verifies child and cleans exact marked accounts with cascade checks (fixture)',async()=>{
 const users=new Map(),deleted=[],members=[],journals=[];const run=randomUUID();
 const admin={call:async(path,opts={})=>{
  if(path==='/auth/v1/admin/users'&&opts.method==='POST'){const u={...opts.body,id:randomUUID()};delete u.password;users.set(u.id,u);return {ok:true,data:u};}
  if(path==='/rest/v1/aariv_members'&&opts.method==='POST'){members.push(opts.body);return {ok:true};}
  if(path.startsWith('/auth/v1/admin/users/')){const id=path.split('/').at(-1);if(opts.method==='DELETE'){assert.equal(users.get(id).app_metadata.aariv_preview_run,run);users.delete(id);deleted.push(id);return {ok:true};}return users.has(id)?{ok:true,data:users.get(id)}:{ok:false,status:404};}
  assert.match(path,/^\/rest\/v1\/aariv_/);assert.ok(deleted.some(id=>path.includes(id)));return {ok:true,data:[]};
 }};
 const r=await verifyHosted({admin,run,preflight:async()=>true,verify:async accounts=>{assert.equal(accounts.length,2);assert.ok(accounts.every(x=>x.password.length>32));assert.notEqual(accounts[0].id,accounts[1].id);return true;},checkpoint:async x=>journals.push(structuredClone(x))});
 assert.equal(r.status,'verified');assert.equal(r.cleanup,'confirmed');assert.equal(deleted.length,2);assert.equal(users.size,0);assert.ok(members.every(x=>x.paid_enabled===false&&x.external_enabled===false));assert.ok(journals.every(x=>!JSON.stringify(x).includes('password')));
});
test('Failed hosted preflight creates no synthetic account',async()=>{let calls=0;const r=await verifyHosted({admin:{call:async()=>{calls++;throw Error('unexpected');}},preflight:async()=>false,verify:async()=>false,checkpoint:async()=>{}});assert.equal(r.status,'failed');assert.equal(calls,0);});

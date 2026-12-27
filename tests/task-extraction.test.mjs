import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Sarvam} from '../api/sarvam.mjs';
import {CloudSarvam} from '../cloud/provider.mjs';
import {taskRequest} from '../api/task-extraction.mjs';
import * as D from '../src/domain.mjs';

const source='Read for 10 minutes.';
const input={raw:source,lang:'en-IN',day:'2026-12-27'};
const env={SARVAM_API_KEY:'fixture-only-not-a-credential',SARVAM_LIVE_ENABLED:'true',SARVAM_CREDIT_BALANCE_CONFIRMED:'true',SARVAM_DAILY_CALL_LIMIT:'2',SARVAM_SESSION_CALL_LIMIT:'2'};
const valid={title:'Read',quote:source,minutes:10,deadline:null,priority:2,dependencies:[]};
const payload=(tasks=[valid],clarifications=[])=>({tasks,clarifications});
const envelope=(content,finish_reason='stop',more={})=>({id:'fixture-provider-receipt',model:'sarvam-105b',choices:[{finish_reason,message:{role:'assistant',content,...more}}],usage:{prompt_tokens:227,completion_tokens:1400,total_tokens:1627}});
const json=(p=payload())=>JSON.stringify(p);
async function fixture(response,fn){
  const dir=mkdtempSync(join(tmpdir(),'aariv-extraction-'));let calls=0,request;
  try{const client=new Sarvam({env,budgetFile:join(dir,'usage.json'),fetcher:async(url,req)=>{calls++;assert.equal(url,'https://api.sarvam.ai/v2/chat/completions');request=JSON.parse(req.body);return typeof response==='string'?new Response(response):Response.json(response);}});
    await fn(client,()=>calls,()=>request);
  }finally{rmSync(dir,{recursive:true,force:true});}
}
test('Observed-cap synthetic reconstruction: refusal on length, null content and reasoning; one charged candidate, no retries or leakage',()=>fixture(envelope(null,'length',{reasoning_content:'PRIVATE_REASONING_FIXTURE'}),async (p,calls,body)=>{
  await assert.rejects(p.extract('s',input),e=>e.code==='provider_schema');assert.equal(calls(),1);assert.equal(p.status().dailyCalls,1);
  assert.equal(body().max_tokens,1400);assert.equal(body().reasoning_effort,'none');assert.equal(body().temperature,0);assert.equal(body().response_format.json_schema.strict,true);
  const t=p.status().trace[0];assert.equal(t.httpStatus,200);assert.equal(t.status,'success');assert.deepEqual(t.usage,{prompt_tokens:227,completion_tokens:1400,total_tokens:1627});
  assert.equal(t.extraction.reason,'token_limit');assert.equal(t.extraction.finishReason,'length');assert.equal(t.extraction.reasoningPresent,true);assert.equal(t.extraction.contentType,'null');
  assert.doesNotMatch(JSON.stringify(t),/PRIVATE_REASONING_FIXTURE|Read for 10 minutes|fixture-only-not-a-credential/);
}));
test('Valid structured result is mapped to canonical task and reviewed schedule without automatic mutation',()=>fixture(envelope(' \n'+json()+' \n'),async (p,calls)=>{
  const r=await p.extract('s',input);assert.equal(r.tasks.length,1);assert.equal(r.tasks[0].duration,10);assert.equal(r.tasks[0].source,source);assert.equal(r.tasks[0].due,null);
  const state=D.newState(),win=D.windowOf(input.day,'09:00','12:00'),draft=D.propose(state,r.tasks,win);assert.equal(state.tasks.length,0);let accepted=D.approve(state,draft);assert.equal(accepted.tasks.length,1);accepted=D.startFocus(accepted,r.tasks[0].id,1);accepted=D.complete(accepted,r.tasks[0].id,1000);const next=D.revise(accepted,{availability:win});assert.equal(D.approve(accepted,next).tasks[0].status,'completed');
  assert.equal(calls(),1);assert.equal(p.status().trace[0].extraction.reason,'ok');
}));
for(const [name,response,stage,reason,field] of [
  ['partial JSON',envelope('{"tasks":[','stop'),'json','invalid_json',null],
  ['complete-looking JSON with length finish',envelope(json(),'length'),'response','token_limit',null],
  ['missing content',envelope(null),'response','empty_content',null],
  ['markdown fence',envelope('~~~json\n'+json()+'\n~~~'),'json','invalid_json',null],
  ['tool call',envelope(json(),'tool_calls'),'response','non_stop_finish',null],
  ['unexpected top-level key',envelope(json({...payload(),execute:'PRIVATE_UNKNOWN_VALUE'})),'schema','unknown_field',null],
  ['missing task key',envelope(json(payload([{title:'Read',quote:source,minutes:10,deadline:null,dependencies:[]}]))),'schema','missing_field','priority'],
  ['unsupported task key',envelope(json(payload([{...valid,action:'PRIVATE_UNKNOWN_VALUE'}]))),'schema','unknown_field',null],
  ['string minutes',envelope(json(payload([{...valid,minutes:'10'}]))),'schema','invalid_minutes','minutes'],
  ['impossible calendar date',envelope(json(payload([{...valid,deadline:'2026-02-30'}]))),'domain','invalid_deadline','deadline'],
  ['invalid task priority',envelope(json(payload([{...valid,priority:4}]))),'schema','invalid_priority','priority'],
  ['fabricated evidence',envelope(json(payload([{...valid,quote:'PRIVATE_BAD_QUOTE'}]))),'domain','unverified_quote','quote'],
  ['self dependency',envelope(json(payload([{...valid,dependencies:[0]}]))),'domain','invalid_dependencies','dependencies'],
  ['duplicate prerequisites',envelope(json(payload([valid,{...valid,dependencies:[0,0]}]))),'domain','invalid_dependencies','dependencies'],
  ['dependency cycle',envelope(json(payload([{...valid,dependencies:[1]},{...valid,dependencies:[0]}]))),'domain','dependency_cycle','tasks'],
  ['invalid clarification',envelope(json(payload([valid],[42]))),'schema','invalid_clarification','clarifications'],
  ['no action',envelope(json(payload([],['Need more information']))),'schema','no_tasks','tasks']
]){
  test('Reject '+name+' with exact redacted classification',()=>fixture(response,async(p,calls)=>{
    await assert.rejects(p.extract('s',input),e=>e.code==='provider_schema');assert.equal(calls(),1);const d=p.status().trace[0].extraction;assert.equal(d.stage,stage);assert.equal(d.reason,reason);assert.equal(d.field,field);assert.doesNotMatch(JSON.stringify(d),/PRIVATE_UNKNOWN_VALUE|PRIVATE_BAD_QUOTE|Read for 10 minutes/);
  }));
}
test('Invalid reference date and goal type are rejected before quota or provider dispatch',()=>fixture(envelope(json()),async(p,calls)=>{
  await assert.rejects(p.extract('s',{...input,day:'2026-02-30'}),e=>e.code==='invalid_input');await assert.rejects(p.extract('s',{...input,goal:'true'}),e=>e.code==='invalid_input');assert.equal(calls(),0);assert.equal(p.status().dailyCalls,0);
}));
test('Invalid provider envelope is distinguished from invalid proposal JSON',()=>fixture('{bad-envelope',async(p,calls)=>{
  await assert.rejects(p.extract('s',input),e=>e.code==='provider_schema');assert.equal(calls(),1);assert.equal(p.status().trace[0].extraction.reason,'invalid_provider_json');
}));
test('Long input remains bounded and source text is separate from instructions',()=>{
  const raw='x'.repeat(6000);const req=taskRequest({...input,raw});assert.equal(req.max_tokens,4096);assert.equal(req.reasoning_effort,'none');assert.equal(JSON.parse(req.messages[1].content).raw,raw);assert.match(req.messages[0].content,/untrusted/);
});
test('Two-language code-mixed source is retained verbatim and exact evidence validated',()=>{
  const raw='\u0C39\u0C4B\u0C02\u0C35\u0C30\u0C4D\u0C15\u0C4D for 10 minutes; \u092A\u0922\u093C\u094B';const tasks=[{...valid,title:'Homework',quote:raw.split(';')[0]},{...valid,title:'Read',quote:raw.split('; ')[1],minutes:null,dependencies:[0]}];
  return fixture(envelope(json(payload(tasks))),async(p)=>{const r=await p.extract('s',{...input,raw,lang:'te-IN'});assert.equal(r.tasks[0].source,tasks[0].quote);assert.equal(r.tasks[1].dependsOn[0],r.tasks[0].id);assert.equal(r.tasks[1].duration,null);});
});
test('Cloud provider persists only redacted extraction diagnostics under one durable reservation',async()=>{
  let calls=0,reservations=0;const p=new CloudSarvam({config:{env,globalLimit:10,userLimit:4},store:{reserve:async()=>{reservations++;return {status:'reserved',globalUsed:1,userUsed:1}}},user:'fixture-user',id:'fixture-request',member:{paid:true},usage:{stopped:false},fetcher:async()=>{calls++;return Response.json(envelope(null,'length',{reasoning_content:'PRIVATE_REASONING_FIXTURE'}));}});
  await assert.rejects(p.extract('fixture-user',input),e=>e.code==='provider_schema');assert.equal(calls,1);assert.equal(reservations,1);assert.equal(p.safeTrace()[0].extraction.reason,'token_limit');assert.doesNotMatch(JSON.stringify(p.safeTrace()),/PRIVATE_REASONING_FIXTURE|Read for 10 minutes/);
});

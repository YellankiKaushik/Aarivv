import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readdir,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID,randomBytes,createHmac} from 'node:crypto';
import {runActivation,verifyLiveKit,verifyNotion,verifySarvamCatalog,inspectSchema,makeAdmin} from '../scripts/verify-services.mjs';
import {patchPrivateEnv} from '../scripts/activate-private-env.mjs';

const env={SUPABASE_URL:'https://fixture.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_'+ 'a'.repeat(35),SUPABASE_SECRET_KEY:'sb_secret_'+'b'.repeat(35),AARIV_SESSION_HMAC:'c'.repeat(48),SARVAM_API_KEY:'fixture-sarvam-key',NOTION_API_KEY:'fixture-notion-key',NOTION_DATA_SOURCE_ID:'11111111-1111-4111-8111-111111111111',NOTION_TITLE_PROPERTY:'Task',LIVEKIT_URL:'wss://fixture.livekit.cloud',LIVEKIT_API_KEY:'fixture_key',LIVEKIT_API_SECRET:'d'.repeat(40)};
const json=(x,status=200)=>new Response(JSON.stringify(x),{status,headers:{'Content-Type':'application/json'}}),empty=status=>new Response(null,{status});
test('private activation edits only the exact allowed flag and preserves original credential bytes',()=>{const original='SARVAM_API_KEY="private-value"\r\nNOTION_ENABLED=false\r\nSUPABASE_SECRET_KEY=private-value-two\r\n';assert.equal(patchPrivateEnv(original,'NOTION_ENABLED','true'),original.replace('NOTION_ENABLED=false','NOTION_ENABLED=true'));assert.throws(()=>patchPrivateEnv(original+'NOTION_ENABLED=false\r\n','NOTION_ENABLED','true'),/Duplicate/);assert.throws(()=>patchPrivateEnv(original,'SARVAM_API_KEY','other'));assert.throws(()=>patchPrivateEnv(original+'AARIV_EXTERNAL_OWNER_ID=11111111-1111-4111-8111-111111111111\r\n','AARIV_EXTERNAL_OWNER_ID','22222222-2222-4222-8222-222222222222'),/Existing/);});
test('read-only providers target only documented narrow endpoints; no Sarvam key sent to public catalog',async()=>{
 assert.equal((await verifyNotion(env,async(url,o)=>{assert.equal(url,'https://api.notion.com/v1/data_sources/'+env.NOTION_DATA_SOURCE_ID);assert.equal(o.method,'GET');assert.equal(o.headers.Authorization,'Bearer '+env.NOTION_API_KEY);return json({object:'data_source',id:env.NOTION_DATA_SOURCE_ID,properties:{Task:{type:'title'}}});})).status,'PASS');
 assert.equal((await verifyLiveKit(env,async(url,o)=>{assert.equal(url,'https://fixture.livekit.cloud/twirp/livekit.RoomService/ListRooms');const [h,p,s]=o.headers.Authorization.slice(7).split('.');assert.equal(s,createHmac('sha256',env.LIVEKIT_API_SECRET).update(h+'.'+p).digest('base64url'));assert.deepEqual(JSON.parse(Buffer.from(p,'base64url')).video,{roomList:true});assert.match(JSON.parse(o.body).names[0],/^aariv-check-/);return json({rooms:[]});})).status,'PASS');
 assert.equal((await verifySarvamCatalog(env,async(url,o)=>{assert.equal(url,'https://api.sarvam.ai/v2/models');assert.equal(o.headers['api-subscription-key'],undefined);assert.equal(o.method,'GET');return json({data:[]});})).status,'PASS');
});

function fixture({migration003=true,createUncertain=false}={}){
 const users=new Map(),members=new Map(),sessions=new Map(),tokens=new Map(),states=new Map(),shares=new Map(),leases=new Map(),requests=new Map(),jobs=new Map(),deleted=[],calls=[];
 const rpc=(n,p)=>{const u=p.p_user,k=u+'|'+p.p_id;
  switch(n){case 'aariv_state_read':return states.get(u)||{snapshot:null,version:0};case 'aariv_family_list':return [];case 'aariv_rag_receipts':return [];case 'aariv_realtime_status':return {status:'idle'};
  case 'aariv_login_admit':return true;case 'aariv_open_session':sessions.set(p.p_hash,u);return members.has(u);case 'aariv_member':return sessions.get(p.p_hash)===u?{enabled:true,paid:false,external:false}:null;case 'aariv_close_session':sessions.delete(p.p_hash);return null;case 'aariv_worker_revoke':case 'aariv_realtime_cancel':return true;
  case 'aariv_state_save':{const w=states.get(u);if((w?.version||0)!==p.p_version)return {status:'conflict'};const version=p.p_version+1;states.set(u,{snapshot:p.p_snapshot,version});return {status:'saved',version};}
  case 'aariv_usage':return {stopped:true,globalLimit:6,userLimit:4,globalUsed:0,userUsed:0,trace:[]};case 'aariv_family_create':shares.set(p.p_id,{sender:u,recipient:p.p_recipient,payload:p.p_payload});return true;case 'aariv_family_get':{const s=shares.get(p.p_id);return s?.recipient===u?s.payload:null;}case 'aariv_family_revoke':shares.delete(p.p_id);return true;
  case 'aariv_begin':if(requests.has(k))return {status:'duplicate'};if(leases.has(u))return {status:'busy'};requests.set(k,1);leases.set(u,p.p_id);return {status:'admitted',jobs:jobs.get(u)||{}};
  case 'aariv_reserve':return {status:'disabled'};case 'aariv_finish':if(leases.get(u)!==p.p_id)return false;leases.delete(u);jobs.set(u,p.p_jobs);return true;case 'aariv_worker_arm':case 'aariv_realtime_arm':return false;
  default:throw Error('Unexpected RPC '+n);}
 };
 const fetcher=async(raw,o)=>{const url=new URL(raw),path=url.pathname,p=o.body===undefined?null:JSON.parse(o.body),isService=o.headers.apikey===env.SUPABASE_SECRET_KEY;calls.push({path,method:o.method});
  if(url.hostname==='api.notion.com')return json({object:'data_source',id:env.NOTION_DATA_SOURCE_ID,properties:{Task:{type:'title'}}});if(url.hostname==='fixture.livekit.cloud')return json({rooms:[]});if(url.hostname==='api.sarvam.ai')return json({data:[]});assert.equal(url.origin,env.SUPABASE_URL);
  if(path==='/auth/v1/admin/users'&&o.method==='POST'){assert.ok(isService&&p.email_confirm&&p.app_metadata.aariv_activation_run);assert.match(p.email,/^aariv-check-.*@example\.com$/);const u={id:randomUUID(),email:p.email,app_metadata:p.app_metadata,password:p.password};users.set(u.id,u);if(createUncertain)throw new TypeError('fixture lost response');return json({id:u.id,email:u.email,app_metadata:u.app_metadata});}
  if(path.startsWith('/auth/v1/admin/users/')){assert.ok(isService);const id=path.split('/').at(-1),u=users.get(id);if(!u)return json({code:'user_not_found'},404);if(o.method==='DELETE'){assert.equal(p.should_soft_delete,false);users.delete(id);members.delete(id);states.delete(id);jobs.delete(id);deleted.push(id);return json({});}return json({id:u.id,email:u.email,app_metadata:u.app_metadata});}
  if(path==='/auth/v1/token'){assert.equal(o.headers.apikey,env.SUPABASE_PUBLISHABLE_KEY);const u=[...users.values()].find(x=>x.email===p.email&&x.password===p.password);assert.ok(u);const token=randomBytes(48).toString('hex');tokens.set(token,u.id);return json({user:{id:u.id},access_token:token,expires_in:3600});}
  if(path==='/auth/v1/user'){const id=tokens.get(o.headers.Authorization.slice(7));return id?json({id}):json({},401);}
  if(o.method==='HEAD')return empty(isService?200:403);
  if(path.startsWith('/rest/v1/rpc/')){if(!isService)return json({code:'42501'},403);const n=path.split('/').at(-1);if(n==='aariv_rag_receipts'&&!migration003)return json({code:'PGRST202'},404);return json(rpc(n,p));}
  if(path==='/rest/v1/aariv_members'&&o.method==='POST'){assert.deepEqual({enabled:p.enabled,paid:p.paid_enabled,external:p.external_enabled},{enabled:true,paid:false,external:false});members.set(p.user_id,p);return empty(201);}
  if(path==='/rest/v1/aariv_external_receipts'&&o.method==='POST'){assert.ok(members.has(p.user_id)&&p.service==='ragflow-upload');return migration003?empty(201):json({code:'23514'},400);}
  if(path==='/rest/v1/aariv_login_rate'&&o.method==='DELETE'){assert.ok(url.searchParams.get('bucket').startsWith('eq.'));return empty(204);}
  if(path.startsWith('/rest/v1/')&&o.method==='GET'){assert.ok(isService&&url.searchParams.has('user_id')||path==='/rest/v1/aariv_family_shares');return json([]);}
  throw Error('Unexpected fixture route '+path);
 };return {fetcher,users,deleted,calls};
}
test('actual handler plus fixture REST admin: creates only synthetic users, authenticates, isolates, denies paid quotas, cleans both users',async()=>{
 const f=fixture(),dir=await mkdtemp(join(tmpdir(),'aariv-activation-'));try{const r=await runActivation(env,{fetcher:f.fetcher,synthetic:true,dir});assert.equal(r.passed,true,JSON.stringify(r.checks));assert.equal(r.paidRequests,0);assert.equal(r.completeRelease,false);assert.equal(f.users.size,0);assert.equal(f.deleted.length,2);const files=await readdir(dir);assert.equal(files.length,1);const report=await readFile(join(dir,files[0]),'utf8');for(const key of ['SUPABASE_SECRET_KEY','SARVAM_API_KEY','NOTION_API_KEY','LIVEKIT_API_SECRET'])assert.ok(!report.includes(env[key]));assert.ok(!report.includes('@example.com'));}finally{await rm(dir,{recursive:true,force:true});}
});
test('migration 003 absent is explicitly unconfirmed, not silently repaired or treated as core blocker',async()=>{const f=fixture({migration003:false}),out={};assert.equal(await inspectSchema(makeAdmin(env,f.fetcher),out),true);assert.equal(out.migration_003_rpc.status,'UNCONFIRMED');assert.ok(!f.calls.some(x=>x.path==='/auth/v1/admin/users'));});
test('uncertain synthetic create records private recovery journal; no arbitrary search or delete',async()=>{const f=fixture({createUncertain:true}),dir=await mkdtemp(join(tmpdir(),'aariv-activation-'));try{const r=await runActivation(env,{fetcher:f.fetcher,synthetic:true,dir});assert.equal(r.passed,false);assert.equal(r.checks.synthetic_cleanup.status,'FAIL');assert.equal(f.deleted.length,0);const journal=(await readdir(dir)).find(n=>n.startsWith('activation-recovery-'));assert.ok(journal);const data=JSON.parse(await readFile(join(dir,journal),'utf8'));assert.equal(data.accounts[0].attempted,true);assert.equal(data.accounts[0].id,null);assert.equal('password' in data.accounts[0],false);}finally{await rm(dir,{recursive:true,force:true});}});

test('Notion 200 is separately diagnosed: unique verified title can be aligned without exposing metadata; wrong ID or archived source cannot',async()=>{
 const response=(over={})=>json({object:'data_source',id:env.NOTION_DATA_SOURCE_ID,properties:{'Task title':{type:'title'},Other:{type:'rich_text'}},...over});
 const bad=await verifyNotion(env,async()=>response());assert.equal(bad.status,'FAIL');assert.equal(bad.authenticatedRead,true);assert.equal(bad.titleMismatch,true);assert.ok(!JSON.stringify(bad).includes('Task title'));
 let aligned;const fixed=await verifyNotion(env,async()=>response(),{alignTitle:async title=>{aligned=title;}});assert.equal(fixed.status,'PASS');assert.equal(aligned,'Task title');assert.ok(!JSON.stringify(fixed).includes(aligned));
 for(const over of [{archived:true},{id:'another-id'},{properties:{One:{type:'title'},Two:{type:'title'}}}]){let called=false;assert.equal((await verifyNotion(env,async()=>response(over),{alignTitle:()=>{called=true;}})).status,'FAIL');assert.equal(called,false);}
 const original='SARVAM_API_KEY="private-value"\nNOTION_TITLE_PROPERTY=Name\n';assert.equal(patchPrivateEnv(original,'NOTION_TITLE_PROPERTY','Task title'),original.replace('=Name',"='Task title'"));assert.throws(()=>patchPrivateEnv(original,'NOTION_TITLE_PROPERTY','aaa\nSARVAM_API_KEY=bad'));assert.throws(()=>patchPrivateEnv(original,'NOTION_TITLE_PROPERTY','a\\b'));
});
test('LiveKit 401 is classified as credential-pair failure and no response body is leaked',async()=>{const r=await verifyLiveKit(env,async()=>json({code:'unauthenticated',msg:'private provider response'},401));assert.equal(r.status,'FAIL');assert.match(r.detail,/401/);assert.ok(!JSON.stringify(r).includes('private provider response'));});

// Operator-only activation. No inference, room creation, Notion write, or
// global billing changes. Synthetic Auth users are explicitly requested.
import {randomUUID,randomBytes} from 'node:crypto';
import {mkdir,writeFile,readFile,unlink} from 'node:fs/promises';
import {resolve} from 'node:path';
import http from 'node:http';
import {cloudConfig,supabaseKeys,uuid} from '../cloud/config.mjs';
import {SupabaseStore,digest} from '../cloud/store.mjs';
import {createCloudHandler} from '../cloud/handler.mjs';
import {probeLiveKitCredentials} from '../cloud/livekit.mjs';
import {newState,makeTask} from '../src/domain.mjs';
import {sharingPreview} from '../src/intelligence.mjs';
import {activatePrivateEnv} from './activate-private-env.mjs';

const TABLES=['aariv_members','aariv_sessions','aariv_workspaces','aariv_control','aariv_daily_usage','aariv_requests','aariv_leases','aariv_jobs','aariv_login_rate','aariv_external_receipts','aariv_worker_grants','aariv_family_shares','aariv_realtime_sessions'];
const scopedTables=TABLES.filter(n=>!['aariv_control','aariv_daily_usage','aariv_login_rate','aariv_family_shares'].includes(n));
const denyCodes=new Set([401,403,404]);
const schemaCode=new Set(['PGRST202','PGRST205','23514','42501']);
const HOST='activation.aariv.test',ORIGIN='https://'+HOST;
const safeError=e=>['ENOTFOUND','EAI_AGAIN','ECONNREFUSED','ETIMEDOUT','ECONNRESET','UND_ERR_CONNECT_TIMEOUT'].includes(e?.cause?.code)?e.cause.code:e?.name==='TimeoutError'?'timeout':e?.probeCode||'verification_failed';
const must=(ok,code)=>{if(!ok){const e=Error(code);e.probeCode=code;throw e;}};
const status=(out,name,passed,detail)=>{out[name]={status:passed?'PASS':'FAIL',detail};};
const blocked=(out,name,detail)=>{out[name]={status:'BLOCKED',detail};};
async function boundedJson(res,max=800000){let n=0,parts=[];if(!res.body)return null;const reader=res.body.getReader();try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.length;must(n<=max,'response_too_large');parts.push(Buffer.from(value));}}finally{await reader.cancel().catch(()=>{});}if(!n)return null;try{return JSON.parse(Buffer.concat(parts).toString('utf8'));}catch{return null;}}
async function req(fetcher,url,{method='GET',headers={},body,max=800000}={}){const r=await fetcher(url,{method,headers:{Accept:'application/json',...(body!==undefined?{'Content-Type':'application/json'}:{}),...headers},body:body===undefined?undefined:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(12000)});return {status:r.status,ok:r.ok,data:method==='HEAD'?null:await boundedJson(r,max),cookie:r.headers.getSetCookie?.()||[]};}
function sbOrigin(value){const u=new URL(value);must(u.origin===value&&u.protocol==='https:'&&/^[a-z0-9-]+\.supabase\.co$/.test(u.hostname),'supabase_origin');return u.origin;}
function keyHeaders(key,token){return {apikey:key,...(token?{Authorization:'Bearer '+token}:key.startsWith('sb_')?{}:{Authorization:'Bearer '+key})};}
export function makeAdmin(env,fetcher=fetch){const origin=sbOrigin(env.SUPABASE_URL),{anon,service}=supabaseKeys(env);return {origin,anon,service,call:(path,opts={})=>req(fetcher,origin+path,{...opts,headers:{...keyHeaders(opts.key??service,opts.token),...opts.headers}})};}
export async function verifyNotion(env,fetcher=fetch,{alignTitle}={}){
 const id=env.NOTION_DATA_SOURCE_ID,prop=env.NOTION_TITLE_PROPERTY||'Name';
 must(typeof env.NOTION_API_KEY==='string'&&env.NOTION_API_KEY.length>=10&&uuid(id?.replace(/^([a-f0-9]{8})([a-f0-9]{4})([a-f0-9]{4})([a-f0-9]{4})([a-f0-9]{12})$/i,'$1-$2-$3-$4-$5'))&&typeof prop==='string'&&prop.length<=240,'notion_configuration');
 const r=await req(fetcher,'https://api.notion.com/v1/data_sources/'+encodeURIComponent(id),{headers:{Authorization:'Bearer '+env.NOTION_API_KEY,'Notion-Version':'2025-09-03'}});
 const result=(ok,detail,extra={})=>({status:ok?'PASS':'FAIL',detail,...extra});
 if(!r.ok)return result(false,'HTTP '+r.status+'; check shared data source and integration permissions.');
 // HTTP 200 proves authentication/read, but not the expected schema or active data source.
 const d=r.data,base={authenticatedRead:true};
 if(d?.object!=='data_source'||typeof d.id!=='string'||d.id.replaceAll('-','').toLowerCase()!==id.replaceAll('-','').toLowerCase())return result(false,'HTTP 200; returned object or data-source identity differs.',base);
 if(d.archived===true||d.in_trash===true)return result(false,'HTTP 200; data source is archived or in trash.',base);
 const properties=d.properties;if(!properties||typeof properties!=='object'||Array.isArray(properties))return result(false,'HTTP 200; missing property schema.',base);
 const titles=Object.keys(properties).filter(key=>properties[key]?.type==='title');
 if(Object.hasOwn(properties,prop)&&properties[prop]?.type==='title')return result(true,'Authenticated active data-source and configured title match; no page read/write.',base);
 if(titles.length===1){
  // Only the verified schema name, never page content; do not emit it into reports.
  if(typeof alignTitle==='function'){try{await alignTitle(titles[0]);return result(true,'Authenticated active data-source; unique title property aligned privately. No page read/write.',{...base,titleAligned:true});}catch{return result(false,'HTTP 200; unique title differs, but private configuration could not be safely aligned.',{...base,titleMismatch:true});}}
  return result(false,'HTTP 200; configured title differs from the unique actual title property.',{...base,titleMismatch:true});
 }
 return result(false,'HTTP 200; expected exactly one unambiguous title property.',base);
}
export async function verifyLiveKit(env,fetcher=fetch){
 const r=await probeLiveKitCredentials({url:env.LIVEKIT_URL,key:env.LIVEKIT_API_KEY,secret:env.LIVEKIT_API_SECRET},fetcher);
 return {status:r.ok?'PASS':'FAIL',detail:r.ok?'Authenticated room-list request scoped to a random unused name; no room or participant created.':r.httpStatus===401?'HTTP 401; authenticate using the matching project URL, API key and secret; official SDK cross-check required.':r.httpStatus===0?'Invalid LiveKit configuration.':'HTTP '+r.httpStatus+'; room-list credential or response failed.'};
}
export async function verifySarvamCatalog(env,fetcher=fetch){const r=await req(fetcher,'https://api.sarvam.ai/v2/models',{max:1000000});return {status:r.ok&&r.data&&typeof r.data==='object'?'PASS':'FAIL',detail:'Public unauthenticated model catalog, HTTP '+r.status+'; key authentication/inference NOT verified. Private key present: '+Boolean(env.SARVAM_API_KEY)+'.'};}

export async function inspectSchema(admin,out){
 const zero=()=>randomUUID();const first=await admin.call('/rest/v1/aariv_members?select=user_id&limit=0',{method:'HEAD'});status(out,'supabase_secret',first.ok,'Service-role schema visibility: HTTP '+first.status);if(!first.ok)return false;
 let core=true;for(const table of TABLES){const service=table==='aariv_members'?first:await admin.call('/rest/v1/'+table+'?select=*&limit=0',{method:'HEAD'});const publicResult=await admin.call('/rest/v1/'+table+'?select=*&limit=0',{method:'HEAD',key:admin.anon});const ok=service.ok&&denyCodes.has(publicResult.status);status(out,'schema_'+table,ok,'Service HTTP '+service.status+'; anonymous HTTP '+publicResult.status);core&&=ok;}
 const rpc=async(name,args)=>admin.call('/rest/v1/rpc/'+name,{method:'POST',body:args});
 for(const [label,method,check] of [['001_state','aariv_state_read',d=>d?.version===0&&d.snapshot===null],['004_family','aariv_family_list',d=>Array.isArray(d)&&d.length===0],['006_realtime','aariv_realtime_status',d=>d?.status==='idle']]){const r=await rpc(method,{p_user:zero()});const ok=r.ok&&check(r.data);status(out,label,ok,'RPC HTTP '+r.status);core&&=ok;}
 const rag=await rpc('aariv_rag_receipts',{p_user:zero()});const ok=rag.ok&&Array.isArray(rag.data)&&rag.data.length===0;out.migration_003_rpc={status:ok?'PASS':rag.status===404&&rag.data?.code==='PGRST202'?'UNCONFIRMED':'FAIL',detail:ok?'003 RPC exists and responds; synthetic constraint check follows.':`HTTP ${rag.status}${schemaCode.has(rag.data?.code)?' '+rag.data.code:''}; no repair attempted. Missing RPC or stale schema cache must be distinguished in SQL Editor.`};
 return core;
}

// A real loopback request through the production handler using REMOTE storage,
// with an explicit kill switch for any outward provider or media operation.
async function loopback(config,store){let forbiddenCalls=0;const deny=async()=>{forbiddenCalls++;throw Error('Nonbillable verifier blocks provider/RTC dispatch');};const server=http.createServer(createCloudHandler({config,store,providerFetcher:deny,rtcFetcher:deny}));await new Promise((r,j)=>{server.once('error',j);server.listen(0,'127.0.0.1',r);});const base='http://127.0.0.1:'+server.address().port;return {base,close:()=>new Promise(r=>server.close(r)),forbidden:()=>forbiddenCalls};}
function localRequest(base,path,body,headers){return new Promise((resolve,reject)=>{const raw=body===undefined?undefined:JSON.stringify(body);const r=http.request(base+path,{method:raw===undefined?'GET':'POST',headers:{...headers,...(raw===undefined?{}:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(raw)})},timeout:45000},res=>{let n=0,parts=[];res.on('data',chunk=>{n+=chunk.length;if(n>1000000){r.destroy(Error('Response too large'));return;}parts.push(chunk);});res.on('end',()=>{try{resolve({status:res.statusCode,data:JSON.parse(Buffer.concat(parts).toString()),cookie:res.headers['set-cookie']||[]});}catch(e){reject(e);}});res.on('error',reject);});r.on('timeout',()=>r.destroy(Error('Local verification timed out')));r.on('error',reject);r.end(raw);});}
function sessionClient(base){let cookie='',csrf='';return {async call(path,body,expected=200,override={}){const result=await localRequest(base,path,body,{Host:HOST,Origin:ORIGIN,...(cookie?{Cookie:cookie,'X-Aariv-CSRF':csrf}:{}),...override});must(result.status===expected,'handler_'+path.split('/').at(-1)+'_http_'+result.status);if(expected===200)must(result.data?.ok===true,'handler_response');if(path==='/api/auth/login'&&expected===200){cookie=result.cookie.find(c=>c.startsWith('__Host-aariv='))?.split(';')[0]||'';must(cookie,'session_cookie');}if(path==='/api/session'&&expected===200){csrf=result.data.csrf;must(typeof csrf==='string'&&csrf.length===64,'session_csrf');}return result.data;},get token(){return cookie.split('=')[1];},get signedIn(){return Boolean(cookie&&csrf);}};}

export async function syntheticActivation(env,admin,checks,{journalPath,saveJournal,fetcher=fetch}={}){
 const run=randomUUID(),accounts=['a','b'].map(label=>({label,email:`aariv-check-${run}-${label}@example.com`,password:randomBytes(32).toString('base64url')+'!Aa9',id:null,attempted:false,deleted:false}));
 const journal=async()=>saveJournal({run,accounts:accounts.map(({email,id,attempted,deleted})=>({email,id,attempted,deleted})),note:'Synthetic identifiers only. Never delete an account unless exact email and admin-only app_metadata.aariv_activation_run match.'});
 let server,clients=[],stage='create_users',clean=true;
 try{
  await journal();
  for(const a of accounts){a.attempted=true;await journal();const r=await admin.call('/auth/v1/admin/users',{method:'POST',body:{email:a.email,password:a.password,email_confirm:true,app_metadata:{aariv_activation_run:run}}});const user=r.data?.user??r.data;must(r.ok&&uuid(user?.id)&&user.email?.toLowerCase()===a.email&&user.app_metadata?.aariv_activation_run===run,'auth_create_'+r.status);a.id=user.id;await journal();const m=await admin.call('/rest/v1/aariv_members',{method:'POST',headers:{Prefer:'return=minimal'},body:{user_id:a.id,enabled:true,paid_enabled:false,external_enabled:false}});must(m.ok,'membership_'+m.status);}
  status(checks,'synthetic_auth_admin',true,'Two fresh auto-confirmed synthetic accounts; paid/external permissions false, no invitation emails.');
  const config=cloudConfig({...env,AARIV_ORIGINS:ORIGIN,CALENDAR_ENABLED:'false',RAGFLOW_ENABLED:'false',ACTUAL_ENABLED:'false',NOTION_ENABLED:'false',SARVAM_LIVE_ENABLED:'false',SARVAM_REALTIME_ENABLED:'false'}),store=new SupabaseStore(config,{fetcher});
  // Strictly separate from real user data; no admin user login is reused.
  server=await loopback(config,store);clients=accounts.map(()=>sessionClient(server.base));stage='login';await clients[0].call('/api/workspace',undefined,401);
  for(let i=0;i<2;i++){const a=accounts[i],c=clients[i];await c.call('/api/auth/login',{email:a.email,password:a.password});const s=await c.call('/api/session');must(s.shareAccountId===a.id&&s.provider.mode==='local-only'&&s.provider.userDailyCalls===0,'session_scope');}
  status(checks,'authentication',true,'Actual Supabase password auth, identity, secure cookie and separate Aariv sessions.');
  stage='rls';for(const table of TABLES){const r=await admin.call('/rest/v1/'+table+'?select=*&limit=0',{method:'HEAD',key:admin.anon,token:clients[0].token});must(denyCodes.has(r.status),'authenticated_table_exposed_'+table);}
  const forbiddenRpc=await admin.call('/rest/v1/rpc/aariv_state_read',{method:'POST',key:admin.anon,token:clients[1].token,body:{p_user:accounts[0].id}});must(denyCodes.has(forbiddenRpc.status),'authenticated_rpc_exposed');status(checks,'tenant_rls',true,'All private tables deny authenticated direct reads; foreign workspace RPC denied.');
  stage='workspace';const [a,b]=accounts,[ca,cb]=clients,states=accounts.map(x=>({...newState(),tasks:[makeTask('Synthetic activation '+x.label,{duration:10})]}));
  for(let i=0;i<2;i++){const c=clients[i],w=await c.call('/api/workspace');must(w.version===0&&w.state.tasks.length===0,'fresh_workspace');await c.call('/api/workspace',{version:0,state:states[i]},403,{'X-Aariv-CSRF':'bad'});const saved=await c.call('/api/workspace',{version:0,state:states[i]});must(saved.version===1,'workspace_save');}
  for(let i=0;i<2;i++){const w=await clients[i].call('/api/workspace');must(w.version===1&&w.state.tasks.length===1&&w.state.tasks[0].id===states[i].tasks[0].id,'workspace_isolation');}
  await ca.call('/api/workspace',{version:0,state:states[0]},409);status(checks,'workspace_isolation',true,'Actual persistence, stale CAS denial, distinct synthetic workspaces.');
  stage='family';const share=randomUUID(),task=states[0].tasks[0],review=sharingPreview(states[0].tasks,[],[task.id],{includeTimes:false});await ca.call('/api/family/share',{action:'create',approved:true,id:share,recipient:b.id,taskIds:[task.id],includeTimes:false,review});const got=await cb.call('/api/family/share',{action:'read',approved:true,id:share});must(got.data?.payload?.tasks?.[0]?.title===task.title,'share_receipt');await ca.call('/api/family/share',{action:'read',approved:true,id:share},404);await ca.call('/api/family/share',{action:'revoke',approved:true,id:share});await cb.call('/api/family/share',{action:'read',approved:true,id:share},404);status(checks,'family_revocation',true,'Actual recipient-only permission and revocation.');
  stage='quota';const rid=randomUUID(),begin=await Promise.all([store.begin(a.id,rid,'/activation/nonbillable'),store.begin(a.id,rid,'/activation/nonbillable')]);must(begin.map(x=>x.status).sort().join(',')==='admitted,duplicate','atomic_duplicate');must((await store.begin(a.id,randomUUID(),'/activation/nonbillable')).status==='busy','lease_collision');must((await store.reserve(a.id,rid)).status==='disabled','unpaid_reservation_denial');must(await store.finish(a.id,rid,'activation_nonbillable',[],{activation:{synthetic:true}})===true,'job_finish');const next=randomUUID(),reopened=await store.begin(a.id,next,'/activation/nonbillable');must(reopened.status==='admitted'&&reopened.jobs?.activation?.synthetic===true,'durable_job');must(await store.finish(a.id,next,'activation_nonbillable',[],{})===true,'job_cleanup');must((await store.usage(a.id)).userUsed===0&&(await store.usage(b.id)).userUsed===0,'unexpected_reserved_calls');must(server.forbidden()===0,'unexpected_provider_dispatch');status(checks,'quota_jobs',true,'Actual concurrent duplicate exclusion, lease, unpaid reservation denial, durable synthetic job metadata; zero synthetic paid reservations. Positive global-cap saturation not tested without SQL rollback.');
  stage='worker';must(await store.armWorker(a.id,'a'.repeat(64),'voice','en-IN',false)===false,'unpaid_worker');must(await store.realtimeArm(a.id,randomUUID(),'b'.repeat(64),'en-IN',1)===false,'unpaid_realtime');status(checks,'worker_gate',true,'Unpaid account cannot obtain ordinary or realtime worker grant.');
  stage='migration003';const receipt=await admin.call('/rest/v1/aariv_external_receipts',{method:'POST',headers:{Prefer:'return=minimal'},body:{user_id:a.id,digest:randomBytes(32).toString('hex'),service:'ragflow-upload',status:'reserved'}});status(checks,'migration_003_constraint',receipt.ok,'Synthetic receipt service constraint HTTP '+receipt.status+(schemaCode.has(receipt.data?.code)?' '+receipt.data.code:''));
  stage='logout';for(const c of clients){await c.call('/api/auth/logout',{});await c.call('/api/workspace',undefined,401);}status(checks,'logout_revocation',true,'Remote session revoke verified.');
 }catch(e){blocked(checks,'synthetic_workflow',stage+': '+safeError(e));}
 finally{
  if(server)await server.close();
  for(const a of accounts){if(!a.attempted)continue;if(!a.id){clean=false;continue;}try{const record=await admin.call('/auth/v1/admin/users/'+a.id);const u=record.data?.user??record.data;must(record.ok&&u?.id===a.id&&u.email?.toLowerCase()===a.email&&u.app_metadata?.aariv_activation_run===run,'cleanup_scope');const del=await admin.call('/auth/v1/admin/users/'+a.id,{method:'DELETE',body:{should_soft_delete:false}});must(del.ok,'cleanup_delete');const absent=await admin.call('/auth/v1/admin/users/'+a.id);must(absent.status===404,'cleanup_auth_absence');for(const table of scopedTables){const rows=await admin.call('/rest/v1/'+table+'?user_id=eq.'+a.id+'&select=user_id&limit=1');must(rows.ok&&Array.isArray(rows.data)&&!rows.data.length,'cleanup_cascade');}const shares=await admin.call('/rest/v1/aariv_family_shares?or=(sender.eq.'+a.id+',recipient.eq.'+a.id+')&select=id&limit=1');must(shares.ok&&Array.isArray(shares.data)&&!shares.data.length,'cleanup_family');a.deleted=true;await journal();}catch{clean=false;}}
  // Only exact synthetic login buckets, not the shared global attempt counter.
  for(const a of accounts.filter(x=>x.deleted)){try{const bucket=digest(env.AARIV_SESSION_HMAC,'login',a.email);const r=await admin.call('/rest/v1/aariv_login_rate?bucket=eq.'+bucket,{method:'DELETE',headers:{Prefer:'return=minimal'}});must(r.ok,'cleanup_login');}catch{clean=false;}}
  status(checks,'synthetic_cleanup',clean,clean?'Exact synthetic accounts deleted and cascades verified. Global login-rate counter left intact.':'Unconfirmed cleanup: private recovery journal retained; do not delete any unrelated account.');if(clean&&journalPath)await unlink(journalPath).catch(()=>{});
 }
}

export async function runActivation(env=process.env,{fetcher=fetch,synthetic=false,dir='.aariv-data/verification'}={}){
 const checks={},report={at:new Date().toISOString(),scope:'nonbillable activation; no paid calls or LiveKit room creation; no Notion writes; no billing-state changes',checks,paidRequests:0},run=randomUUID();await mkdir(dir,{recursive:true});
 const safe=async(name,fn)=>{try{checks[name]=await fn();}catch(e){blocked(checks,name,safeError(e));}};
 await Promise.all([safe('notion',()=>verifyNotion(env,fetcher)),safe('livekit',()=>verifyLiveKit(env,fetcher)),safe('sarvam_catalog',()=>verifySarvamCatalog(env,fetcher))]);
 try{const admin=makeAdmin(env,fetcher);const core=await inspectSchema(admin,checks);if(core&&synthetic){const journalPath=resolve(dir,'activation-recovery-'+run+'.json');await syntheticActivation(env,admin,checks,{journalPath,saveJournal:d=>writeFile(journalPath,JSON.stringify(d,null,2),{encoding:'utf8',mode:0o600}),fetcher});}else blocked(checks,'synthetic_workflow',core?'Explicit --synthetic required.':'Core schema/access verification did not pass. No users created.');}catch(e){blocked(checks,'supabase',safeError(e));blocked(checks,'synthetic_workflow','No accounts created unless schema verified.');}
 report.deferred={calendar:'Not configured; local alternatives retained',ragflow:'Not configured; no external operation',actual:'Not configured; no external operation',pipecat:'SDK import and worker media verification separate; no session started',sarvam_inference:'Explicit paid authorization required'};
 report.passed=['notion','livekit','sarvam_catalog','authentication','tenant_rls','workspace_isolation','quota_jobs','family_revocation','worker_gate','logout_revocation','synthetic_cleanup'].every(k=>checks[k]?.status==='PASS');report.completeRelease=false;
 await writeFile(resolve(dir,'activation-'+run+'.json'),JSON.stringify(report,null,2),{flag:'wx',mode:0o600});return report;
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(import.meta.filename)){try{const report=await runActivation(process.env,{synthetic:process.argv.includes('--synthetic')});if(process.argv.includes('--enable-notion-on-pass')){if(report.checks.notion?.status==='PASS'){try{activatePrivateEnv('NOTION_ENABLED','true');report.notionLocalActivation='Enabled after actual read-only validation; writes still require review.';}catch{report.notionLocalActivation='Could not safely change private flag; existing assignments preserved.';report.passed=false;}}else report.notionLocalActivation='Not enabled: actual credential verification did not pass.';}console.log(JSON.stringify(report,null,2));if(!report.passed)process.exitCode=1;}catch{console.error('Activation stopped; inspect private recovery journal if one exists. No paid calls authorized.');process.exitCode=1;}}

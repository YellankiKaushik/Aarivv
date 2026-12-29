import {randomUUID,randomBytes} from 'node:crypto';
import {cloudConfig,denied,uuid} from './config.mjs';
import {SupabaseStore,digest,equal} from './store.mjs';
import {CloudSarvam,providerRoutes} from './provider.mjs';
import {CloudConnectors,connectorRoutes} from './connectors.mjs';
import {ApiError} from '../api/sarvam.mjs';
import {newState,validateState} from '../src/domain.mjs';
import {familyShare} from './family.mjs';
import {rtcConfig,verifyAudioSdp,signalRtc} from './rtc.mjs';
import {livekitConfig,armLiveKit,probeLiveKitCredentials} from './livekit.mjs';
const maxBody=3_200_000, cookieName='__Host-aariv';
const workerRoutes=Object.freeze({'/api/worker/transcribe':['transcribe','/api/capture/transcribe'],'/api/worker/extract':['extract','/api/plan/extract'],'/api/worker/speak':['speak','/api/speech/synthesize']});
const send=(res,status,body)=>{res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store, private');res.end(JSON.stringify(body));};
function headers(res){for(const [k,v] of Object.entries({'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Strict-Transport-Security':'max-age=31536000','Permissions-Policy':'microphone=(self), camera=(), geolocation=()','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; media-src 'self' blob: data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"}))res.setHeader(k,v);}
function token(req){const value=req.headers.cookie?.split(';').map(x=>x.trim()).find(x=>x.startsWith(cookieName+'='))?.slice(cookieName.length+1);return typeof value==='string'&&/^[a-zA-Z0-9._-]{20,3800}$/.test(value)?value:null;}
function cookie(res,value,maxAge){res.setHeader('Set-Cookie',`${cookieName}=${value}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${maxAge}`);}
async function json(req,limit=maxBody){if(!String(req.headers['content-type']).startsWith('application/json'))throw denied('content_type','Expected JSON.',415);const length=Number(req.headers['content-length']);if(Number.isFinite(length)&&length>limit)throw denied('too_large','Request too large.',413);let n=0;const chunks=[];for await(const c of req){n+=c.length;if(n>limit)throw denied('too_large','Request too large.',413);chunks.push(c);}try{const j=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(!j||typeof j!=='object'||Array.isArray(j))throw Error();return j;}catch{throw denied('invalid_json','Invalid request body.',400);}}
function origin(req,cfg){const expected='https://'+String(req.headers.host||'').toLowerCase();if(!cfg.origins.includes(expected)||req.headers['sec-fetch-site']==='cross-site'||req.method==='POST'&&req.headers.origin!==expected)throw denied('forbidden','Origin denied.',403);return expected;}
function csrfFor(cfg,t){return digest(cfg.hmac,'csrf',t);}
async function auth(req,cfg,store){const t=token(req);if(!t)throw denied('authentication','Sign in first.',401);const profile=typeof store.identityProfile==='function'?await store.identityProfile(t):{id:await store.identity(t),reviewer:null},user=profile.id,hash=digest(cfg.hmac,'session',t),member=await store.member(user,hash);if(!member?.enabled)throw denied('authentication','Account not authorized or session expired.',401);if(req.method==='POST'&&!equal(req.headers['x-aariv-csrf'],csrfFor(cfg,t)))throw denied('forbidden','Invalid request verification.',403);return {user,member:profile.reviewer?{...member,paid:false,external:false}:member,reviewer:profile.reviewer,hash,csrf:csrfFor(cfg,t)};}
function makeProvider(cfg,store,auth,id,usage,jobs,providerFetcher){return new CloudSarvam({config:cfg,store,user:auth.user,id,member:auth.member,usage,jobs,fetcher:providerFetcher});}
function makeConnectors(cfg,store,auth,jobs,providerFetcher){return new CloudConnectors({config:cfg,store,user:auth.user,member:auth.member,jobs,fetcher:providerFetcher});}
export function createCloudHandler({env=process.env,config=null,store:injectedStore=null,providerFetcher=fetch,rtcFetcher=fetch,livekitFetcher=fetch,authLogger=entry=>console.warn(JSON.stringify(entry))}={}){
 return async(req,res)=>{const correlationId=randomUUID();let loginStage=null;headers(res);try{
  const parsed=new URL(req.url,'https://aariv.invalid');const route=parsed.searchParams.get('__aariv_route');let path=parsed.pathname==='/api/dispatch'&&route&&/^[a-z/-]+$/.test(route)?'/api/'+route:parsed.pathname;
  // No DB, auth, provider call or secret exposure on health/startup.
  if(req.method==='GET'&&path==='/api/health'){let configured=false;try{void(config??cloudConfig(env));configured=true;}catch{}return send(res,configured?200:503,{ok:configured,app:'Aariv',mode:'cloud',configured,paidProbe:false,databaseChecked:false,reviewerPolicy:1});}
  if(req.method==='POST'&&path==='/api/auth/login')loginStage='configuration_or_origin';
  const cfg=config??cloudConfig(env);const realtimeWorker=['/api/realtime/start','/api/realtime/event'].includes(path),worker=Object.hasOwn(workerRoutes,path);if(worker||realtimeWorker){if(req.method!=='POST'||req.headers.cookie||req.headers.origin||!cfg.origins.includes('https://'+String(req.headers.host||'').toLowerCase()))throw denied('forbidden','Worker origin denied.',403);}else origin(req,cfg);const store=injectedStore??new SupabaseStore(cfg);
  if(realtimeWorker){
   if(cfg.env.SARVAM_REALTIME_ENABLED!=='true'||cfg.env.SARVAM_LIVE_ENABLED!=='true'||cfg.env.SARVAM_CREDIT_BALANCE_CONFIRMED!=='true'||!cfg.env.SARVAM_API_KEY)throw denied('live_disabled','Realtime is disabled.',503);
   const bearer=String(req.headers.authorization||'').match(/^Bearer ([a-f0-9]{64})$/);if(!bearer)throw denied('authentication','Worker grant required.',401);
   const b=await json(req,100000),hash=digest(cfg.hmac,'realtime-worker',bearer[1]);
   if(path.endsWith('/start')){
    if(b.consent!==true||!['en-IN','hi-IN','te-IN'].includes(b.lang)||!Number.isInteger(b.seconds)||b.seconds<1||b.seconds>20||!equal(b.proof,digest(cfg.env.SARVAM_API_KEY,'realtime',bearer[1])))throw denied('forbidden','Realtime worker configuration or consent denied.',403);
    const r=await store.realtimeStart(hash,b.lang,b.seconds);if(r?.status!=='started'||!uuid(r.id))throw denied('quota','Realtime admission denied. No stream authorized.',429);return send(res,200,{ok:true,data:r});
   }
   if(!equal(b.proof,digest(cfg.env.SARVAM_API_KEY,'realtime',bearer[1])))throw denied('forbidden','Realtime worker proof denied.',403);
   if(!uuid(b.id)||!Number.isInteger(b.seq)||b.seq<1||b.seq>120||!['listening','ready','failed','cancelled'].includes(b.status)||typeof b.partial!=='string'||b.partial.length>12000||typeof b.final!=='string'||b.final.length>12000||(b.status==='ready'?!b.final.trim():b.final!==''))throw denied('invalid_state','Invalid realtime event.',400);
   const event=await store.realtimeEvent(hash,b.id,b.seq,b.status,b.partial,b.final);return send(res,200,{ok:true,data:{status:['accepted','slow'].includes(event?.status)?event.status:'stop'}});
  }
  if(req.method==='POST'&&path==='/api/auth/login'){
   loginStage='input';const b=await json(req,8192);if(typeof b.email!=='string'||b.email.length>254||!/^\S+@\S+\.\S+$/.test(b.email)||typeof b.password!=='string'||b.password.length<8||b.password.length>256)throw denied('authentication','Invalid sign-in.',401);
   const email=b.email.trim().toLowerCase();loginStage='login_rate';if(await store.loginLimit(digest(cfg.hmac,'login',email))!==true)throw denied('rate_limit','Too many sign-in attempts. Try again later.',429);
   loginStage='supabase_auth';const s=await store.signIn(email,b.password);loginStage='membership_session';if(!/^[a-zA-Z0-9._-]{20,3800}$/.test(s.token)||await store.openSession(s.id,digest(cfg.hmac,'session',s.token),s.expires)!==true)throw denied('authentication','Account not authorized.',401);
   cookie(res,s.token,s.expires);return send(res,200,{ok:true});
  }
  let a,workerBody;if(worker){const bearer=String(req.headers.authorization||'').match(/^Bearer ([a-f0-9]{64})$/);if(!bearer)throw denied('authentication','Worker grant required.',401);workerBody=await json(req);if(workerBody.consent!==true||!uuid(workerBody.requestId)||!['en-IN','hi-IN','te-IN'].includes(workerBody.lang))throw denied('consent_required','Valid consented worker input required.',403);const [operation,target]=workerRoutes[path];const grant=await store.useWorker(digest(cfg.hmac,'worker',bearer[1]),operation,workerBody.lang);if(!uuid(grant?.user)||!grant.enabled||!grant.paid)throw denied('authentication','Worker grant expired, revoked or out of order.',401);a={user:grant.user,member:grant};path=target;}else try{a=await auth(req,cfg,store);}catch(e){if(req.method==='GET'&&path==='/api/session'&&e.code==='authentication')return send(res,401,{ok:false,authRequired:true,mode:'cloud'});throw e;}
  if(req.method==='POST'&&path==='/api/auth/logout'){cookie(res,'',0);const outcomes=await Promise.allSettled([store.closeSession(a.user,a.hash),store.revokeWorker(a.user),store.realtimeCancel(a.user)]);if(outcomes.some(x=>x.status==='rejected'))throw denied('logout_partial','Signed out locally, but remote revocation could not be confirmed. Session expiry still applies.');return send(res,200,{ok:true});}
  // A reviewer has access to their own manual workspace only, even if a membership
  // flag is accidentally enabled. Explicit allowlist: never admit a paid job,
  // connector, worker grant, family share or account-wide quota read.
  if(a.reviewer&&!['/api/session','/api/workspace'].includes(path))throw denied('reviewer_unavailable','Reviewer accounts support private manual workspaces only. Live services and external sharing are disabled.',403);
  if(a.reviewer&&req.method==='GET'&&path==='/api/session')return send(res,200,{ok:true,mode:'cloud',csrf:a.csrf,reviewer:true,reviewerExpiresAt:a.reviewer.expiresAt,shareAccountId:null,realtimeAvailable:false,rtcAvailable:false,livekitAvailable:false,provider:{mode:'local-only',keyConfigured:false,balanceConfirmed:false,dubbingEnabled:false,dailyLimit:0,dailyCalls:0,userDailyLimit:0,userDailyCalls:0,trace:[]},connectors:{}});
  if(req.method==='POST'&&path==='/api/realtime/arm'){
   const b=await json(req,8192),usage=await store.usage(a.user);
   if(cfg.env.SARVAM_REALTIME_ENABLED!=='true'||!makeProvider(cfg,store,a,null,usage,{},providerFetcher).config()||b.consent!==true||!['en-IN','hi-IN','te-IN'].includes(b.lang)||!Number.isInteger(b.seconds)||b.seconds<1||b.seconds>20)throw denied('forbidden','Explicit realtime authorization and live account required.',403);
   const id=randomUUID(),grant=randomBytes(32).toString('hex');if(await store.realtimeArm(a.user,id,digest(cfg.hmac,'realtime-worker',grant),b.lang,b.seconds)!==true)throw denied('busy','An active capture or provider operation exists.',409);return send(res,200,{ok:true,token:grant,id,expiresInSeconds:240});
  }
  if(req.method==='POST'&&path==='/api/realtime/rtc-offer'){
   const settings=rtcConfig(cfg.env),b=await json(req,30000),usage=await store.usage(a.user);
   if(!settings||cfg.env.SARVAM_REALTIME_ENABLED!=='true'||!makeProvider(cfg,store,a,null,usage,{},providerFetcher).config()||b.consent!==true||!['en-IN','hi-IN','te-IN'].includes(b.lang)||!Number.isInteger(b.seconds)||b.seconds<1||b.seconds>20||b.type!=='offer')throw denied('forbidden','Explicit realtime authorization and live account required.',403);
   const sdp=verifyAudioSdp(b.sdp),id=randomUUID(),grant=randomBytes(32).toString('hex');
   if(await store.realtimeArm(a.user,id,digest(cfg.hmac,'realtime-worker',grant),b.lang,b.seconds)!==true)throw denied('busy','An active capture or provider operation exists.',409);
   try{const answer=await signalRtc(settings,{id,grant,lang:b.lang,seconds:b.seconds,type:'offer',sdp},rtcFetcher);return send(res,200,{ok:true,id,...answer});}catch(e){await store.realtimeCancel(a.user,id).catch(()=>{});throw e;}
  }
  if(req.method==='POST'&&path==='/api/realtime/livekit-join'){
   const settings=livekitConfig(cfg.env),b=await json(req,8192),usage=await store.usage(a.user);
   if(!settings||cfg.env.SARVAM_REALTIME_ENABLED!=='true'||!makeProvider(cfg,store,a,null,usage,{},providerFetcher).config()||b.consent!==true||!['en-IN','hi-IN','te-IN'].includes(b.lang)||!Number.isInteger(b.seconds)||b.seconds<1||b.seconds>20)throw denied('forbidden','Explicit realtime authorization and live account required.',403);
   // Confirm the server-side credential pair before any remote room/worker grant.
   let admitted=false;try{admitted=(await probeLiveKitCredentials(settings,livekitFetcher)).ok;}catch{}
   if(!admitted)throw denied('rtc_unavailable','LiveKit credentials or service unavailable; no room or paid call started.',503);
   const id=randomUUID(),grant=randomBytes(32).toString('hex');
   if(await store.realtimeArm(a.user,id,digest(cfg.hmac,'realtime-worker',grant),b.lang,b.seconds)!==true)throw denied('busy','An active capture or provider operation exists.',409);
   try{return send(res,200,{ok:true,...await armLiveKit(settings,{id,grant,lang:b.lang,seconds:b.seconds},rtcFetcher)});}catch(e){await store.realtimeCancel(a.user,id).catch(()=>{});throw e;}
  }
  if(req.method==='GET'&&path==='/api/realtime/status'){const r=await store.realtimeStatus(a.user);return send(res,200,{ok:true,data:r});}
  if(req.method==='POST'&&path==='/api/realtime/cancel'){const b=await json(req,8192);if(b.approved!==true||!uuid(b.id))throw denied('invalid_state','Explicit capture cancellation required.',400);await store.realtimeCancel(a.user,b.id);return send(res,200,{ok:true});}
  if(req.method==='POST'&&path==='/api/worker/arm'){const b=await json(req,8192);const usage=await store.usage(a.user);if(!makeProvider(cfg,store,a,null,usage,{},providerFetcher).config()||b.consent!==true||!['voice','browser'].includes(b.kind)||!['en-IN','hi-IN','te-IN'].includes(b.lang)||typeof b.speak!=='boolean'||b.kind==='browser'&&b.speak)throw denied('forbidden','Explicit worker authorization and live account required.',403);const grant=randomBytes(32).toString('hex');if(await store.armWorker(a.user,digest(cfg.hmac,'worker',grant),b.kind,b.lang,b.speak)!==true)throw denied('busy','A current grant exists or billing is disabled; revoke it before arming.',409);return send(res,200,{ok:true,token:grant,expiresInSeconds:240,kind:b.kind});}
  if(req.method==='POST'&&path==='/api/worker/revoke'){await store.revokeWorker(a.user);return send(res,200,{ok:true});}
  if(req.method==='GET'&&path==='/api/session'){const u=await store.usage(a.user);const provider=makeProvider(cfg,store,a,null,u,{},providerFetcher);return send(res,200,{ok:true,mode:'cloud',csrf:a.csrf,shareAccountId:a.user,realtimeAvailable:cfg.env.SARVAM_REALTIME_ENABLED==='true',rtcAvailable:cfg.env.SARVAM_REALTIME_ENABLED==='true'&&!!rtcConfig(cfg.env),livekitAvailable:cfg.env.SARVAM_REALTIME_ENABLED==='true'&&!!livekitConfig(cfg.env),provider:provider.status(),connectors:makeConnectors(cfg,store,a,{},providerFetcher).status()});}
  if(req.method==='POST'&&path==='/api/family/share'){const b=await json(req,30000);return send(res,200,{ok:true,data:await familyShare(store,a.user,b)});}
  if(req.method==='GET'&&path==='/api/workspace'){const state=await store.read(a.user);if(state.snapshot)validateState(state.snapshot);return send(res,200,{ok:true,version:state.version,state:state.snapshot??newState()});}
  if(req.method==='POST'&&path==='/api/workspace'){
   const b=await json(req,1_100_000);if(!Number.isSafeInteger(b.version)||b.version<0)throw denied('invalid_state','Invalid workspace version.',400);let state;try{state=b.reset===true?newState():validateState(b.state);}catch{throw denied('invalid_state','Workspace data failed validation.',400);}
   if(Buffer.byteLength(JSON.stringify(state))>900_000)throw denied('too_large','Workspace too large. Export and remove old sources.',413);
   const r=await store.save(a.user,b.version,state,b.reset===true||b.clearJobs===true);if(r?.status!=='saved')throw denied('conflict','Workspace changed or is busy. Export local changes and reload before saving.',409);return send(res,200,{ok:true,version:r.version});
  }
  if(req.method!=='POST'||!Object.hasOwn(providerRoutes,path)&&!Object.hasOwn(connectorRoutes,path))throw denied('not_found','Not found.',404);
  const b=workerBody??await json(req);if(b.consent!==true)throw denied('consent_required','Explicit processing consent required.',403);if(!uuid(b.requestId))throw denied('invalid_request_id','Provide a unique request identifier.',400);
  const method=providerRoutes[path],connector=connectorRoutes[path];const u=await store.usage(a.user);if(method){const preview=makeProvider(cfg,store,a,b.requestId,u,{},providerFetcher);if(!preview.config()&&!(b.cancel===true&&['docGet','pollBatch','pollTranslation','pollDubbing'].includes(method)))throw denied('live_disabled','Live processing is disabled for this account.',503);}if(connector){const s=makeConnectors(cfg,store,a,{},providerFetcher).status();if(!Object.values(s).some(Boolean))throw denied('connector','External integrations are disabled for this account.',503);}
  const admission=await store.begin(a.user,b.requestId,path);if(admission?.status!=='admitted')throw denied(admission?.status==='duplicate'?'duplicate_request':'rate_limit','Request already submitted, busy, or limited. No further call made.',admission?.status==='duplicate'?409:429);
  const jobs=admission.jobs||{},provider=makeProvider(cfg,store,a,b.requestId,u,jobs,providerFetcher),external=makeConnectors(cfg,store,a,jobs,providerFetcher);let data,failure,status='success';
  try{data=method?await provider[method](a.user,b):await external[connector](a.user,b);}catch(e){failure=e;status=e instanceof ApiError?e.code:'internal';}
  // Persist the job lifecycle and exact redacted trace before replying. If the
  // finish fails, the reservation remains, and the previous request cannot be replayed.
  const done=await store.finish(a.user,b.requestId,status,provider.safeTrace(),{...provider.exportJobs(),previews:external.exportPreviews()});if(done!==true)throw denied('uncertain','Operation may have completed; durable receipt unavailable. Do not retry.',503);
  if(failure)throw failure;const response={ok:true,data,correlationId,provider:provider.status(),connectors:external.status()};if(Buffer.byteLength(JSON.stringify(response))>4_000_000)throw denied('response_too_large','Provider output exceeded the deployment response cap. The request may have been charged; do not retry automatically.',413);return send(res,200,response);
 }catch(e){if(loginStage){try{authLogger({event:'aariv_login_denied',stage:loginStage,code:e instanceof ApiError?e.code:'internal',status:e instanceof ApiError?e.status:500,correlationId});}catch{}}if(!res.headersSent)return send(res,e instanceof ApiError?e.status:500,{ok:false,error:{code:e instanceof ApiError?e.code:'internal',message:e instanceof ApiError?e.message:'Aariv could not complete the request.',correlationId}});res.end();}};
}
export default createCloudHandler();

import {createHmac,timingSafeEqual} from 'node:crypto';
import {denied,uuid} from './config.mjs';
const bounded=x=>typeof x==='string'&&x.length>0&&x.length<=4096;
// App metadata is assigned by the Auth administrator, not editable user metadata.
export function reviewerProfile(user,now=Date.now()){
 const metadata=user?.app_metadata;if(!metadata||!Object.hasOwn(metadata,'aariv_reviewer'))return null;
 const r=metadata.aariv_reviewer;
 if(!uuid(r?.run)||!Number.isSafeInteger(r?.expiresAt)||r.expiresAt<=now)throw denied('authentication','Reviewer access has expired or is invalid.',401);
 return {run:r.run,expiresAt:r.expiresAt};
}
export function digest(secret,purpose,value){return createHmac('sha256',secret).update(purpose+'\0'+value).digest('hex');}
export const equal=(a,b)=>typeof a==='string'&&typeof b==='string'&&/^[a-f0-9]{64}$/.test(a)&&/^[a-f0-9]{64}$/.test(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
export class SupabaseStore{
 constructor(config,{fetcher=fetch}={}){this.cfg=config;this.fetcher=fetcher;}
 async request(path,{key=this.cfg.service,token,method='POST',body,auth=false}={}){
  // Modern opaque API keys go in apikey only. A signed user JWT or a
  // legacy JWT API key may be supplied as the Authorization bearer.
  const bearer=token??(key.startsWith('sb_')?null:key);
  let response;try{response=await this.fetcher(this.cfg.url+path,{method,headers:{apikey:key,...(bearer?{Authorization:`Bearer ${bearer}`}:{}),'Content-Type':'application/json','Accept':'application/json'},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(9000),redirect:'error'});}catch{throw denied('storage_unavailable','Production authentication or storage is temporarily unavailable.');}
  if(auth&&[400,401,403,422].includes(response.status))throw denied('authentication','Invalid or expired sign-in.',401);
  if(auth&&response.status===429)throw denied('rate_limit','Please wait before trying to sign in again.',429);
  if(!response.ok)throw denied('storage_unavailable','Production storage unavailable. No further action taken.');
  const raw=await response.text();if(raw.length>3_000_000)throw denied('storage_response','Unexpected storage response.');try{return raw?JSON.parse(raw):null;}catch{throw denied('storage_response','Unexpected storage response.');}
 }
 rpc(name,args={}){if(!/^aariv_[a-z_]+$/.test(name))throw Error('Unsupported RPC');return this.request('/rest/v1/rpc/'+name,{body:args});}
 loginLimit(bucket){return this.rpc('aariv_login_admit',{p_bucket:bucket});}
 async signIn(email,password){const d=await this.request('/auth/v1/token?grant_type=password',{key:this.cfg.anon,body:{email,password},auth:true});if(!uuid(d?.user?.id)||!bounded(d?.access_token)||!Number.isInteger(d?.expires_in)||d.expires_in<1)throw denied('authentication','Invalid sign-in response.',401);const reviewer=reviewerProfile(d.user),expires=Math.min(d.expires_in,3600,reviewer?Math.floor((reviewer.expiresAt-Date.now())/1000):3600);if(expires<1)throw denied('authentication','Reviewer access has expired.',401);return {id:d.user.id,token:d.access_token,expires};}
 async identityProfile(token){if(!bounded(token))throw denied('authentication','Sign in first.',401);const user=await this.request('/auth/v1/user',{key:this.cfg.anon,token,method:'GET',auth:true});if(!uuid(user?.id))throw denied('authentication','Invalid or expired sign-in.',401);return {id:user.id,reviewer:reviewerProfile(user)};}
 async identity(token){return (await this.identityProfile(token)).id;}
 openSession(user,hash,expires){return this.rpc('aariv_open_session',{p_user:user,p_hash:hash,p_expires:new Date(Date.now()+Math.max(1,expires-1)*1000).toISOString()});}
 member(user,hash){return this.rpc('aariv_member',{p_user:user,p_hash:hash});}
 closeSession(user,hash){return this.rpc('aariv_close_session',{p_user:user,p_hash:hash});}
 read(user){return this.rpc('aariv_state_read',{p_user:user});}
 save(user,version,snapshot,reset=false){return this.rpc('aariv_state_save',{p_user:user,p_version:version,p_snapshot:snapshot,p_reset:reset});}
 usage(user){return this.rpc('aariv_usage',{p_user:user});}
 begin(user,id,route){return this.rpc('aariv_begin',{p_user:user,p_id:id,p_route:route});}
 reserve(user,id){return this.rpc('aariv_reserve',{p_user:user,p_id:id,p_global_limit:this.cfg.globalLimit,p_user_limit:this.cfg.userLimit});}
 stop(){return this.rpc('aariv_stop_billing');}
 finish(user,id,status,trace,jobs){return this.rpc('aariv_finish',{p_user:user,p_id:id,p_status:status,p_trace:trace,p_jobs:jobs});}
 claim(user,hash,service){return this.rpc('aariv_external_claim',{p_user:user,p_digest:hash,p_service:service});}
 externalFinish(user,hash,externalId){return this.rpc('aariv_external_finish',{p_user:user,p_digest:hash,p_external_id:externalId});}
 ragReceipts(user){return this.rpc('aariv_rag_receipts',{p_user:user});}
 familyList(user){return this.rpc('aariv_family_list',{p_user:user});}
 familyCreate(user,recipient,id,version,payload){return this.rpc('aariv_family_create',{p_user:user,p_recipient:recipient,p_id:id,p_version:version,p_payload:payload});}
 familyGet(user,id){return this.rpc('aariv_family_get',{p_user:user,p_id:id});}
 familyRevoke(user,id){return this.rpc('aariv_family_revoke',{p_user:user,p_id:id});}
 armWorker(user,hash,kind,lang,speak){return this.rpc('aariv_worker_arm',{p_user:user,p_hash:hash,p_kind:kind,p_lang:lang,p_speak:speak});}
 useWorker(hash,operation,lang){return this.rpc('aariv_worker_use',{p_hash:hash,p_operation:operation,p_lang:lang});}
 revokeWorker(user){return this.rpc('aariv_worker_revoke',{p_user:user});}
 realtimeArm(user,id,hash,lang,seconds){return this.rpc('aariv_realtime_arm',{p_user:user,p_id:id,p_hash:hash,p_lang:lang,p_seconds:seconds});}
 realtimeStart(hash,lang,seconds){return this.rpc('aariv_realtime_start',{p_hash:hash,p_lang:lang,p_seconds:seconds,p_global:this.cfg.globalLimit,p_limit:this.cfg.userLimit});}
 realtimeEvent(hash,id,seq,status,partial,final){return this.rpc('aariv_realtime_event',{p_hash:hash,p_id:id,p_seq:seq,p_status:status,p_partial:partial,p_final:final});}
 realtimeStatus(user){return this.rpc('aariv_realtime_status',{p_user:user});}
 realtimeCancel(user,id=null){return this.rpc('aariv_realtime_cancel',{p_user:user,p_id:id});}
}

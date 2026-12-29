// Explicit owner-only reviewer provisioning. Never called by startup or CI.
import {randomUUID} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {makeAdmin} from './verify-services.mjs';
import {previewOrigin} from './verify-protected-preview.mjs';
import {uuid} from '../cloud/config.mjs';
const must=(ok,code)=>{if(!ok)throw Error(code);};
const emailFor=run=>`aariv-review-${run}@example.com`;
export function reviewerOrigin(value){return value==='https://aarivv.vercel.app'?value:previewOrigin(value);}
export async function createReviewer({admin,password,checkpoint,verify,run=randomUUID(),now=Date.now(),hours=24}){
 must(uuid(run)&&Number.isInteger(hours)&&hours>=1&&hours<=72,'invalid_scope');
 must(typeof password==='string'&&password.length>=20&&password.length<=128&&/[A-Z]/.test(password)&&/[a-z]/.test(password)&&/\d/.test(password)&&/[^A-Za-z0-9]/.test(password),'password_policy');
 const receipt={run,email:emailFor(run),id:null,expiresAt:now+hours*3600000,status:'creation-pending'};
 await checkpoint(receipt); // Never retry an uncertain create automatically.
 const r=await admin.call('/auth/v1/admin/users',{method:'POST',body:{email:receipt.email,password,email_confirm:true,app_metadata:{aariv_reviewer:{run,expiresAt:receipt.expiresAt}}}});
 const u=r.data?.user??r.data;
 must(r.ok&&uuid(u?.id)&&u.email===receipt.email&&u.app_metadata?.aariv_reviewer?.run===run&&u.app_metadata.aariv_reviewer.expiresAt===receipt.expiresAt,'creation_uncertain');
 receipt.id=u.id;receipt.status='membership-pending';await checkpoint(receipt);
 const m=await admin.call('/rest/v1/aariv_members',{method:'POST',headers:{Prefer:'return=minimal'},body:{user_id:u.id,enabled:true,paid_enabled:false,external_enabled:false}});must(m.ok,'membership_uncertain');
 const read=await admin.call('/rest/v1/aariv_members?user_id=eq.'+u.id+'&select=user_id,enabled,paid_enabled,external_enabled');const member=read.data?.[0];must(read.ok&&read.data.length===1&&member.user_id===u.id&&member.enabled===true&&member.paid_enabled===false&&member.external_enabled===false,'membership_readback');
 receipt.status='hosted-verification-pending';await checkpoint(receipt);
 must(await verify({email:receipt.email,password,expiresAt:receipt.expiresAt}),'hosted_reviewer_verification');
 receipt.status='verified';await checkpoint(receipt);return receipt;
}
export async function revokeReviewer({admin,receipt,checkpoint}){
 must(uuid(receipt?.run)&&uuid(receipt?.id)&&receipt.email===emailFor(receipt.run)&&Number.isSafeInteger(receipt.expiresAt),'invalid_receipt');
 const path='/auth/v1/admin/users/'+receipt.id,r=await admin.call(path),u=r.data?.user??r.data;
 must(r.ok&&u.id===receipt.id&&u.email===receipt.email&&u.app_metadata?.aariv_reviewer?.run===receipt.run&&u.app_metadata.aariv_reviewer.expiresAt===receipt.expiresAt,'revoke_scope');
 must((await admin.call(path,{method:'DELETE',body:{should_soft_delete:false}})).ok,'revoke_uncertain');
 must((await admin.call(path)).status===404,'revoke_absence');
 for(const table of ['aariv_members','aariv_sessions','aariv_workspaces','aariv_requests','aariv_leases','aariv_jobs','aariv_external_receipts','aariv_worker_grants','aariv_realtime_sessions']){const rows=await admin.call('/rest/v1/'+table+'?user_id=eq.'+receipt.id+'&select=user_id&limit=1');must(rows.ok&&Array.isArray(rows.data)&&rows.data.length===0,'revoke_cascade');}
 const next={...receipt,status:'revoked'};await checkpoint(next);return next;
}
export async function reviewerPreflight(origin,fetcher=fetch){
 must(reviewerOrigin(origin),'invalid_hosted_origin');
 const common={redirect:'error',signal:AbortSignal.timeout(15000)};
 const health=await fetcher(origin+'/api/health',common);const h=await health.json();must(health.ok&&h.app==='Aariv'&&h.mode==='cloud'&&h.configured===true&&h.paidProbe===false&&h.reviewerPolicy===1,'hosted_health');
 const anonymous=await fetcher(origin+'/api/workspace',common);must(anonymous.status===401,'hosted_auth_boundary');return true;
}
export async function verifyReviewerHosted(origin,{email,password,expiresAt},fetcher=fetch){
 await reviewerPreflight(origin,fetcher);const common={redirect:'error',signal:AbortSignal.timeout(15000)};
 const login=await fetcher(origin+'/api/auth/login',{...common,method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({email,password})});must(login.ok,'reviewer_login');
 const cookie=login.headers.getSetCookie().find(x=>x.startsWith('__Host-aariv='))?.split(';')[0];must(cookie,'reviewer_cookie');
 const headers={Cookie:cookie};const session=await fetcher(origin+'/api/session',{...common,headers});const s=await session.json();must(session.ok&&s.reviewer===true&&s.reviewerExpiresAt===expiresAt&&s.shareAccountId===null&&s.provider?.mode==='local-only'&&s.provider.keyConfigured===false&&s.realtimeAvailable===false&&s.rtcAvailable===false&&s.livekitAvailable===false&&Object.values(s.connectors??{}).every(v=>v===false),'reviewer_boundary');
 const workspace=await fetcher(origin+'/api/workspace',{...common,headers});const w=await workspace.json();must(workspace.ok&&w.ok===true&&w.state?.tasks?.length===0,'reviewer_workspace');
 const denied=await fetcher(origin+'/api/realtime/status',{...common,headers});must(denied.status===403,'reviewer_realtime_boundary');
 const logout=await fetcher(origin+'/api/auth/logout',{...common,method:'POST',headers:{...headers,Origin:origin,'X-Aariv-CSRF':s.csrf,'Content-Type':'application/json'},body:'{}'});must(logout.ok,'reviewer_logout');return true;
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(import.meta.filename)){
 const [action,confirmation,arg]=process.argv.slice(2),dir=resolve('.aariv-data','verification');
 try{
  if(action==='create'&&confirmation==='--confirm-reviewer-create'&&reviewerOrigin(arg)){
   // Require explicit private stdin supplied by the owner, not an argument or printed secret.
   let password='';for await(const chunk of process.stdin){password+=chunk;if(password.length>256)throw Error('password_policy');}password=password.trimEnd();
   const run=randomUUID(),path=resolve(dir,`reviewer-${run}.json`);await mkdir(dir,{recursive:true});await reviewerPreflight(arg);const admin=makeAdmin(process.env);
   const receipt=await createReviewer({admin,password,run,checkpoint:r=>writeFile(path,JSON.stringify(r,null,2),{mode:0o600}),verify:account=>verifyReviewerHosted(arg,account)});password='';console.log(JSON.stringify({status:receipt.status,email:receipt.email,expiresAt:new Date(receipt.expiresAt).toISOString(),run,paidCalls:0}));
  }else if(action==='revoke'&&confirmation==='--confirm-reviewer-revoke'&&uuid(arg)){
   const path=resolve(dir,`reviewer-${arg}.json`),receipt=JSON.parse(await readFile(path,'utf8'));must(receipt.run===arg,'invalid_receipt');await revokeReviewer({admin:makeAdmin(process.env),receipt,checkpoint:r=>writeFile(path,JSON.stringify(r,null,2),{mode:0o600})});console.log(JSON.stringify({status:'revoked',run:arg,paidCalls:0}));
  }else throw Error('invalid_command');
 }catch(e){console.error('Reviewer operation stopped. No automatic retry. Inspect the private reviewer receipt and exact Auth marker before recovery. Code: '+(/^[a-z_]+$/.test(e?.message)?e.message:'operation_uncertain'));process.exitCode=1;}
}

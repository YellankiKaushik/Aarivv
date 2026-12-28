// Operator-only. No inference, password reset, bulk membership edits or public registration.
import {resolve} from 'node:path';
import {createInterface} from 'node:readline/promises';
import {spawnSync} from 'node:child_process';
import {makeAdmin,verifyNotion} from './verify-services.mjs';
import {activatePrivateEnv} from './activate-private-env.mjs';
import {uuid} from '../cloud/config.mjs';
import {validateState} from '../src/domain.mjs';
const must=(ok,code)=>{if(!ok)throw Error(code);};
const BASE='https://aarivv.vercel.app';
export async function inspectOwner(admin,email,password){
 const schema=await admin.call('/rest/v1/aariv_members?select=user_id&limit=0',{method:'HEAD'});must(schema.ok,'membership_schema_or_service_key');
 const auth=await admin.call('/auth/v1/token?grant_type=password',{method:'POST',key:admin.anon,body:{email,password}});
 if(!auth.ok){
  if(![400,401,403,422].includes(auth.status))throw Error('auth_service_unavailable');
  // Only report whether the exact owned email exists; never output other users.
  for(let page=1;page<=50;page++){
   const r=await admin.call(`/auth/v1/admin/users?page=${page}&per_page=100`);must(r.ok&&Array.isArray(r.data?.users),'admin_account_lookup_failed');
   if(r.data.users.some(u=>u.email?.toLowerCase()===email))return {status:'existing_auth_sign_in_rejected'};
   if(r.data.users.length<100)return {status:'auth_account_missing'};
  }throw Error('account_lookup_incomplete');
 }
 const {user,access_token}=auth.data??{};must(uuid(user?.id)&&user.email?.toLowerCase()===email&&typeof access_token==='string','auth_identity_mismatch');
 const logout=await admin.call('/auth/v1/logout?scope=local',{method:'POST',key:admin.anon,token:access_token});must(logout.ok,'temporary_auth_logout_failed');
 const r=await admin.call(`/rest/v1/aariv_members?user_id=eq.${user.id}&select=user_id,enabled,paid_enabled,external_enabled`);must(r.ok&&Array.isArray(r.data)&&r.data.length<=1,'membership_read_failed');
 const m=r.data[0];must(!m||m.user_id===user.id,'membership_identity_mismatch');return {status:!m?'membership_missing':m.enabled?'membership_enabled':'membership_disabled',id:user.id,member:m??null};
}
export async function repairMembership(admin,owner,{external=false}={}){
 must(uuid(owner.id)&&['membership_missing','membership_disabled','membership_enabled'].includes(owner.status),'unverified_owner');
 must(!owner.member?.paid_enabled,'existing_paid_membership_requires_separate_review');
 const record={enabled:true,paid_enabled:false,external_enabled:external||owner.member?.external_enabled===true};
 if(owner.member){const r=await admin.call(`/rest/v1/aariv_members?user_id=eq.${owner.id}&paid_enabled=eq.false&enabled=eq.${owner.member.enabled}&external_enabled=eq.${owner.member.external_enabled}`,{method:'PATCH',body:record,headers:{Prefer:'return=representation'}});must(r.ok&&Array.isArray(r.data)&&r.data.length===1&&r.data[0].user_id===owner.id,'membership_repair_unconfirmed_or_changed');}
 else {const r=await admin.call('/rest/v1/aariv_members',{method:'POST',body:{user_id:owner.id,...record},headers:{Prefer:'return=representation'}});must(r.ok&&Array.isArray(r.data)&&r.data.length===1&&r.data[0].user_id===owner.id,'membership_create_unconfirmed');}
 const r=await admin.call(`/rest/v1/aariv_members?user_id=eq.${owner.id}&select=user_id,enabled,paid_enabled,external_enabled`);must(r.ok&&r.data?.length===1&&r.data[0].user_id===owner.id&&r.data[0].enabled===true&&r.data[0].paid_enabled===false,'membership_readback_failed');return r.data[0];
}
export async function verifyHostedOwner(email,password,expectedId,{fetcher=fetch}={}){
 let cookie='',csrf='',report={health:false,anonymousDenied:false,login:false,workspace:false,quotaUnchanged:false,paidDisabled:false,notionAvailable:false,logout:false};
 async function request(path,body){const r=await fetcher(BASE+path,{method:body===undefined?'GET':'POST',headers:{Origin:BASE,'Content-Type':'application/json',...(cookie?{Cookie:cookie,'X-Aariv-CSRF':csrf}:{})},body:body===undefined?undefined:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(15000)});let j;try{j=await r.json();}catch{j={};}return {r,j};}
 try{let x=await request('/api/health');report.health=x.r.status===200&&x.j.configured===true&&x.j.paidProbe===false;must(report.health,'hosted_configuration_or_routing');x=await request('/api/workspace');report.anonymousDenied=x.r.status===401;must(report.anonymousDenied,'hosted_anonymous_denial_failed');x=await request('/api/auth/login',{email,password});if(x.r.status!==200||x.j.ok!==true){const code=x.j.error?.code;report.loginFailure={http:x.r.status,code:['authentication','storage_unavailable','storage_response','rate_limit','forbidden','configuration','internal'].includes(code)?code:'unexpected_response',correlationId:uuid(x.j.error?.correlationId)?x.j.error.correlationId:null};return report;}
 cookie=x.r.headers.getSetCookie().find(c=>c.startsWith('__Host-aariv='))?.split(';')[0]||'';must(cookie,'hosted_cookie_missing');x=await request('/api/session');must(x.r.ok&&x.j.shareAccountId===expectedId&&typeof x.j.csrf==='string','hosted_identity_or_project_mismatch');csrf=x.j.csrf;report.login=true;const before=x.j.provider;report.paidDisabled=before?.mode==='local-only';report.notionAvailable=x.j.connectors?.notion===true;
 x=await request('/api/workspace');must(x.r.ok&&Number.isInteger(x.j.version),'hosted_workspace_failed');validateState(x.j.state);report.workspace=true;
 x=await request('/api/session');must(x.r.ok,'hosted_session_failed');report.quotaUnchanged=Number.isSafeInteger(before?.dailyCalls)&&before.dailyCalls>=0&&Number.isSafeInteger(before?.userDailyCalls)&&before.userDailyCalls>=0&&x.j.provider?.dailyCalls===before.dailyCalls&&x.j.provider?.userDailyCalls===before.userDailyCalls;
 }catch(e){report.error=/^[a-z_]+$/.test(e.message)?e.message:'hosted_network_or_response_failed';}
 finally{if(cookie&&csrf){try{const x=await request('/api/auth/logout',{});const d=await request('/api/workspace');report.logout=x.r.status===200&&d.r.status===401;}catch{report.logout=false;}}}return report;
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(import.meta.filename)){
 const env=process.env,email=env.AARIV_NEW_OWNER_EMAIL?.trim().toLowerCase(),password=env.AARIV_NEW_OWNER_PASSWORD;
 if(!process.stdin.isTTY||!email||!/^\S+@\S+\.\S+$/.test(email)||email.length>254||!password||password.length<8||password.length>256){console.error('Use the interactive PowerShell wrapper with owned account credentials.');process.exit(2);}
 const rl=createInterface({input:process.stdin,output:process.stdout});const yes=async q=>(await rl.question(q+' Type YES: ')).trim()==='YES';
 try{const admin=makeAdmin(env);let owner=await inspectOwner(admin,email,password);console.log(JSON.stringify({ownerStatus:owner.status,paidEnabled:owner.member?.paid_enabled??null,externalEnabled:owner.member?.external_enabled??null}));
 if(owner.status==='existing_auth_sign_in_rejected'){console.log('Existing account detected. Check the password, email confirmation or Supabase Auth restrictions. No account/password changed.');process.exitCode=1;}
 else if(owner.status==='auth_account_missing'){if(env.AARIV_EXTERNAL_OWNER_ID)throw Error('existing_owner_configuration_refusal');if(password.length<12)throw Error('new_account_password_minimum_twelve');if(await yes('No Auth account for this email. Create exactly one new owner with paid access disabled?')){rl.close();const child=spawnSync(process.execPath,['--env-file-if-exists=.env','scripts/provision-owner.mjs','--confirm-new-owner'],{stdio:'inherit',env});process.exitCode=child.status??1;if(child.status===0){const created=await inspectOwner(admin,email,password);must(created.status==='membership_enabled'&&created.member?.paid_enabled===false,'created_owner_readback_failed');const hosted=await verifyHostedOwner(email,password,created.id);console.log(JSON.stringify({hosted,paidRequests:0},null,2));if(!hosted.login||!hosted.workspace||!hosted.paidDisabled||!hosted.quotaUnchanged||!hosted.logout)process.exitCode=1;}}else process.exitCode=1;}
 else{if(env.AARIV_EXTERNAL_OWNER_ID&&env.AARIV_EXTERNAL_OWNER_ID!==owner.id)throw Error('configured_owner_mismatch');if(owner.member?.paid_enabled)throw Error('existing_paid_membership_requires_separate_review');
 const needsRepair=owner.status!=='membership_enabled',notion=env.NOTION_ENABLED==='true'&&env.NOTION_API_KEY&&env.NOTION_DATA_SOURCE_ID;let external=false;
 if(notion&&!owner.member?.external_enabled&&await yes('Verify Notion read access and authorize this exact account for shared Notion credentials?')){external=(await verifyNotion(env)).status==='PASS';console.log('Notion read verification: '+(external?'PASS':'FAIL'));}
 if(needsRepair||external){if(!await yes('Enable/repair only this authenticated membership, leaving paid access disabled?'))throw Error('operator_declined');owner.member=await repairMembership(admin,owner,{external});console.log('Membership confirmed by readback; paid disabled.');}
 if(!env.AARIV_EXTERNAL_OWNER_ID&&await yes('Record this exact authenticated owner UUID in the ignored local .env (not Vercel)?'))activatePrivateEnv('AARIV_EXTERNAL_OWNER_ID',owner.id);
 const hosted=await verifyHostedOwner(email,password,owner.id);console.log(JSON.stringify({hosted,paidRequests:0},null,2));if(!hosted.login||!hosted.workspace||!hosted.paidDisabled||!hosted.quotaUnchanged||!hosted.logout)process.exitCode=1;}
 }catch(e){console.error(JSON.stringify({ok:false,reason:/^[a-z_]+$/.test(e.message)?e.message:e.cause?.code==='ENOTFOUND'?'dns_unavailable':'verification_failed',note:'No automatic retries, resets or paid calls.'}));process.exitCode=1;}finally{rl.close();}
}

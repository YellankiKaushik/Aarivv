// Operator-only automated two-account hosted acceptance. No paid requests,
// no global quota toggle, no existing-user mutation. Requires exact approved
// Aarivv protected Vercel preview URL and matching private Supabase project.
import {randomUUID,randomBytes} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {spawn} from 'node:child_process';
import {makeAdmin} from './verify-services.mjs';
import {uuid} from '../cloud/config.mjs';
const must=(x,code)=>{if(!x)throw Error(code);};
const tables=['aariv_members','aariv_sessions','aariv_workspaces','aariv_requests','aariv_leases','aariv_jobs','aariv_external_receipts','aariv_worker_grants','aariv_realtime_sessions'];
export function previewOrigin(raw){try{const u=new URL(raw);return u.origin===raw&&u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&/^aarivv-[a-z0-9-]+\.vercel\.app$/.test(u.hostname)?u.origin:null;}catch{return null;}}
export async function hostedPreflight(url,bypass,fetcher=fetch){
  must(previewOrigin(url),'invalid_preview_origin');const headers={...(bypass?{'x-vercel-protection-bypass':bypass}:{})};
  const health=await fetcher(url+'/api/health',{headers,redirect:'error',signal:AbortSignal.timeout(15000)});must(health.status===200,'preview_health');const j=await health.json();must(j.ok===true&&j.app==='Aariv'&&j.mode==='cloud'&&j.configured===true&&j.paidProbe===false,'unexpected_preview_health');
  const denied=await fetcher(url+'/api/workspace',{headers,redirect:'error',signal:AbortSignal.timeout(15000)});must(denied.status===401,'anonymous_workspace_not_denied');return true;
}
export async function verifyHosted({admin,preflight,verify,checkpoint,run=randomUUID()}){
  const accounts=['a','b'].map(label=>({email:'aariv-preview-'+run+'-'+label+'@example.com',password:randomBytes(32).toString('base64url')+'!Aa9',id:null,attempted:false,deleted:false}));
  const report={run,scope:'protected preview two synthetic identities, no paid or external access',status:'incomplete',checks:[],cleanup:'not-created'};
  const journal=()=>checkpoint({...report,recovery:accounts.filter(a=>a.attempted).map(({email,id,deleted})=>({email,id,deleted}))});
  try{
    must(await preflight(),'preview_preflight');report.checks.push('protected health and unsigned isolation');
    for(const a of accounts){
      a.attempted=true;report.cleanup='pending';await journal();
      const r=await admin.call('/auth/v1/admin/users',{method:'POST',body:{email:a.email,password:a.password,email_confirm:true,app_metadata:{aariv_preview_run:run}}});
      const u=r.data?.user??r.data;must(r.ok&&uuid(u?.id)&&u.email?.toLowerCase()===a.email&&u.app_metadata?.aariv_preview_run===run,'synthetic_creation_uncertain');
      a.id=u.id;await journal();
      const m=await admin.call('/rest/v1/aariv_members',{method:'POST',headers:{Prefer:'return=minimal'},body:{user_id:a.id,enabled:true,paid_enabled:false,external_enabled:false}});
      must(m.ok,'synthetic_membership_uncertain');
    }
    must(await verify(accounts),'hosted_isolation_failed');report.checks.push('actual hosted isolated auth, storage, unpaid denial, family revoke and unchanged quota (child verifier evidence)');report.status='verified';
  }catch(e){report.status='failed';report.error=['preview_preflight','invalid_preview_origin','preview_health','unexpected_preview_health','anonymous_workspace_not_denied','synthetic_creation_uncertain','synthetic_membership_uncertain','hosted_isolation_failed'].includes(e.message)?e.message:'verification_failed';}
  finally{
    let clean=true;
    for(const a of accounts.filter(x=>x.attempted)){
      if(!a.id){clean=false;continue;}
      try{
        const r=await admin.call('/auth/v1/admin/users/'+a.id),u=r.data?.user??r.data;
        must(r.ok&&u.id===a.id&&u.email?.toLowerCase()===a.email&&u.app_metadata?.aariv_preview_run===run,'cleanup_scope');
        const del=await admin.call('/auth/v1/admin/users/'+a.id,{method:'DELETE',body:{should_soft_delete:false}});must(del.ok,'cleanup_delete');
        must((await admin.call('/auth/v1/admin/users/'+a.id)).status===404,'cleanup_absence');
        for(const table of tables){const rows=await admin.call('/rest/v1/'+table+'?user_id=eq.'+a.id+'&select=user_id&limit=1');must(rows.ok&&Array.isArray(rows.data)&&rows.data.length===0,'cleanup_cascade');}
        // Share rows scope both sender and recipient (SQL cascade verified).
        for(const field of ['sender','recipient']){const rows=await admin.call('/rest/v1/aariv_family_shares?'+field+'=eq.'+a.id+'&select='+field+'&limit=1');must(rows.ok&&Array.isArray(rows.data)&&rows.data.length===0,'cleanup_family');}
        a.deleted=true;
      }catch{clean=false;}
    }
    report.cleanup=clean?'confirmed':'uncertain';if(!clean&&report.status==='verified')report.status='failed';await journal();
  }
  return report;
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(import.meta.filename)){
  const env=process.env,url=previewOrigin(env.AARIV_VERIFY_URL);
  if(!url||!process.stdin.isTTY||!process.argv.includes('--confirm-synthetic')){console.error('Refused: set exact Aarivv protected preview HTTPS URL privately and run interactively with --confirm-synthetic.');process.exit(2);}
  const run=randomUUID(),dir=resolve('.aariv-data','verification'),path=join(dir,'hosted-preview-'+run+'.json');await mkdir(dir,{recursive:true});
  const admin=makeAdmin(env);
  const childEnv=Object.fromEntries(Object.entries(env).filter(([k])=>['PATH','Path','SystemRoot','SYSTEMROOT','WINDIR','TEMP','TMP','USERPROFILE','HOME'].includes(k)));
  const report=await verifyHosted({admin,run,preflight:()=>hostedPreflight(url,env.AARIV_VERCEL_BYPASS),checkpoint:async data=>writeFile(path,JSON.stringify(data,null,2),{mode:0o600}),verify:async ([a,b])=>new Promise(resolveChild=>{
    const child=spawn(process.execPath,['scripts/verify-cloud-isolation.mjs','--confirm-synthetic'],{stdio:'inherit',env:{...childEnv,AARIV_VERIFY_URL:url,AARIV_VERCEL_BYPASS:env.AARIV_VERCEL_BYPASS||'',AARIV_VERIFY_EMAIL:a.email,AARIV_VERIFY_PASSWORD:a.password,AARIV_VERIFY_SECOND_EMAIL:b.email,AARIV_VERIFY_SECOND_PASSWORD:b.password}});
    child.once('error',()=>resolveChild(false));child.once('exit',code=>resolveChild(code===0));
  })});
  console.log(JSON.stringify({status:report.status,checks:report.checks,cleanup:report.cleanup,error:report.error??null,paidRequests:0,report:path}));if(report.status!=='verified')process.exitCode=1;
}

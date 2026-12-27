// Read-only database reachability and migration visibility check. No auth
// users, workspace data, schema changes, or paid Sarvam requests are made.
import {supabaseKeys} from '../cloud/config.mjs';
const env=process.env;
try{
 const u=new URL(env.SUPABASE_URL);if(u.protocol!=='https:'||u.origin!==env.SUPABASE_URL||!/^[-a-z0-9]+\.supabase\.co$/.test(u.hostname))throw Error('configuration');
 const {anon,service}=supabaseKeys(env);const tables=['aariv_members','aariv_sessions','aariv_workspaces','aariv_control','aariv_daily_usage','aariv_requests','aariv_leases','aariv_jobs','aariv_login_rate','aariv_external_receipts','aariv_worker_grants','aariv_family_shares','aariv_realtime_sessions'];
 const head=async(table,key)=>{const response=await fetch(u.origin+'/rest/v1/'+table+'?select=*&limit=0',{method:'HEAD',headers:{apikey:key,...(key.startsWith('sb_')?{}:{Authorization:'Bearer '+key})},redirect:'error',signal:AbortSignal.timeout(7000)});return response.status;};
 // Fail promptly on connectivity/authentication. Never log error messages,
 // response bodies, project identifiers, or secret values.
 const first=await head(tables[0],service);const checks={[tables[0]]:first};
 if(first===200)for(const table of tables.slice(1))checks[table]=await head(table,service);
 const publicStatus=first===200?await head(tables[0],anon):null;
 const passed=tables.every(t=>checks[t]===200)&&[401,403,404].includes(publicStatus);
 console.log(JSON.stringify({scope:'read-only migration visibility; not SQL rollback or tenant isolation',checks,publicStatus,passed,paidRequests:0},null,2));if(!passed)process.exitCode=1;
}catch(error){console.log(JSON.stringify({scope:'read-only migration visibility',passed:false,error:error?.cause?.code||error?.code||'configuration_or_network',paidRequests:0}));process.exitCode=1;}

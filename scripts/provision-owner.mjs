// Explicitly confirmed NEW owner account only. Existing accounts/passwords
// never changed; paid access stays off, Notion only after authenticated read.
import {randomUUID} from 'node:crypto';
import {mkdir,writeFile,unlink} from 'node:fs/promises';
import {parseEnv} from 'node:util';
import {readFileSync} from 'node:fs';
import {makeAdmin,verifyNotion} from './verify-services.mjs';
import {activatePrivateEnv} from './activate-private-env.mjs';
import {uuid} from '../cloud/config.mjs';

const env=process.env,email=env.AARIV_NEW_OWNER_EMAIL?.trim().toLowerCase(),password=env.AARIV_NEW_OWNER_PASSWORD,run=randomUUID();
if(!process.argv.includes('--confirm-new-owner')||typeof email!=='string'||email.length>254||!/^\S+@\S+\.\S+$/.test(email)||typeof password!=='string'||password.length<12||password.length>256){console.error('Refused: explicit new-account authorization, owned email and password of 12-256 characters required.');process.exit(2);}
let id,created=false,member=false;const journal='.aariv-data/verification/owner-recovery-'+run+'.json';
try{
 const local=parseEnv(readFileSync('.env','utf8'));if(local.AARIV_EXTERNAL_OWNER_ID)throw Error('Existing owner configuration; refusal to replace');
 const admin=makeAdmin(env);const pre=await admin.call('/rest/v1/aariv_members?select=user_id&limit=0',{method:'HEAD'});if(!pre.ok)throw Error('Schema inaccessible');
 await mkdir('.aariv-data/verification',{recursive:true});await writeFile(journal,JSON.stringify({run,email,note:'New owner creation requested. If interrupted, reconcile exact email and admin-only app_metadata.aariv_owner_setup marker privately. No password saved.'},null,2),{flag:'wx',mode:0o600});
 const r=await admin.call('/auth/v1/admin/users',{method:'POST',body:{email,password,email_confirm:true,app_metadata:{aariv_owner_setup:run}}});const u=r.data?.user??r.data;if(!r.ok||!uuid(u?.id)||u.email?.toLowerCase()!==email||u.app_metadata?.aariv_owner_setup!==run)throw Error('Auth creation not confirmed');id=u.id;created=true;
 await writeFile(journal,JSON.stringify({run,email,id,note:'New owner setup; reconcile exact marker if interrupted.'},null,2),{mode:0o600});
 const auth=await admin.call('/auth/v1/token?grant_type=password',{method:'POST',key:admin.anon,body:{email,password}});if(!auth.ok||auth.data?.user?.id!==id||typeof auth.data.access_token!=='string')throw Error('New owner login not verified');
 const logout=await admin.call('/auth/v1/logout',{method:'POST',key:admin.anon,token:auth.data.access_token});if(!logout.ok)throw Error('Temporary auth logout not confirmed');
 const notion=await verifyNotion(env).catch(()=>null),external=notion?.status==='PASS';const m=await admin.call('/rest/v1/aariv_members',{method:'POST',headers:{Prefer:'return=minimal'},body:{user_id:id,enabled:true,paid_enabled:false,external_enabled:external}});if(!m.ok)throw Error('Membership not confirmed');member=true;
 activatePrivateEnv('AARIV_EXTERNAL_OWNER_ID',id);if(external)activatePrivateEnv('NOTION_ENABLED','true');await unlink(journal);
 console.log(JSON.stringify({created:true,authenticated:true,paidEnabled:false,externalEnabled:external,ownerIdStoredPrivately:true,note:'Copy AARIV_EXTERNAL_OWNER_ID only to approved Vercel preview; no public access or billing changes.'}));
}catch{
 // Don't silently delete a real owner account after an ambiguous remote
 // create or membership operation. The journal names only this approved user.
 console.error(JSON.stringify({createdConfirmed:created,membershipConfirmed:member,success:false,note:'Owner setup not confirmed. No existing account or billing changed. Check the private recovery record if created; no automatic retry/deletion.'}));process.exitCode=1;
}

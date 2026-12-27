import {sharingPreview} from '../src/intelligence.mjs';import {importSharedActions} from '../src/orchestration.mjs';import {uuid,denied} from './config.mjs';
const check=(ok,msg,status=400)=>{if(!ok)throw denied('family_share',msg,status);};
const payloadOnly=x=>{const tasks=importSharedActions(x);void tasks;return {format:'aariv-share-v1',tasks:x.tasks.map(t=>({title:t.title,...(t.start!=null&&t.end!=null?{start:t.start,end:t.end}:{})}))};};
export async function familyShare(store,user,body){const {action}=body;check(uuid(user),'Sign in required.',401);
 if(action==='list'){const rows=await store.familyList(user);check(Array.isArray(rows)&&rows.length<=100,'Invalid sharing response.',502);return {shares:rows.map(r=>{check(uuid(r.id)&&['received','sent'].includes(r.direction)&&typeof r.expiresAt==='string'&&Number.isFinite(Date.parse(r.expiresAt)),'Invalid sharing record.',502);return {id:r.id,direction:r.direction,expiresAt:r.expiresAt,payload:payloadOnly(r.payload)};})};}
 check(body.approved===true,'Explicit sharing approval required.',403);
 if(action==='revoke'){check(uuid(body.id),'Select a share.');check(await store.familyRevoke(user,body.id)===true,'Share not available.',404);return {status:'revoked'};}
 if(action==='read'){check(uuid(body.id),'Select a share.');const payload=await store.familyGet(user,body.id);check(payload,'Share not available or has been revoked.',404);return {payload:payloadOnly(payload)};}
 check(action==='create'&&uuid(body.id)&&uuid(body.recipient)&&body.recipient!==user&&Array.isArray(body.taskIds)&&typeof body.includeTimes==='boolean','Select a recipient and reviewed tasks.');
 const {snapshot,version}=await store.read(user);check(snapshot&&Number.isSafeInteger(version)&&version>=1,'Save the accepted tasks first.',409);let payload;try{payload=payloadOnly(sharingPreview(snapshot.tasks,snapshot.slots,body.taskIds,{includeTimes:body.includeTimes}));}catch{throw denied('family_share','Invalid selected tasks or schedule.',400);}check(JSON.stringify(payload)===JSON.stringify(body.review),'Selected tasks changed. Preview again.',409);
 check(await store.familyCreate(user,body.recipient,body.id,version,payload)===true,'Share refused: check recipient, rate limit or changed workspace.',409);return {status:'shared',id:body.id};
}

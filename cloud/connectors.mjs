import {Connectors} from '../api/connectors.mjs';
import {ApiError} from '../api/sarvam.mjs';
import {actualServiceConfig,readActualService} from './actual-service-client.mjs';
const check=(ok,msg,status=400)=>{if(!ok)throw new ApiError('connector',msg,status);};
export const connectorRoutes=Object.freeze({'/api/integrations/voice-agent-status':'voiceAgentStatus','/api/integrations/preview':'preview','/api/integrations/preview-update':'previewUpdate','/api/integrations/commit':'commit','/api/integrations/retrieve':'retrieve','/api/integrations/rag-documents':'ragDocuments','/api/integrations/calendar-revoke':'revokeCalendar','/api/integrations/snapshot':'snapshot','/api/integrations/actual':'actual'});
export class CloudConnectors extends Connectors{
 constructor({config,store,user,member,jobs={},fetcher=fetch}){super({env:config.env,fetcher});Object.assign(this,{config,store,user,member});this.previews=new Map((Array.isArray(jobs.previews)?jobs.previews:[]).filter(([id,p])=>typeof id==='string'&&p?.session===user&&p.expires>Date.now()));}
 status(){const owner=this.member.external&&this.config.externalOwner===this.user;const s=super.status();return {notion:!!owner&&s.notion,calendar:!!owner&&s.calendar,ragflow:!!owner&&s.ragflow&&String(this.env.RAGFLOW_URL||'').startsWith('https://'),ragflowDocuments:!!owner&&s.ragflowDocuments&&String(this.env.RAGFLOW_URL||'').startsWith('https://'),voiceAgents:!!owner&&s.voiceAgents,actual:!!owner&&!!actualServiceConfig(this.env)};}
 async retrieve(session,{question,source}){check(session===this.user&&this.status().ragflow,'RAGFlow unavailable for this account.',503);let verified;if(source){const {snapshot}=await this.store.read(this.user);verified=snapshot?.docs?.find(d=>d.id===source.id);check(verified&&verified.text===source.text&&verified.name===source.name&&verified.page===source.page,'Save the selected source before retrieval.',409);}return super.retrieve(session,{question,source:verified});}
 async actual(session,{month,detail}){check(session===this.user&&this.status().actual,'Actual service not enabled for this account.',503);return readActualService(actualServiceConfig(this.env),month,this.fetcher,detail===true);}
 async ragDocuments(session,body){check(session===this.user&&this.status().ragflow,'RAGFlow unavailable for this account.',503);if(body.action==='upload'){const {snapshot}=await this.store.read(this.user),source=snapshot?.docs?.find(d=>d.id===body.source?.id);check(source&&source.text===body.source.text&&source.name===body.source.name,'Save the selected source before uploading.',409);}return super.ragDocuments(session,body);}
 ragClaim(digest,service){return this.store.claim(this.user,digest,service);}
 ragFinish(digest,externalId){return this.store.externalFinish(this.user,digest,externalId);}
 ragList(){return this.store.ragReceipts(this.user);}
 async preview(session,{service,task,slot}){
  check(session===this.user&&this.status()[service],'Connector not enabled for this account.',503);
  const {snapshot}=await this.store.read(this.user);const accepted=snapshot?.tasks?.find(t=>t.id===task?.id);
  check(accepted&&accepted.title===task.title,'Task not saved in your accepted workspace. Save and review again.',409);
  const acceptedSlot=snapshot?.slots?.find(s=>s.id===accepted.id);
  if(service==='calendar')check(acceptedSlot&&slot?.start===acceptedSlot.start&&slot?.end===acceptedSlot.end,'Schedule changed; save and review again.',409);
  const result=super.preview(session,{service,task:accepted,slot:acceptedSlot});
  const p=this.previews.get(result.id);delete p.key;p.taskId=accepted.id;p.taskTitle=accepted.title;p.slotStart=acceptedSlot?.start??null;p.slotEnd=acceptedSlot?.end??null;return result;
 }
 async previewUpdate(session,{service,task,slot,externalId}){
  check(session===this.user&&['notion','calendar'].includes(service)&&this.status()[service],'Connector unavailable for this account.',503);
  const {snapshot}=await this.store.read(this.user);const accepted=snapshot?.tasks?.find(t=>t.id===task?.id),acceptedSlot=snapshot?.slots?.find(s=>s.id===task?.id);
  check(accepted&&accepted.title===task.title&&(service!=='calendar'||acceptedSlot&&slot?.start===acceptedSlot.start&&slot?.end===acceptedSlot.end),'Accepted task or schedule changed. Save and review again.',409);
  const result=await super.previewUpdate(session,{service,task:accepted,slot:acceptedSlot,externalId});
  const p=this.previews.get(result.id);delete p.key;p.taskId=accepted.id;p.taskTitle=accepted.title;p.slotStart=acceptedSlot?.start??null;p.slotEnd=acceptedSlot?.end??null;return result;
 }
 async commit(session,{id,approved}){
  check(approved===true&&session===this.user,'Explicit approval required.',403);const p=this.previews.get(id);
  check(p&&p.session===session&&p.expires>Date.now(),'Review missing or expired.',404);check(this.status()[p.service],'Connector disabled.',503);
  const {snapshot}=await this.store.read(this.user);const task=snapshot?.tasks?.find(t=>t.id===p.taskId),slot=snapshot?.slots?.find(s=>s.id===p.taskId);check(task?.title===p.taskTitle&&(p.service!=='calendar'||slot?.start===p.slotStart&&slot?.end===p.slotEnd),'Accepted task changed. Preview again.',409);
  // Generate the expected target and payload from the current server env and
  // accepted task; private credentials and arbitrary URLs never persist.
  const expected=p.method==='PATCH'?await super.previewUpdate(session,{service:p.service,task,slot,externalId:p.externalId}):super.preview(session,{service:p.service,task,slot});const fresh=this.previews.get(expected.id);this.previews.delete(expected.id);this.previews.delete(id);
  check(fresh.digest===p.digest&&fresh.url===p.url&&JSON.stringify(fresh.payload)===JSON.stringify(p.payload),'Configuration or reviewed task changed. Preview again.',409);
  const r=await this.store.claim(this.user,p.digest,p.service);if(r?.status==='created')return {status:p.method==='PATCH'?'updated':'created',service:p.service,externalId:r.externalId,replayed:true};check(r?.status==='reserved','Earlier action is unresolved or denied. Reconcile before issuing a new action.',409);
  const data=await this.request(fresh.url,fresh.service==='calendar'?await this.calendarAccess.token():fresh.key,fresh.payload,fresh.headers,fresh.method);check(typeof data.id==='string'&&data.id.length>0&&data.id.length<=240&&(!p.externalId||data.id===p.externalId),'Missing external receipt; reconcile manually.',502);
  check(await this.store.externalFinish(this.user,p.digest,data.id)===true,'External action may have succeeded; receipt storage failed. Do not retry.',502);return {status:p.method==='PATCH'?'updated':'created',service:p.service,externalId:data.id,at:Date.now()};
 }
 exportPreviews(){return [...this.previews].filter(([,p])=>p.session===this.user&&p.expires>Date.now()).map(([id,p])=>{const {key,...safe}=p;return [id,safe];});}
}

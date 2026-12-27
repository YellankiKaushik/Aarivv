// Embedded LiveKit Cloud audio transport. One private, random room per
// explicitly armed capture; no account/room admin credential in the browser.
import {createHmac,randomUUID} from 'node:crypto';
import {denied,uuid} from './config.mjs';
import {rtcConfig} from './rtc.mjs';
export function livekitOrigin(value){try{const u=new URL(value);if(u.protocol!=='wss:'||u.origin!==value||!/^[-a-z0-9]+\.livekit\.cloud$/i.test(u.hostname)||u.port||u.username||u.password)return null;return u.origin;}catch{return null;}}
export function livekitConfig(env){if(env.LIVEKIT_ENABLED!=='true')return null;const url=livekitOrigin(env.LIVEKIT_URL),gateway=rtcConfig(env),key=env.LIVEKIT_API_KEY,secret=env.LIVEKIT_API_SECRET;if(!url||!gateway||typeof key!=='string'||!/^[-_A-Za-z0-9]{6,128}$/.test(key)||typeof secret!=='string'||secret.length<24||secret.length>512||/\s/.test(secret)||secret===env.SARVAM_API_KEY||secret===env.AARIV_SESSION_HMAC)return null;return {url,gateway,key,secret};}
const encode=value=>Buffer.from(JSON.stringify(value)).toString('base64url');
// Read-only validation on an explicitly authorized arm, never on startup,
// health, public page loads, or ordinary session reads. No room creation.
export async function probeLiveKitCredentials({url,key,secret},fetcher=fetch){
 if(!livekitOrigin(url)||typeof key!=='string'||!/^[-_A-Za-z0-9]{6,128}$/.test(key)||typeof secret!=='string'||secret.length<24||secret.length>512||/\s/.test(secret))return {ok:false,httpStatus:0};
 const now=Math.floor(Date.now()/1000),name='aariv-check-'+randomUUID(),h=encode({alg:'HS256',typ:'JWT'}),p=encode({iss:key,sub:'aariv-activation',nbf:now-5,iat:now,exp:now+60,video:{roomList:true}}),token=h+'.'+p+'.'+createHmac('sha256',secret).update(h+'.'+p).digest('base64url');
 const response=await fetcher(url.replace(/^wss:/,'https:')+'/twirp/livekit.RoomService/ListRooms',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({names:[name]}),redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!response.ok){await response.body?.cancel().catch(()=>{});return {ok:false,httpStatus:response.status};}
 const reader=response.body?.getReader();if(!reader)return {ok:false,httpStatus:response.status};let total=0;const chunks=[];
 try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>40000)return {ok:false,httpStatus:response.status};chunks.push(Buffer.from(value));}}finally{await reader.cancel().catch(()=>{});}
 try{const data=JSON.parse(Buffer.concat(chunks).toString('utf8')),ok=data&&typeof data==='object'&&!Array.isArray(data)&&Object.keys(data).every(k=>k==='rooms')&&(data.rooms===undefined||Array.isArray(data.rooms)&&data.rooms.every(x=>x?.name===name));return {ok:Boolean(ok),httpStatus:response.status};}catch{return {ok:false,httpStatus:response.status};}
}
export function roomTokens(config,id,now=Math.floor(Date.now()/1000)){
 if(!uuid(id))throw denied('invalid_rtc','Invalid realtime session.',400);
 const room='aariv-'+id,participant='user-'+id,worker='worker-'+id;
 const jwt=(sub,video,ttl)=>{const h=encode({alg:'HS256',typ:'JWT'}),p=encode({iss:config.key,sub,nbf:now-5,iat:now,exp:now+ttl,video});return h+'.'+p+'.'+createHmac('sha256',config.secret).update(h+'.'+p).digest('base64url');};
 const common={room,roomJoin:true,canPublish:false,canSubscribe:false,canPublishData:false,canUpdateOwnMetadata:false};
 return {room,participant,worker,token:jwt(participant,{...common,canPublish:true,canPublishSources:['microphone']},60),workerToken:jwt(worker,{...common,canSubscribe:true},60),cleanupToken:jwt('cleanup-'+id,{room,roomAdmin:true,canPublish:false,canSubscribe:false,canPublishData:false},120)};
}
export async function armLiveKit(config,input,fetcher=fetch){
 const tokens=roomTokens(config,input.id),body=JSON.stringify({...input,room:tokens.room,participant:tokens.participant,worker:tokens.worker,workerToken:tokens.workerToken,cleanupToken:tokens.cleanupToken}),stamp=String(Math.floor(Date.now()/1000));
 const signature=createHmac('sha256',config.gateway.secret).update(stamp+'\n'+body).digest('hex');
 try{const r=await fetcher(config.gateway.origin+'/v1/livekit/arm',{method:'POST',headers:{'Content-Type':'application/json','X-Aariv-Time':stamp,'X-Aariv-Signature':signature},body,signal:AbortSignal.timeout(12000),redirect:'error'});if(!r.ok)throw Error();const raw=await r.text();if(raw.length>1024)throw Error();const j=JSON.parse(raw);if(j?.ready!==true)throw Error();return {id:input.id,url:config.url,token:tokens.token,room:tokens.room,participant:tokens.participant};}catch{throw denied('rtc_unavailable','Realtime connection unavailable; no automatic retry.',503);}
}

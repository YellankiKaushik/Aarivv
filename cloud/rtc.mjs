// Same-origin cloud -> private, separately deployed Pipecat signaling service.
// A browser cannot pick the destination or see the signing/provider secret.
import {createHmac} from 'node:crypto';
import {denied} from './config.mjs';
export function rtcConfig(env){
 const origin=env.AARIV_RTC_WORKER_URL,secret=env.AARIV_RTC_WORKER_TOKEN;
 try{const u=new URL(origin);if(u.protocol!=='https:'||u.origin!==origin||u.username||u.password||u.port||!u.hostname.includes('.')||/^\d+(?:\.\d+){3}$/.test(u.hostname)||u.hostname.endsWith('.local')||typeof secret!=='string'||!/^[A-Za-z0-9_-]{32,128}$/.test(secret))return null;return {origin,secret};}catch{return null;}
}
export function verifyAudioSdp(sdp,type='offer'){
 if(typeof sdp!=='string'||sdp.length<32||sdp.length>24000||/[^\x09\x0a\x0d\x20-\x7e]/.test(sdp)||!sdp.startsWith('v=0'))throw denied('invalid_rtc','Invalid audio-only WebRTC description.',400);
 const media=sdp.split(/\r?\n/).filter(x=>x.startsWith('m='));
 if(media.length!==1||!/^m=audio \d+ UDP\/TLS\/RTP\/SAVPF \d+(?: \d+)*$/.test(media[0])||!sdp.includes('a=fingerprint:')||!sdp.includes('a=ice-ufrag:')||!sdp.includes('a=ice-pwd:')||!['offer','answer'].includes(type))throw denied('invalid_rtc','Invalid audio-only WebRTC description.',400);
 return sdp;
}
export async function signalRtc(config,input,fetcher=fetch){
 const payload=JSON.stringify(input),stamp=String(Math.floor(Date.now()/1000)),signature=createHmac('sha256',config.secret).update(stamp+'\n'+payload).digest('hex');
 let response;try{response=await fetcher(config.origin+'/v1/rtc/offer',{method:'POST',headers:{'Content-Type':'application/json','X-Aariv-Time':stamp,'X-Aariv-Signature':signature},body:payload,redirect:'error',signal:AbortSignal.timeout(12000)});}catch{throw denied('rtc_unavailable','Realtime connection unavailable; no automatic retry.',503);}
 if(!response.ok)throw denied('rtc_unavailable','Realtime connection unavailable; no automatic retry.',503);
 try{const raw=await response.text();if(raw.length>30000)throw Error();const j=JSON.parse(raw);if(j.type!=='answer')throw Error();return {type:'answer',sdp:verifyAudioSdp(j.sdp,'answer')};}catch{throw denied('rtc_unavailable','Realtime worker returned an invalid answer.',503);}
}

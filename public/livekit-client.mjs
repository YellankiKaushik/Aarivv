import {BrowserRtc} from './rtc-client.mjs';

// The official pinned SDK is self-hosted only after the optional operator
// install. A missing SDK is detected BEFORE a room or paid grant is requested.
let loading;
export function loadLiveKit(){
 if(globalThis.LivekitClient?.Room)return Promise.resolve(globalThis.LivekitClient);
 if(loading)return loading;
 loading=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='/vendor/livekit-client.umd.js';script.async=true;const timer=setTimeout(()=>{script.remove();reject(Error('Install the optional LiveKit browser SDK first.'));},8000);script.onload=()=>{clearTimeout(timer);if(globalThis.LivekitClient?.Room)resolve(globalThis.LivekitClient);else reject(Error('LiveKit browser SDK is unavailable.'));};script.onerror=()=>{clearTimeout(timer);script.remove();reject(Error('Install the optional LiveKit browser SDK first.'));};document.head.append(script);}).catch(e=>{loading=null;throw e;});
 return loading;
}

export class LiveKitRtc extends BrowserRtc{
 constructor({join,sdk=loadLiveKit,...options}){super(options);this.join=join;this.sdk=sdk;}
 async start({lang,seconds,consent}){
  if(this.active||consent!==true||!['en-IN','hi-IN','te-IN'].includes(lang)||!Number.isInteger(seconds)||seconds<1||seconds>20)throw Error('Explicit worker consent required.');
  const epoch=++this.epoch;this.id=null;this.started=null;this.report('requesting');
  try{
   const sdk=await this.sdk();if(epoch!==this.epoch)return;
   const stream=await this.media();if(epoch!==this.epoch){for(const t of stream.getTracks())t.stop();return;}
   this.stream=stream;const tracks=stream.getAudioTracks();if(tracks.length!==1)throw Error('Microphone not supported. Type instead.');this.report('connecting');
   const reply=await this.join({lang,seconds,consent:true});
   if(!reply||typeof reply.id!=='string'||!/^wss:\/\/[-a-z0-9]+\.livekit\.cloud$/i.test(reply.url)||typeof reply.token!=='string'||reply.room!=='aariv-'+reply.id||reply.participant!=='user-'+reply.id)throw Error('LiveKit worker returned an invalid room.');
   if(epoch!==this.epoch){await this.cancel(reply.id).catch(()=>{});return;}
   this.id=reply.id;const room=this.room=new sdk.Room({adaptiveStream:false,dynacast:false,reconnectPolicy:{nextRetryDelayInMs:()=>null}});
   const fail=()=>{if(epoch===this.epoch&&this.active)void this.end('disconnected',true);};
   room.on(sdk.RoomEvent.Reconnecting,fail);room.on(sdk.RoomEvent.Disconnected,()=>{if(epoch!==this.epoch||!this.active)return;const completed=this.status==='waiting'||(this.started!==null&&this.clock()-this.started>=seconds*1000);void this.end(completed?'waiting':'disconnected',!completed);});
   room.on(sdk.RoomEvent.ParticipantConnected,p=>{if(p.identity!=='worker-'+reply.id)fail();});
   await room.connect(reply.url,reply.token,{autoSubscribe:false,maxRetries:0,websocketTimeout:8000,peerConnectionTimeout:8000});
   if(epoch!==this.epoch){await room.disconnect();return;}
   if(room.name!==reply.room||room.localParticipant.identity!==reply.participant||[...room.remoteParticipants.values()].some(p=>p.identity!=='worker-'+reply.id))throw Error('LiveKit worker returned an invalid room.');
   await room.localParticipant.publishTrack(tracks[0],{source:sdk.Track.Source.Microphone});
   if(epoch!==this.epoch){await room.disconnect();return;}
   this.started=this.clock();this.report('connected');this.watchBarge();this.capTimer=setTimeout(()=>{if(epoch===this.epoch){this.stopTracks();this.report('waiting');}},(seconds+2)*1000);
   return this.id;
  }catch(e){if(epoch===this.epoch){await this.end('failed',true);throw e;}}
 }
 async end(status='idle',remoteCancel=false){const room=this.room;this.room=null;const result=super.end(status,remoteCancel);try{if(room)await room.disconnect();}catch{}return result;}
}

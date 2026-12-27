// Browser-native audio-only WebRTC client. Signaling is same-origin; the
// worker holds the Sarvam key. Never automatically re-arm a paid stream.
export class BargeIn{
 constructor({threshold=.035,frames=3}={}){this.threshold=threshold;this.frames=frames;this.hot=0;}
 sample(samples){if(!samples?.length)return false;let sum=0;for(const v of samples)sum+=v*v;const loud=Math.sqrt(sum/samples.length)>=this.threshold;this.hot=loud?Math.min(this.frames,this.hot+1):0;return this.hot>=this.frames;}
 reset(){this.hot=0;}
}
export function awaitIce(pc,{timeout=5000}={}){if(pc.iceGatheringState==='complete')return Promise.resolve();return new Promise((resolve,reject)=>{let timer;const cleanup=()=>{clearTimeout(timer);pc.removeEventListener('icegatheringstatechange',check);};const check=()=>{if(pc.iceGatheringState==='complete'){cleanup();resolve();}};pc.addEventListener('icegatheringstatechange',check);timer=setTimeout(()=>{cleanup();reject(Error('RTC network setup timed out.'));},timeout);});}
export class BrowserRtc{
 constructor({signal,cancel,onState=()=>{},onInterrupt=()=>{},media=()=>navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false}),peer=()=>new RTCPeerConnection({iceServers:[]}),ice=awaitIce,audioContext=()=>new (globalThis.AudioContext||globalThis.webkitAudioContext)(),clock=()=>Date.now()}){
  Object.assign(this,{signal,cancel,onState,onInterrupt,media,peer,ice,audioContext,clock});this.epoch=0;this.status='idle';this.guide=null;this.detector=new BargeIn();
 }
 get active(){return ['requesting','connecting','connected','waiting'].includes(this.status);}
 report(status){this.status=status;this.onState(status);}
 async start({lang,seconds,consent}){
  if(this.active||consent!==true||!['en-IN','hi-IN','te-IN'].includes(lang)||!Number.isInteger(seconds)||seconds<1||seconds>20)throw Error('Explicit worker consent required.');
  const epoch=++this.epoch;this.id=null;this.seconds=seconds;this.started=null;this.report('requesting');
  try{
   const stream=await this.media();if(epoch!==this.epoch){for(const t of stream.getTracks())t.stop();return;}
   this.stream=stream;const pc=this.pc=this.peer();this.report('connecting');
   const tracks=stream.getAudioTracks();if(tracks.length!==1)throw Error('Microphone not supported. Type instead.');
   pc.addTransceiver(tracks[0],{direction:'sendrecv',streams:[stream]});
   pc.addEventListener('connectionstatechange',()=>{if(epoch!==this.epoch)return;const s=pc.connectionState;
    if(s==='connected'){clearTimeout(this.lossTimer);clearTimeout(this.connectTimer);if(this.started===null){this.started=this.clock();this.report('connected');this.watchBarge();this.capTimer=setTimeout(()=>{if(epoch===this.epoch){this.stopTracks();this.report('waiting');}},(seconds+2)*1000);}}
    else if(['failed','closed','disconnected'].includes(s)){clearTimeout(this.lossTimer);this.lossTimer=setTimeout(()=>{if(epoch!==this.epoch||pc.connectionState==='connected')return;const completed=this.started!==null&&this.clock()-this.started>=seconds*1000;this.end(completed?'waiting':'disconnected',!completed);},s==='disconnected'?1500:0);}
   });
   const offer=await pc.createOffer();await pc.setLocalDescription(offer);await this.ice(pc);if(epoch!==this.epoch)return;
   const reply=await this.signal({lang,seconds,consent:true,type:'offer',sdp:pc.localDescription.sdp});
   if(!reply||typeof reply.id!=='string'||reply.type!=='answer'||typeof reply.sdp!=='string')throw Error('Realtime worker returned an invalid answer.');
   if(epoch!==this.epoch){await this.cancel(reply.id).catch(()=>{});return;}
   this.id=reply.id;await pc.setRemoteDescription({type:'answer',sdp:reply.sdp});
   if(epoch!==this.epoch)return;
   this.connectTimer=setTimeout(()=>{if(epoch===this.epoch&&this.status==='connecting')this.end('disconnected',true);},12000);
   return this.id;
  }catch(e){if(epoch===this.epoch){this.end('failed',true);throw e;}}
 }
 stopTracks(){if(this.stream){for(const track of this.stream.getTracks())track.stop();this.stream=null;}clearInterval(this.levelTimer);this.levelTimer=null;if(this.context){void this.context.close().catch(()=>{});this.context=null;}this.detector.reset();}
 watchBarge(){if(!this.stream)return;try{const ctx=this.context=this.audioContext(),source=ctx.createMediaStreamSource(this.stream),analyser=ctx.createAnalyser();analyser.fftSize=512;source.connect(analyser);const data=new Float32Array(analyser.fftSize);this.levelTimer=setInterval(()=>{if(!this.guide||this.guide.paused){this.detector.reset();return;}analyser.getFloatTimeDomainData(data);if(this.detector.sample(data)){this.interrupt();}},60);}catch{/* Explicit interrupt remains available if Web Audio is unsupported. */}}
 setGuidance(audio){if(this.guide&&this.guide!==audio)this.guide.pause();this.guide=audio;this.detector.reset();}
 interrupt(){if(this.guide&&!this.guide.paused){this.guide.pause();this.onInterrupt();}this.detector.reset();}
 end(status='idle',remoteCancel=false){const id=this.id;this.id=null;this.epoch++;clearTimeout(this.connectTimer);clearTimeout(this.lossTimer);clearTimeout(this.capTimer);this.stopTracks();const pc=this.pc;this.pc=null;if(pc)pc.close();this.interrupt();this.report(status);return id&&remoteCancel?Promise.resolve().then(()=>this.cancel(id)).then(()=>true,()=>false):Promise.resolve(true);}
}

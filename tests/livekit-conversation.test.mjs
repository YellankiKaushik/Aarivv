import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac,randomUUID} from 'node:crypto';
import {roomTokens,livekitConfig,livekitOrigin,armLiveKit} from '../cloud/livekit.mjs';
import {LiveKitRtc} from '../public/livekit-client.mjs';
import {Conversation} from '../public/conversation.mjs';

const env={LIVEKIT_ENABLED:'true',LIVEKIT_URL:'wss://fixture.livekit.cloud',LIVEKIT_API_KEY:'fixture_key',LIVEKIT_API_SECRET:'fixture_secret_'.repeat(4),AARIV_RTC_WORKER_URL:'https://rtc.example.test',AARIV_RTC_WORKER_TOKEN:'fixture_token_'.repeat(4)};
const decode=(token,secret)=>{const [h,p,s]=token.split('.');assert.equal(s,createHmac('sha256',secret).update(h+'.'+p).digest('base64url'));return JSON.parse(Buffer.from(p,'base64url'));};
test('LiveKit tokens are signed, short-lived, room scoped, microphone-only, and separate from cleanup/admin credentials',()=>{
 const c=livekitConfig(env),id=randomUUID(),t=roomTokens(c,id,10000);assert.ok(c);assert.equal(livekitOrigin('wss://fixture.livekit.cloud/path'),null);assert.equal(livekitOrigin('wss://evil.test'),null);
 const user=decode(t.token,c.secret),worker=decode(t.workerToken,c.secret),cleanup=decode(t.cleanupToken,c.secret);
 assert.equal(user.exp,10060);assert.equal(user.video.room,t.room);assert.equal(user.sub,t.participant);assert.deepEqual(user.video.canPublishSources,['microphone']);assert.equal(user.video.canSubscribe,false);assert.equal(user.video.canPublishData,false);assert.equal(user.video.roomAdmin,undefined);
 assert.equal(worker.video.canPublish,false);assert.equal(worker.video.canSubscribe,true);assert.equal(cleanup.video.roomAdmin,true);assert.equal(cleanup.video.room,t.room);assert.equal(cleanup.exp,10120);assert.equal(cleanup.video.roomCreate,undefined);
});
test('LiveKit arm signs server-to-worker payload and returns no worker grant or admin token',async()=>{
 const c=livekitConfig(env),input={id:randomUUID(),grant:'a'.repeat(64),lang:'te-IN',seconds:3};let calls=0;
 const data=await armLiveKit(c,input,async(url,opts)=>{calls++;assert.equal(url,c.gateway.origin+'/v1/livekit/arm');assert.equal(opts.redirect,'error');assert.equal(opts.headers['X-Aariv-Signature'],createHmac('sha256',c.gateway.secret).update(opts.headers['X-Aariv-Time']+'\n'+opts.body).digest('hex'));const body=JSON.parse(opts.body);assert.equal(body.grant,input.grant);assert.ok(body.workerToken);assert.ok(body.cleanupToken);return Response.json({ready:true,private:'must not return'});});
 assert.deepEqual(Object.keys(data).sort(),['id','participant','room','token','url']);assert.equal(calls,1);await assert.rejects(armLiveKit(c,input,async()=>new Response('',{status:503})),/no automatic retry/);
});
const fixture=({join,sdkFailure=false,clock=()=>0}={})=>{
 const id=randomUUID(),calls=[],track={stops:0,stop(){this.stops++;}},reply={id,url:env.LIVEKIT_URL,token:'fixture',room:'aariv-'+id,participant:'user-'+id};let room,media=0;
 class Room{constructor(opts){assert.equal(opts.reconnectPolicy.nextRetryDelayInMs(),null);room=this;this.events={};this.remoteParticipants=new Map();this.localParticipant={identity:reply.participant,publishTrack:async(t,o)=>{assert.equal(t,track);assert.equal(o.source,'microphone');}};}on(e,fn){this.events[e]=fn;}async connect(url,token,opts){assert.equal(url,reply.url);assert.equal(opts.autoSubscribe,false);assert.equal(opts.maxRetries,0);this.name=reply.room;}async disconnect(){this.disconnected=true;}}
 const c=new LiveKitRtc({join:join||(async()=>reply),cancel:async id=>calls.push(id),media:async()=>{media++;return {getTracks:()=>[track],getAudioTracks:()=>[track]};},audioContext:()=>{throw Error('fixture');},clock,sdk:async()=>{if(sdkFailure)throw Error('Install the optional LiveKit browser SDK first.');return {Room,RoomEvent:{Reconnecting:'reconnect',Disconnected:'disconnect',ParticipantConnected:'participant'},Track:{Source:{Microphone:'microphone'}}};}});
 return {c,id,calls,track,reply,room:()=>room,media:()=>media};
};
test('embedded client checks SDK before microphone or room, joins once, publishes audio and cancels on network loss',async()=>{
 const missing=fixture({sdkFailure:true,join:async()=>assert.fail('no room request')});await assert.rejects(missing.c.start({lang:'en-IN',seconds:2,consent:true}),/SDK/);assert.equal(missing.media(),0);
 const f=fixture();await assert.rejects(f.c.start({lang:'en-IN',seconds:2,consent:false}),/consent/);assert.equal(await f.c.start({lang:'en-IN',seconds:2,consent:true}),f.id);f.room().events.reconnect();await new Promise(r=>setImmediate(r));assert.equal(f.c.status,'disconnected');assert.equal(f.track.stops,1);assert.deepEqual(f.calls,[f.id]);assert.equal(f.room().disconnected,true);assert.equal(f.media(),1);
});
test('normal end of bounded capture keeps final receipt available instead of cancelling it',async()=>{let now=0;const f=fixture({clock:()=>now});await f.c.start({lang:'hi-IN',seconds:2,consent:true});now=2500;f.room().events.disconnect();await new Promise(r=>setImmediate(r));assert.equal(f.c.status,'waiting');assert.deepEqual(f.calls,[]);assert.equal(f.track.stops,1);await f.c.end();});
test('conversation requires review, retries only by user, ignores stale transcripts, and bounds separately approved history',()=>{
 const c=new Conversation();for(let i=0;i<8;i++){const id='turn-'+i;c.begin(id,'te-IN');assert.equal(c.receive('stale','ignore'),false);assert.equal(c.receive(id,'question '+i),true);assert.throws(()=>c.approveQuestion(''));c.approveQuestion('edited '+i);c.recoverQuestion();c.approveQuestion('edited '+i);c.receiveReply('answer '+i);c.approveReply('approved '+i);c.recoverReply();c.approveReply('approved '+i);c.complete();assert.equal(c.begin(id,'te-IN'),null);}
 assert.equal(c.turns.length,6);assert.deepEqual(c.context(),[{question:'edited 6',reply:'approved 6'},{question:'edited 7',reply:'approved 7'}]);c.reset();assert.deepEqual(c.context(),[]);
});
test('late response cannot overwrite a new reviewed conversation and task capture releases the turn',()=>{const c=new Conversation();c.begin('old','en-IN');c.receive('old','Old question');c.approveQuestion('Old question');c.cancel();c.begin('new','te-IN');c.receive('new','New question');c.approveQuestion('New question');assert.equal(c.receiveReply('Late old answer','old'),false);c.recoverQuestion('old');assert.equal(c.current.state,'answering');c.recoverQuestion('new');assert.equal(c.useForCapture('old','wrong'),null);const text='original untruncated transcript '.repeat(50);assert.equal(c.useForCapture('new',text),text.trim());assert.equal(c.current,null);assert.equal(c.begin('new','te-IN'),null);});

import {documentFixture} from './document-fixture.mjs';
// Explicit operator-only live verification. No invocation from CI/build/startup.
import {Sarvam,checkWav,checkPng,checkPdf} from '../api/sarvam.mjs';
import {isoDay} from '../src/domain.mjs';
import {lookup} from 'node:dns/promises';
import {mkdir,readFile,writeFile,stat} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {resolve} from 'node:path';
const [profile,...args]=process.argv.slice(2),confirmed=args.includes('--confirm-paid');
const allowed=['smoke','catalog','saaras','bulbul','mayura','translate','document','prism','dictate','coach','transliterate','identify','embedding'];
const client=new Sarvam(),id=`operator-${randomUUID()}`,dir=resolve('.aariv-data','verification');
const lang=args.find(x=>x.startsWith('--lang='))?.slice(7)||'en-IN';
const file=args.find(x=>x.startsWith('--file='))?.slice(7);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function media(ext,max,validate){if(!file||!file.toLowerCase().endsWith(ext)||(await stat(file)).size>max)throw Error(`Provide an authorized ${ext} fixture within ${max} bytes using --file=PATH`);const bytes=await readFile(file);validate(bytes);return bytes.toString('base64');}
if(!allowed.includes(profile)||!confirmed||!client.config()||!['en-IN','hi-IN','te-IN'].includes(lang)){console.error('Refused: select profile, use --confirm-paid, valid language, and enable both private live flags.');process.exit(2);}
let result={profile,at:new Date().toISOString(),status:'failed',trace:[]};
try{
  // DNS preflight consumes no provider credits. No retries or fallback paid calls.
  await lookup('api.sarvam.ai');
  let r;
  switch(profile){
    case 'catalog':r=await client.listModels(id);break;
    case 'smoke':r=await client.extract(id,{raw:'Read for 10 minutes.',lang,day:isoDay()});break;
    case 'saaras':r=await client.transcribe(id,{audio:await media('.wav',2_000_000,checkWav),lang});break;
    case 'dictate':r=await client.dictate(id,{audio:await media('.wav',2_000_000,checkWav),lang});break;
    case 'bulbul':r=await client.speak(id,{raw:lang==='hi-IN'?'नमस्ते। आज एक छोटा कदम लें।':lang==='te-IN'?'నమస్కారం. ఈ రోజు ఒక చిన్న అడుగు వేయండి.':'Hello. Take one small step today.',lang});break;
    case 'mayura':case 'translate':r=await client.translate(id,{raw:'Read chapter 2 for 10 minutes.',from:'en-IN',to:lang==='en-IN'?'te-IN':lang,model:profile==='mayura'?'mayura:v1':'sarvam-translate:v1'});break;
    case 'transliterate':r=await client.transliterate(id,{raw:'namaste 2',from:'en-IN',to:'hi-IN'});break;
    case 'identify':r=await client.identifyLanguage(id,{raw:'Read chapter two.'});break;
    case 'embedding':r=await client.rankEvidence(id,{question:'How do I reset my password?',sources:[{quote:'Open account settings to change your password.'},{quote:'Read the chapter before class.'}]});break;
    case 'prism':r=await client.classify(id,{raw:'Read chapter two before class tomorrow.'});break;
    case 'coach':r=await client.coach(id,{task:'Read chapter two',question:'How should I begin?',lang});break;
    case 'document':{
      const fixture=documentFixture(file);r=await client.docStart(id,{image:await media(fixture.ext,1_000_000,fixture.validate),format:fixture.format,lang});const job=r.id;
      // Poll only the known job, no new extraction and no retry on error.
      for(let i=0;i<3&&['pending','processing','in_progress','queued','running'].includes(r.status);i++){await sleep(10000);r=await client.docGet(id,{id:job});}
      if(!r.sourceText)throw Error(`Document job did not yield reviewed text in bounded window: ${r.status}`);break;
    }
  }
  result={...result,status:'schema-valid',model:r.model??null,fields:Object.keys(r).filter(k=>!['audio'].includes(k)),taskCount:r.tasks?.length??null,trace:client.status().trace};
  if(profile==='smoke'){
    const task=r.tasks?.[0];const expected={singleTask:r.tasks?.length===1,duration10:task?.duration===10,deadlineUnknown:task?.due===null,noDependencies:task?.dependsOn?.length===0,quotedDuration:typeof task?.source==='string'&&task.source.includes('10 minutes'),titleMatches:lang!=='en-IN'||typeof task?.title==='string'&&/read/i.test(task.title)};
    result.smokeExpectation=expected;
    if(!Object.values(expected).every(Boolean)){result.status='schema-valid-but-smoke-mismatch';result.error='smoke_expectation';result.message='Validated proposal differed from the known synthetic note; inspect the private artifact before any further paid call.';process.exitCode=1;}
  }
  // Private artifacts retained only for explicit human language/audio review.
  await mkdir(dir,{recursive:true});const base=resolve(dir,id);await writeFile(base+'.response.json',JSON.stringify({...r,audio:undefined},null,2),{flag:'wx'});if(r.audio)await writeFile(base+'.wav',Buffer.from(r.audio,'base64'),{flag:'wx'});
  result.humanReviewArtifact=base+'.response.json';if(r.audio)result.audioArtifact=base+'.wav';
}catch(e){result={...result,status:'failed',error:e.code||'verification_error',message:e.message,trace:client.status().trace};process.exitCode=1;}
await mkdir(dir,{recursive:true});await writeFile(resolve(dir,id+'.evidence.json'),JSON.stringify(result,null,2),{flag:'wx'});console.log(JSON.stringify(result,null,2));

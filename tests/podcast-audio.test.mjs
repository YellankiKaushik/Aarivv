import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeWavFiles} from '../src/podcast-audio.mjs';
import {readFileSync} from 'node:fs';
import {Workflows} from '../public/workflows.mjs';
const chunk=(tag,body)=>{const head=Buffer.alloc(8);head.write(tag);head.writeUInt32LE(body.length,4);return Buffer.concat([head,body,Buffer.alloc(body.length%2)]);};
function wav(samples,rate=22050,metadata=false){
  const fmt=Buffer.alloc(16);fmt.writeUInt16LE(1,0);fmt.writeUInt16LE(1,2);fmt.writeUInt32LE(rate,4);fmt.writeUInt32LE(rate*2,8);fmt.writeUInt16LE(2,12);fmt.writeUInt16LE(16,14);
  const data=Buffer.alloc(samples.length*2);samples.forEach((x,i)=>data.writeInt16LE(x,i*2));
  const body=Buffer.concat([Buffer.from('WAVE'),chunk('fmt ',fmt),...(metadata?[chunk('LIST',Buffer.from('odd'))]:[]),chunk('data',data)]);
  return Uint8Array.from(chunk('RIFF',body)).buffer;
}
test('Apache cookbook podcast WAV port joins original samples in order and strips padded metadata',async()=>{
  const out=mergeWavFiles([wav([1,2],22050,true),wav([-3,4])]);
  assert.equal(out.type,'audio/wav');assert.deepEqual(new Uint8Array(await out.arrayBuffer()),new Uint8Array(wav([1,2,-3,4])));
});
test('Cookbook port refuses mixed formats, corrupt chunks, non-WAV and oversized segment count',()=>{
  assert.throws(()=>mergeWavFiles([wav([1]),wav([2],16000)]),/audio format/);
  const damaged=wav([1]);new DataView(damaged).setUint32(16,0xffffffff,true);assert.throws(()=>mergeWavFiles([damaged]),/Malformed/);
  assert.throws(()=>mergeWavFiles([new ArrayBuffer(44)]),/valid WAV/);
  assert.throws(()=>mergeWavFiles(Array(5).fill(wav([1]))),/one to four/);
});
test('Learning calls one explicitly approved audio segment; assembling is local-only and source-scoped',()=>{
  const workflows=readFileSync('public/workflows.mjs','utf8');
  const next=workflows.slice(workflows.indexOf("case 'int-podcast-next':"),workflows.indexOf("case 'int-podcast-merge':"));
  assert.match(next,/check\(\)/);assert.equal((next.match(/await api\(/g)||[]).length,1);
  assert.match(next,/line\.quote/);assert.match(next,/state\.docs\.some/);
  const merge=workflows.slice(workflows.indexOf("case 'int-podcast-merge':"),workflows.indexOf("case 'int-podcast-clear':"));
  assert.match(merge,/mergeWavFiles/);assert.doesNotMatch(merge,/api\(|fetch\(/);
});
test('Learning UI action handlers require consent per source segment and assemble only after all segments with no extra call',async()=>{
  const w=new Workflows(),doc={id:'doc1',name:'Study',text:'A source sentence sufficiently long.\nA second source sentence sufficiently long.'};
  const state={docs:[doc],settings:{lang:'en-IN'}};
  const nodes={'int-source':{value:doc.id},'int-consent':{checked:false}};
  const old=globalThis.document;globalThis.document={getElementById:id=>nodes[id]};let calls=[];
  try{
    const ctx={state,render(){},notice(){},api:async(route,body)=>{calls.push({route,body});return {audio:Buffer.from(wav([calls.length])).toString('base64'),mime:'audio/wav'};}};
    await w.act('int-digest',ctx);
    await assert.rejects(w.act('int-podcast-next',ctx),/Approve/);assert.equal(calls.length,0);
    nodes['int-consent'].checked=true;await w.act('int-podcast-next',ctx);
    assert.equal(calls[0].body.raw,'A source sentence sufficiently long.');assert.equal(calls[0].body.speaker,'priya');
    await assert.rejects(w.act('int-podcast-merge',ctx),/all selected/);
    await w.act('int-podcast-next',ctx);await w.act('int-podcast-merge',ctx);
    assert.equal(calls.length,2);assert.equal(calls[1].body.speaker,'shubh');assert.deepEqual(new Uint8Array(await w.podcastMerged.arrayBuffer()),new Uint8Array(wav([1,2])));
    state.docs=[];await assert.rejects(w.act('int-podcast-next',ctx),/current source/);
  }finally{w.clear();if(old===undefined)delete globalThis.document;else globalThis.document=old;}
});

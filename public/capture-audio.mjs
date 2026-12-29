// Browser-only, explicitly selected short audio. No provider/network access.
export const MAX_CAPTURE_BYTES=2_000_000;
export const MAX_CAPTURE_SECONDS=30;
export const CAPTURE_ACCEPT='.wav,.mp3,.m4a,.ogg,.webm,audio/wav,audio/mpeg,audio/mp4,audio/ogg,audio/webm';
const bad=()=>Error('Choose a WAV, MP3, M4A, Ogg or WebM audio clip up to 2 MB.');
export function admitAudio(name,bytes){
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength<12||bytes.byteLength>MAX_CAPTURE_BYTES)throw bad();
 const extension=String(name).toLowerCase().match(/\.([a-z0-9]+)$/)?.[1],v=new Uint8Array(bytes);
 const tag=(at,s)=>[...s].every((c,i)=>v[at+i]===c.charCodeAt(0));
 const kinds={wav:()=>bytes.byteLength>=44&&tag(0,'RIFF')&&tag(8,'WAVE'),mp3:()=>tag(0,'ID3')||(v[0]===255&&(v[1]&224)===224),m4a:()=>tag(4,'ftyp'),ogg:()=>tag(0,'OggS'),webm:()=>v[0]===0x1a&&v[1]===0x45&&v[2]===0xdf&&v[3]===0xa3};
 if(!Object.hasOwn(kinds,extension)||!kinds[extension]())throw bad();
 return extension;
}
export async function decodeShortAudio(bytes,{Context=globalThis.AudioContext||globalThis.webkitAudioContext}={}){
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength<12||bytes.byteLength>MAX_CAPTURE_BYTES)throw bad();
 if(!Context)throw Error('Audio decoding is not supported by this browser. Use WAV in a supported browser or type instead.');
 let context,decoded;
 try{context=new Context();decoded=await context.decodeAudioData(bytes);}
 catch{throw Error('This audio format could not be decoded by your browser. Choose a WAV clip or type instead.');}
 finally{if(context)await context.close().catch(()=>{});}
 if(!Number.isFinite(decoded?.duration)||decoded.duration<=0||decoded.duration>MAX_CAPTURE_SECONDS)throw Error('Audio must be at most 30 seconds.');
 return decoded;
}

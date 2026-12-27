// Strict small ZIP page-image admission. Reject nested paths, links, metadata,
// descriptors, extra fields, encryption and all non-image members. Canonical
// output uses stored entries and sequential filenames; no raw archive sent.
import {inflateRawSync,crc32} from 'node:zlib';
const MAX=1_000_000;
const fail=()=>{throw Error('Use a ZIP of 1-5 root-level PNG/JPEG pages (maximum 1 MB, no nested folders or encrypted entries).');};
const safeName=x=>/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}\.(?:png|jpe?g)$/i.test(x)&&!x.includes('..');
export function readPageZip(bytes,validateImage){
 if(!Buffer.isBuffer(bytes)||bytes.length<100||bytes.length>MAX)fail();
 const e=bytes.length-22;if(bytes.readUInt32LE(e)!==0x06054b50||bytes.readUInt16LE(e+4)||bytes.readUInt16LE(e+6)||bytes.readUInt16LE(e+20))fail();
 const count=bytes.readUInt16LE(e+10),size=bytes.readUInt32LE(e+12),start=bytes.readUInt32LE(e+16);
 if(count<1||count>5||bytes.readUInt16LE(e+8)!==count||start<1||start+size!==e)fail();
 let p=start,total=0,pixels=0;const entries=[],ranges=[],seen=new Set();
 for(let i=0;i<count;i++){
  if(p+46>e||bytes.readUInt32LE(p)!==0x02014b50)fail();
  const flags=bytes.readUInt16LE(p+8),method=bytes.readUInt16LE(p+10),checksum=bytes.readUInt32LE(p+16),compressed=bytes.readUInt32LE(p+20),plain=bytes.readUInt32LE(p+24),n=bytes.readUInt16LE(p+28),extra=bytes.readUInt16LE(p+30),comment=bytes.readUInt16LE(p+32),disk=bytes.readUInt16LE(p+34),attr=bytes.readUInt32LE(p+38),off=bytes.readUInt32LE(p+42);
  if(flags&~0x800||![0,8].includes(method)||!plain||plain>MAX||!compressed||compressed>MAX||extra||comment||disk||p+46+n>e||(attr>>>16&0xf000)===0xa000)fail();
  const name=bytes.subarray(p+46,p+46+n).toString('ascii');if(!safeName(name)||seen.has(name.toLowerCase()))fail();seen.add(name.toLowerCase());p+=46+n;
  if(off+30+n>start||bytes.readUInt32LE(off)!==0x04034b50||bytes.readUInt16LE(off+6)!==flags||bytes.readUInt16LE(off+8)!==method||bytes.readUInt32LE(off+14)!==checksum||bytes.readUInt32LE(off+18)!==compressed||bytes.readUInt32LE(off+22)!==plain||bytes.readUInt16LE(off+26)!==n||bytes.readUInt16LE(off+28)!==0||!bytes.subarray(off+30,off+30+n).equals(Buffer.from(name,'ascii')))fail();
  const begin=off+30+n,end=begin+compressed;if(end>start||ranges.some(([a,b])=>off<b&&end>a))fail();ranges.push([off,end]);total+=plain;if(total>MAX)fail();
  const data=method===0?bytes.subarray(begin,end):inflateRawSync(bytes.subarray(begin,end),{maxOutputLength:plain});if(data.length!==plain||crc32(data)!==checksum)fail();
  const format=name.toLowerCase().endsWith('.png')?'png':'jpg';const dims=validateImage(data,format);if(!dims||!Number.isSafeInteger(dims.width*dims.height)||(pixels+=dims.width*dims.height)>8_000_000)fail();
  if(format==='png'){for(let off=8;off<data.length;){const tag=data.toString('ascii',off+4,off+8);if(!['IHDR','PLTE','tRNS','IDAT','IEND','sRGB','gAMA','pHYs','cHRM','sBIT','bKGD'].includes(tag))fail();off+=12+data.readUInt32BE(off);}}
  entries.push({name,format,data});
 }
 ranges.sort((a,b)=>a[0]-b[0]);if(p!==e||ranges[0][0]!==0||ranges.at(-1)[1]!==start||ranges.some((r,i)=>i&&r[0]!==ranges[i-1][1]))fail();
 return entries.sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true}));
}
export function canonicalPageZip(entries){
 if(!Array.isArray(entries)||entries.length<1||entries.length>5)fail();let offset=0;const local=[],central=[];
 for(const [i,entry] of entries.entries()){
  if(!['png','jpg'].includes(entry.format)||!Buffer.isBuffer(entry.data)||entry.data.length<1)fail();
  const name=Buffer.from('page-'+String(i+1).padStart(2,'0')+'.'+entry.format),data=entry.data,crc=crc32(data);
  const l=Buffer.alloc(30);l.writeUInt32LE(0x04034b50);l.writeUInt16LE(20,4);l.writeUInt32LE(crc,14);l.writeUInt32LE(data.length,18);l.writeUInt32LE(data.length,22);l.writeUInt16LE(name.length,26);local.push(l,name,data);
  const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt32LE(crc,16);c.writeUInt32LE(data.length,20);c.writeUInt32LE(data.length,24);c.writeUInt16LE(name.length,28);c.writeUInt32LE(offset,42);central.push(c,name);offset+=l.length+name.length+data.length;
 }
 const directory=Buffer.concat(central),e=Buffer.alloc(22);e.writeUInt32LE(0x06054b50);e.writeUInt16LE(entries.length,8);e.writeUInt16LE(entries.length,10);e.writeUInt32LE(directory.length,12);e.writeUInt32LE(offset,16);if(offset+directory.length+22>MAX)fail();return Buffer.concat([...local,directory,e]);
}

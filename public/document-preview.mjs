// Non-executing local page preview of bounded images or ZIP_STORED page archive.
const MAX=1_000_000,PIXELS=8_000_000;
const fail=()=>{throw Error('Local preview needs bounded PNG/JPEG pages or a prepared stored page ZIP.');};
function crc32(bytes){let c=0xffffffff;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
function dimensions(bytes,format){const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 if(format==='png'){
  if(bytes.length<45||![137,80,78,71,13,10,26,10].every((x,i)=>bytes[i]===x)||v.getUint32(8)!==13||String.fromCharCode(...bytes.slice(12,16))!=='IHDR')fail();
  const width=v.getUint32(16),height=v.getUint32(20);let at=8,header=false,idat=false,closed=false,chunks=0;const allowed=new Set(['IHDR','PLTE','tRNS','IDAT','IEND','sRGB','gAMA','pHYs','cHRM','sBIT','bKGD']);
  while(at+12<=bytes.length){const n=v.getUint32(at),end=at+12+n,tag=String.fromCharCode(...bytes.subarray(at+4,at+8));if(end>bytes.length||++chunks>2048||!allowed.has(tag)||crc32(bytes.subarray(at+4,end-4))!==v.getUint32(end-4))fail();if(!header&&tag!=='IHDR'||header&&tag==='IHDR')fail();if(tag==='IHDR'){if(n!==13||bytes[26]!==0||bytes[27]!==0||bytes[28]>1)fail();header=true;}if(tag==='IDAT'){if(closed)fail();idat=true;}else if(idat&&tag!=='IEND')closed=true;if(tag==='IEND'){if(n!==0||!idat||end!==bytes.length)fail();return [width,height];}at=end;}
  fail();
 }
 // Inspect the complete baseline/progressive JPEG markers, not only the SOF
 // header, before handing bytes to the browser image decoder.
 if(bytes.length<30||v.getUint16(0)!==0xffd8)fail();let p=2,dims=null,scans=0,entropy=false,quant=false,huffman=false;
 while(p<bytes.length){if(entropy){while(p<bytes.length&&bytes[p]!==255)p++;if(p+1>=bytes.length)fail();if(bytes[p+1]===0||bytes[p+1]>=0xd0&&bytes[p+1]<=0xd7){p+=2;continue;}entropy=false;}if(bytes[p++]!==255)fail();while(bytes[p]===255)p++;const tag=bytes[p++];if(tag===0xd9){if(!dims||!scans||!quant||!huffman||p!==bytes.length)fail();return dims;}if(![0xe0,0xdb,0xc4,0xc0,0xc2,0xdd,0xda].includes(tag)||p+2>bytes.length)fail();const n=v.getUint16(p),q=p+2,end=p+n;if(n<2||end>bytes.length)fail();if(tag===0xe0&&(n!==16||String.fromCharCode(...bytes.subarray(q,q+5))!=='JFIF\0'||bytes[q+12]||bytes[q+13]))fail();if(tag===0xc0||tag===0xc2){if(dims||n<11||bytes[q]!==8)fail();const height=v.getUint16(q+1),width=v.getUint16(q+3),components=bytes[q+5];if(!width||!height||width*height>PIXELS||![1,3].includes(components)||n!==8+3*components)fail();dims=[width,height];}if(tag===0xdb){if(n<67)fail();quant=true;}if(tag===0xc4){if(n<20)fail();huffman=true;}if(tag===0xda){if(!dims||n<8||++scans>32)fail();entropy=true;}p=end;}fail();}
export function previewPages(bytes,format){
 if(!(bytes instanceof Uint8Array)||bytes.length>MAX||bytes.length<30)fail();
 let total=0;const check=(data,kind,name)=>{const [width,height]=dimensions(data,kind);if(!width||!height||(total+=width*height)>PIXELS)fail();return {bytes:data,mime:kind==='png'?'image/png':'image/jpeg',name,width,height};};
 if(['png','jpg'].includes(format))return [check(bytes,format,'page-01')];
 if(format!=='zip')fail();
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),e=bytes.length-22;
 if(v.getUint32(e,true)!==0x06054b50||v.getUint16(e+4,true)||v.getUint16(e+6,true)||v.getUint16(e+20,true))fail();
 const count=v.getUint16(e+10,true),start=v.getUint32(e+16,true),sz=v.getUint32(e+12,true);
 if(count<1||count>5||v.getUint16(e+8,true)!==count||start<1||start+sz!==e)fail();
 let p=start,entries=[],ranges=[],names=new Set();
 for(let i=0;i<count;i++){
  if(p+46>e||v.getUint32(p,true)!==0x02014b50)fail();
  const flags=v.getUint16(p+8,true),method=v.getUint16(p+10,true),crc=v.getUint32(p+16,true),compressed=v.getUint32(p+20,true),plain=v.getUint32(p+24,true),n=v.getUint16(p+28,true),extra=v.getUint16(p+30,true),comment=v.getUint16(p+32,true),disk=v.getUint16(p+34,true),attr=v.getUint32(p+38,true),off=v.getUint32(p+42,true);
  if(flags&~0x800||method!==0||compressed!==plain||!plain||extra||comment||disk||(attr>>>16&0xf000)===0xa000||n>84||p+46+n>e||off+30+n>start)fail();
  const name=String.fromCharCode(...bytes.slice(p+46,p+46+n)),kind=name.toLowerCase().endsWith('.png')?'png':'jpg';
  if(!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}\.(?:png|jpe?g)$/i.test(name)||name.includes('..')||names.has(name.toLowerCase()))fail();names.add(name.toLowerCase());
  if(v.getUint32(off,true)!==0x04034b50||v.getUint16(off+6,true)!==flags||v.getUint16(off+8,true)!==method||v.getUint32(off+14,true)!==crc||v.getUint32(off+18,true)!==plain||v.getUint32(off+22,true)!==plain||v.getUint16(off+26,true)!==n||v.getUint16(off+28,true)||String.fromCharCode(...bytes.slice(off+30,off+30+n))!==name)fail();
  const end=off+30+n+plain;if(end>start||ranges.some(([a,b])=>off<b&&end>a))fail();ranges.push([off,end]);const data=bytes.slice(off+30+n,end);if(crc32(data)!==crc)fail();entries.push(check(data,kind,name));p+=46+n;
 }
 ranges.sort((a,b)=>a[0]-b[0]);if(p!==e||ranges[0][0]!==0||ranges.at(-1)[1]!==start||ranges.some((x,i)=>i&&x[0]!==ranges[i-1][1]))fail();
 return entries.sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true}));
}
export function documentFormat(name){const ext=String(name||'').toLowerCase().split('.').at(-1);const formats={png:'png',jpg:'jpg',jpeg:'jpg',tif:'tiff',tiff:'tiff',pdf:'pdf',zip:'zip'};return Object.hasOwn(formats,ext)?formats[ext]:null;}

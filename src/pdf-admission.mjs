// Conservative admission for small static, classic-xref, flat-page-tree PDFs.
// This is NOT a general PDF parser, sanitizer or malware scanner. No PDF is
// rendered/executed locally; unsupported structures fail closed before upload.
export function admitStaticPdf(bytes){
 const reject=()=>{throw Error('Use a static PDF of 1–5 pages (classic cross-reference, no encryption, interactive content or embedded files), up to 1 MB; otherwise export individual pages to PNG.');};
 if(!Buffer.isBuffer(bytes)||bytes.length<100||bytes.length>1_000_000)reject();
 const raw=bytes.toString('latin1');
 if(!/^%PDF-1\.[0-7][\r\n]/.test(raw))reject();
 const end=/startxref\s+(\d+)\s+%%EOF\s*$/.exec(raw);if(!end||[...raw.matchAll(/%%EOF/g)].length!==1)reject();
 const start=Number(end[1]);if(!Number.isSafeInteger(start)||start<9||start>=end.index||!/^xref\s/.test(raw.slice(start)))reject();
 // Decode names' hexadecimal escapes before checking for active structures.
 const names=raw.replace(/\/[^\s<>\[\]()/%]+/g,n=>n.replace(/#([0-9a-f]{2})/gi,(_,h)=>String.fromCharCode(parseInt(h,16))));
 if(/\/(?:Encrypt|ObjStm|XRef|Prev|XRefStm|JavaScript|JS|AA|OpenAction|Launch|Action|URI|GoToR|GoToE|SubmitForm|ImportData|RichMedia|EmbeddedFile|EmbeddedFiles|Filespec|AcroForm|XFA|Annots|Collection|Movie|Sound|3D|Rendition|F|FFilter|FDecodeParms)\b/.test(names))reject();
 const pageCount=[...names.matchAll(/\/Type\s*\/Page\b/g)].length,counts=[...names.matchAll(/\/Count\s+(\d+)\b/g)];
 if(pageCount<1||pageCount>5||[...names.matchAll(/\/Type\s*\/Pages\b/g)].length!==1||counts.length!==1||Number(counts[0][1])!==pageCount)reject();
 const kids=[...names.matchAll(/\/Kids\s*\[([^\]]+)\]/g)];if(kids.length!==1||[...kids[0][1].matchAll(/\d+\s+0\s+R\b/g)].length!==pageCount)reject();
 const section=raw.slice(start,end.index);const match=/^xref\s+0\s+(\d+)\s*\r?\n([\s\S]*?)trailer\s*<<([\s\S]*?)>>\s*$/.exec(section);if(!match)reject();
 const count=Number(match[1]);if(!Number.isSafeInteger(count)||count<4||count>80)reject();
 const rows=match[2].trim().split(/\r?\n/);if(rows.length!==count||!/^0000000000\s+65535\s+f\s*$/.test(rows[0])||!new RegExp(`/Size\\s+${count}\\b`).test(match[3])||! /\/Root\s+\d+\s+0\s+R\b/.test(match[3]))reject();
 for(let i=1;i<count;i++){const r=/^(\d{10})\s+(\d{5})\s+([nf])\s*$/.exec(rows[i]);if(!r||r[3]!=='n'||r[2]!=='00000')reject();const offset=Number(r[1]);if(offset<9||offset>=start||!new RegExp(`^${i}\\s+0\\s+obj\\b`).test(raw.slice(offset)))reject();}
 return {pages:pageCount};
}

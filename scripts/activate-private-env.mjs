// Narrow, value-preserving config edit. Only authorized non-secret activation
// flags or the explicit owner UUID may be changed. No values are printed.
import {readFileSync,writeFileSync,renameSync,mkdirSync,lstatSync,unlinkSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {parseEnv} from 'node:util';

export function patchPrivateEnv(original,key,value){
 const bools=['LIVEKIT_ENABLED','NOTION_ENABLED','CALENDAR_ENABLED','RAGFLOW_ENABLED','RAGFLOW_MUTATIONS_ENABLED','ACTUAL_ENABLED','ACTUAL_SERVICE_ENABLED'];
 const title=key==='NOTION_TITLE_PROPERTY'&&typeof value==='string'&&value.trim()===value&&value.length>0&&value.length<=240&&!/[\r\n\x00-\x1f\\]/.test(value);
 if(!(title||bools.includes(key)&&['true','false'].includes(value)||key==='AARIV_EXTERNAL_OWNER_ID'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(value)))throw Error('Unsupported environment activation');
 const before=parseEnv(original),eol=original.includes('\r\n')?'\r\n':'\n',pattern=new RegExp('^([ \t]*(?:export[ \t]+)?'+key+'[ \t]*=)[^\\r\\n]*','gm'),matches=[...original.matchAll(pattern)];
 if(matches.length>1)throw Error('Duplicate assignment; private configuration unchanged');
 if(key==='AARIV_EXTERNAL_OWNER_ID'&&before[key]&&before[key]!==value)throw Error('Existing external owner differs; no replacement');
 if(before[key]===value)return original;
 const encoded=title?(value.includes("'")?(value.includes('"')?null:'"'+value+'"'):"'"+value+"'"):value;if(encoded===null)throw Error('Unsafe title property quoting');
 const text=matches.length?original.replace(pattern,(_,prefix)=>prefix+encoded):original+(original.endsWith('\n')?'':eol)+key+'='+encoded+eol,after=parseEnv(text);
 if(after[key]!==value||Object.keys(before).some(k=>k!==key&&before[k]!==after[k]))throw Error('Unrelated assignment changed; refusal');return text;
}
export function activatePrivateEnv(key,value){
 const info=lstatSync('.env');if(!info.isFile()||info.isSymbolicLink())throw Error('Private .env is not a regular file');const raw=readFileSync('.env','utf8'),text=patchPrivateEnv(raw,key,value);if(raw===text)return false;
 mkdirSync('.aariv-data',{recursive:true});const dataInfo=lstatSync('.aariv-data');if(dataInfo.isSymbolicLink()||!dataInfo.isDirectory())throw Error('Invalid private data directory');
 const tmp='.aariv-data/env-activation-'+randomUUID();try{writeFileSync(tmp,text,{flag:'wx',encoding:'utf8',mode:0o600});if(readFileSync('.env','utf8')!==raw)throw Error('Private environment changed while verifying');renameSync(tmp,'.env');}finally{try{unlinkSync(tmp);}catch{}}return true;
}

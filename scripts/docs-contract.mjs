// Public normative metadata, exact owner originals when available, and portable link validation.
// Never copies or prints the private original specifications.
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync,statSync} from 'node:fs';
import {resolve,relative,isAbsolute,dirname,sep} from 'node:path';
import {createHash} from 'node:crypto';

export const docsPaths=Object.freeze({contract:'docs/product/spec-contract.json',trace:'docs/development/traceability.json',architecture:'docs/architecture/DEEP_TECHNICAL_ARCHITECTURE.md',index:'docs/development/TRACEABILITY.md',closure:'docs/release/DEVELOPMENT_CLOSURE_REGISTER.md'});
const originalPaths={v3:'AARIV_CODEX_MASTER_BUILD_PROMPT_V3_FINAL.md',mobile:'AARIV_CODEX_MOBILE_FIRST_INTEGRATION_AND_RELEASE_PLAN.md'};
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const clean=l=>l.replace(/\s*`\[(REQUIRED|OWNER|CONDITIONAL|EVIDENCE|DECISION|RISK)\]`/g,'');
const patterns={sections:/^# \d+\. /,subsections:/^## \d+\.\d+ /,appendices:/^## Appendix [A-J]/};
const headings=(text,rx)=>text.split(/\r?\n/).filter(l=>rx.test(l)).map(clean);
const prefixes={fr:'FR',nfr:'NFR',sv:'SV',ext:'EXT',wf:'WF',lev:'LEV',at:'AT',sec:'SEC',imp:'IMP'};

function originalMetadata(spec){
 const boundary=spec.indexOf('# Part II');assert.ok(boundary>=0,'Missing owner Part II');
 const part=spec.slice(boundary),part1=spec.slice(0,boundary),section=part1.slice(part1.indexOf('## 27. Final V3'));
 const requirements={};for(const [field,prefix] of Object.entries(prefixes)){
  const body=['AT','IMP','SEC'].includes(prefix)?part1:section,pattern=prefix==='SEC'?/^- (SEC-\d+)/gm:new RegExp('^\\| ('+prefix+'-\\d+)','gm');
  requirements[field]=[...body.matchAll(pattern)].map(m=>m[1]);
 }
 return {headings:Object.fromEntries(Object.entries(patterns).map(([k,p])=>[k,headings(part,p)])),requirements};
}

export function readDocsContract(root=process.cwd()){
 const read=p=>readFileSync(resolve(root,p),'utf8');
 const contract=JSON.parse(read(docsPaths.contract)),trace=JSON.parse(read(docsPaths.trace)),architecture=read(docsPaths.architecture);
 assert.equal(contract.schema,1);const checkedOriginals=[];
 for(const [key,p] of Object.entries(originalPaths)){
  assert.match(contract.sourceHashes[key],/^[a-f0-9]{64}$/);
  const file=resolve(root,p);if(!existsSync(file))continue;
  const bytes=readFileSync(file);assert.equal(sha(bytes),contract.sourceHashes[key],'Private original hash mismatch: '+key);checkedOriginals.push(key);
  if(key==='v3'){const meta=originalMetadata(bytes.toString('utf8'));assert.deepEqual(meta.headings,contract.headings);assert.deepEqual(meta.requirements,contract.requirements);}
 }
 assert.equal(trace.sourceSha256,contract.sourceHashes.v3);assert.deepEqual(trace.phase5.specHashes,contract.sourceHashes);
 for(const [key,count] of [['sections',49],['subsections',218],['appendices',10]]){
  assert.equal(contract.headings[key].length,count);assert.deepEqual(headings(architecture,patterns[key]),contract.headings[key],key);
 }
 assert.ok(architecture.includes(contract.sourceHashes.v3));assert.doesNotMatch(architecture,/See the section as-built statement and linked supplement/);
 assert.equal((architecture.match(/^\| \d{2} /gm)||[]).length,37);
 for(const l of architecture.split(/\r?\n/).filter(x=>x.startsWith('**Current:**')))assert.match(l,/\*\*Source\/evidence:\*\*/);
 for(const field of Object.keys(prefixes))assert.deepEqual(trace[field].map(r=>field==='fr'?r.requirementId:r.id),contract.requirements[field],field);
 assert.equal(trace.at.length,56);const counts={};for(const x of trace.at){const p=x.phase5;assert.equal(p.id,x.id);for(const k of ['implementation','tests','localEvidence','liveEvidence','remainingCode','required','next'])assert.ok(typeof p[k]==='string'&&p[k].length,k+' '+x.id);counts[p.status]=(counts[p.status]||0)+1;}
 assert.deepEqual(counts,trace.phase5.acceptanceCounts);
 return {contract,trace,architecture,checkedOriginals,scope:checkedOriginals.length?'available private originals + public contract':'public contract (private originals intentionally absent)'};
}

// Case-exact path checking even on Windows; no reads outside this repository.
export function exactPath(root,target){
 const absolute=resolve(root,target),rel=relative(resolve(root),absolute);
 if(isAbsolute(rel)||rel==='..'||rel.startsWith('..'+sep))return false;
 let cursor=resolve(root);for(const bit of rel.split(sep).filter(Boolean)){
  if(!existsSync(cursor)||!statSync(cursor).isDirectory()||!readdirSync(cursor).includes(bit))return false;cursor=resolve(cursor,bit);
 }
 return existsSync(cursor);
}
function markdownFiles(root){
 const files=[];const walk=(path)=>{for(const entry of readdirSync(resolve(root,path),{withFileTypes:true})){
  if(entry.name.startsWith('.')||entry.isSymbolicLink())continue;const next=path?path+'/'+entry.name:entry.name;
  if(entry.isDirectory()){if(path||['docs','services','licenses'].includes(entry.name))walk(next);}
  else if(entry.isFile()&&/\.md$/i.test(entry.name)&&!Object.values(originalPaths).includes(next))files.push(next);
 }};walk('');return files;
}
const slug=s=>s.toLowerCase().trim().replace(/<[^>]+>/g,'').replace(/[^\p{L}\p{N}\p{M}\s_-]/gu,'').replace(/\s/g,'-');
function anchors(text){const seen=new Map(),result=new Set();for(const line of text.split(/\r?\n/)){
 const m=line.match(/^#{1,6}\s+(.+?)\s*#*$/);if(!m)continue;const base=slug(m[1]),n=seen.get(base)||0;seen.set(base,n+1);result.add(n?base+'-'+n:base);
 }return result;}
export function checkMarkdownLinks(root=process.cwd()){
 const files=markdownFiles(root),failures=[];let links=0;const cache=new Map();
 for(const file of files){let fenced=false;const text=readFileSync(resolve(root,file),'utf8');for(const line of text.split(/\r?\n/)){
  if(/^\s*(?:```|~~~)/.test(line)){fenced=!fenced;continue;}if(fenced)continue;
  for(const m of line.matchAll(/\]\(([^\s)]+)\)/g)){
   const href=m[1];if(/^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(href))continue;links++;
   let raw,hash;try{const [dest,...rest]=href.split('#');raw=decodeURI(dest);hash=rest.length?decodeURIComponent(rest.join('#')):null;}catch{failures.push({file,href,reason:'invalid encoding'});continue;}
   const target=raw?resolve(root,dirname(file),raw):resolve(root,file),rel=relative(resolve(root),target);
   if(!exactPath(root,rel)){failures.push({file,href,reason:'missing or case-mismatched target'});continue;}
   if(hash&&/\.md$/i.test(target)){if(!cache.has(target))cache.set(target,anchors(readFileSync(target,'utf8')));if(!cache.get(target).has(hash))failures.push({file,href,reason:'missing heading anchor'});}
  }
 }}return {files:files.length,links,failures};
}

const cell=s=>String(s??'').replace(/\|/g,'\\|').replace(/\r?\n/g,' ');
export function renderTraceability(trace){
 let out='# Requirements traceability\n\nGenerated crosswalk from [traceability.json](traceability.json). The immutable requirement IDs and normative hashes are pinned in [spec-contract.json](../product/spec-contract.json). The owner originals are intentionally excluded from public clones. The **single current acceptance register** is [DEVELOPMENT_CLOSURE_REGISTER.md](../release/DEVELOPMENT_CLOSURE_REGISTER.md); historical statuses in JSON do not supersede its Phase 5 overlay.\n\n';
 out+='## Functional crosswalk (30)\n\n| FR | Priority | Packages | Acceptance IDs |\n|---|---|---|---|\n';for(const x of trace.fr)out+='| '+[x.requirementId,x.priority,x.packages,x.acceptanceTests].map(cell).join(' | ')+' |\n';
 for(const [field,title] of [['nfr','Non-functional requirements'],['sv','Sarvam capabilities'],['ext','External groups'],['wf','Workflows'],['lev','Leverage'],['sec','Security controls'],['imp','Implementation packages']]){
  out+='\n## '+title+'\n\n| ID | Requirement / acceptance mapping |\n|---|---|\n';for(const x of trace[field])out+='| '+[x.id,[x.name,x.requirements,x.acceptance,x.tests,x.dependsOn,x.output,x.gate].filter(Boolean).join('; ')||'See canonical JSON and master closure register'].map(cell).join(' | ')+' |\n';
 }
 out+='\n## Acceptance catalog\n\nAll 56 scenarios and their scoped status, implementation, test, evidence and remaining activation are in the [master closure register](../release/DEVELOPMENT_CLOSURE_REGISTER.md) and machine-readable JSON.\n';return out;
}

export function renderClosure(trace){
 const rows=trace.at.map(x=>x.phase5);
 let out='# Development closure register — 56 acceptance requirements\n\nThis is the single current human-readable acceptance register, derived from the reviewed [machine traceability](../development/traceability.json). The original IDs, historical Phase 4/5 evidence and exact source hashes are retained. See [release status](STATUS.md) for consolidated measurements, [owner activation](OWNER_ACTIVATION.md) for the precise external gates, and [previous register](../archive/DEVELOPMENT_CLOSURE_REGISTER_HISTORY.md) for the historical narrative.\n\n';
 out+='## Scoped classifications\n\n| Classification | Requirements |\n|---|---:|\n';for(const [status,n] of Object.entries(trace.phase5.acceptanceCounts))out+='| '+cell(status)+' | '+n+' |\n';
 out+='\nThe code-complete classification is scoped to the admitted, bounded path, not a claim of production verification or every possible input format. Browser fixture and local adapter evidence are never genuine vendor or hosted results. Hosted, credential, runtime, entitlement and human/device gates remain explicit. Repeated baseline regression numbers in individual entries are historical; current measurements are in release status.\n\n## Acceptance details\n\n| ID | Scenario | Status | Implementation | Automated checks | Actual and historical evidence | Remaining code/scope | Required configuration | Next action |\n|---|---|---|---|---|---|---|---|---|\n';
 for(let i=0;i<rows.length;i++){const r=rows[i],x=trace.at[i];out+='| '+[x.id,x.scenario,r.status,r.implementation,r.tests,'Local: '+r.localEvidence+' Evidence: '+r.liveEvidence,r.remainingCode,r.required,r.next].map(cell).join(' | ')+' |\n';}
 return out;
}

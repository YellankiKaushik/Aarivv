import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,mkdtempSync,mkdirSync,copyFileSync,rmSync} from 'node:fs';
import {resolve,join,relative,isAbsolute} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';

const read=p=>readFileSync(p,'utf8');
const sha=s=>createHash('sha256').update(s).digest('hex');
const spec=read('AARIV_CODEX_MASTER_BUILD_PROMPT_V3_FINAL.md');
const mobile=read('AARIV_CODEX_MOBILE_FIRST_INTEGRATION_AND_RELEASE_PLAN.md');
const trace=JSON.parse(read('docs/traceability.json'));
const doc=read('docs/DEEP_TECHNICAL_ARCHITECTURE.md');
const part=spec.slice(spec.indexOf('# Part II'));
const clean=l=>l.replace(/\s*`\[(REQUIRED|OWNER|CONDITIONAL|EVIDENCE|DECISION|RISK)\]`/g,'');
const headings=(text,regex)=>text.split(/\r?\n/).filter(l=>regex.test(l));

test('Reviewed architecture preserves all original V3 numbered sections, subsections and appendices',()=>{
  for(const [regex,count] of [[/^# \d+\. /,49],[/^## \d+\.\d+ /,218],[/^## Appendix [A-J]/,10]]){
    const original=headings(part,regex).map(clean),actual=headings(doc,regex).map(clean);
    assert.equal(original.length,count);assert.deepEqual(actual,original);
  }
  assert.equal(trace.sourceSha256,sha(spec));assert.equal(trace.phase5.specHashes.v3,sha(spec));assert.equal(trace.phase5.specHashes.mobile,sha(mobile));
  assert.ok(doc.includes(sha(spec)));assert.doesNotMatch(doc,/See the section as-built statement and linked supplement/);
  assert.equal((doc.match(/^\| \d{2} /gm)||[]).length,37,'Significant-component rubric');
  for(const line of headings(doc,/^\*\*Current:\*\*/))assert.match(line,/\*\*Source\/evidence:\*\*/);
  const links=[...doc.matchAll(/\]\(([^)]+)\)/g)].map(m=>m[1]);
  for(const link of links.filter(l=>!/^https?:|^#/.test(l)))assert.ok(existsSync(resolve('docs',link.split('#')[0])),'Missing local evidence link: '+link);
});

test('Every governed requirement ID still has a traceability row and every AT a scoped closure classification',()=>{
  const part1=spec.slice(0,spec.indexOf('# Part II')),section=part1.slice(part1.indexOf('## 27. Final V3'));
  for(const [prefix,field,key] of [['FR','fr','requirementId'],['NFR','nfr','id'],['SV','sv','id'],['EXT','ext','id'],['WF','wf','id'],['LEV','lev','id'],['AT','at','id'],['SEC','sec','id'],['IMP','imp','id']]){
    const body=['AT','IMP','SEC'].includes(prefix)?part1:section;
    const pattern=prefix==='SEC'?/^- (SEC-\d+)/gm:new RegExp('^\\| ('+prefix+'-\\d+)','gm');
    const ids=[...body.matchAll(pattern)].map(m=>m[1]);
    assert.ok(ids.length>0,prefix);assert.deepEqual(trace[field].map(x=>x[key]),ids,prefix);
  }
  assert.equal(trace.at.length,56);const counts={};
  for(const x of trace.at){const p=x.phase5;assert.equal(p.id,x.id);for(const k of ['implementation','tests','localEvidence','liveEvidence','remainingCode','required','next'])assert.ok(typeof p[k]==='string'&&p[k].length,k+' '+x.id);counts[p.status]=(counts[p.status]||0)+1;}
  assert.deepEqual(counts,trace.phase5.acceptanceCounts);
});

test('Documentation regeneration preserves reviewed architecture and current closure evidence',()=>{
  const root=resolve(tmpdir()),dir=mkdtempSync(join(root,'aariv-doc-check-')),rel=relative(root,dir);
  assert.ok(!isAbsolute(rel)&&/^aariv-doc-check-[^\\/]+$/.test(rel));
  try{
    mkdirSync(join(dir,'docs'));
    for(const p of ['AARIV_CODEX_MASTER_BUILD_PROMPT_V3_FINAL.md','docs/traceability.json','docs/DEEP_TECHNICAL_ARCHITECTURE.md'])copyFileSync(p,join(dir,p));
    const result=spawnSync(process.execPath,[resolve('scripts/generate-docs.mjs')],{cwd:dir,encoding:'utf8',timeout:10000});
    assert.equal(result.status,0,result.stderr);assert.match(result.stdout,/Preserved reviewed architecture/);
    assert.equal(read(join(dir,'docs/DEEP_TECHNICAL_ARCHITECTURE.md')),doc);
    const regenerated=JSON.parse(read(join(dir,'docs/traceability.json')));
    assert.deepEqual(regenerated.phase5,trace.phase5);assert.deepEqual(regenerated.at.map(x=>x.phase5),trace.at.map(x=>x.phase5));
  }finally{rmSync(dir,{recursive:true,force:true});}
});

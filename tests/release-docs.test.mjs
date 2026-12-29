import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,mkdtempSync,mkdirSync,copyFileSync,rmSync,writeFileSync} from 'node:fs';
import {resolve,join,relative,isAbsolute,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {readDocsContract,checkMarkdownLinks,docsPaths,renderTraceability,renderClosure,exactPath} from '../scripts/docs-contract.mjs';
import {privatePath} from '../scripts/secret-audit-rules.mjs';

test('Reviewed architecture preserves all original V3 numbered sections, subsections and appendices',()=>{
 const {contract,trace,checkedOriginals}=readDocsContract();
 assert.equal(contract.headings.sections.length,49);assert.equal(contract.headings.subsections.length,218);assert.equal(contract.headings.appendices.length,10);
 assert.equal(trace.sourceSha256,contract.sourceHashes.v3);
 for(const [k,file] of [['v3','AARIV_CODEX_MASTER_BUILD_PROMPT_V3_FINAL.md'],['mobile','AARIV_CODEX_MOBILE_FIRST_INTEGRATION_AND_RELEASE_PLAN.md']])if(existsSync(file))assert.ok(checkedOriginals.includes(k));
});
test('Every governed requirement ID has a traceability row and every AT a scoped classification',()=>{
 const {contract,trace}=readDocsContract();assert.equal(trace.at.length,56);assert.deepEqual(trace.at.map(x=>x.id),contract.requirements.at);
 assert.equal(renderTraceability(trace),readFileSync(docsPaths.index,'utf8'));
 assert.equal(renderClosure(trace),readFileSync(docsPaths.closure,'utf8'));
 const scripts=JSON.parse(readFileSync('package.json','utf8')).scripts;
 const checkRef=(ref,id)=>{
  if(['No entitled code','Not applicable'].includes(ref))return;
  if(ref.startsWith('npm run '))assert.ok(scripts[ref.slice(8)],id+' missing npm script: '+ref);
  else assert.ok(exactPath(process.cwd(),ref),id+' missing path: '+ref);
 };
 for(const row of trace.at)for(const field of ['implementation','tests'])for(const value of row.phase5[field].split(';'))checkRef(value.trim(),row.id);
 const readme=readFileSync('README.md','utf8');
 for(const match of readme.matchAll(/npm run ([\w:-]+)/g))checkRef('npm run '+match[1],'README');
 for(const match of readme.matchAll(/node (scripts\/[\w.-]+\.mjs)/g))checkRef(match[1],'README');
});
test('Documentation regeneration preserves reviewed evidence and works without private originals',()=>{
 const root=resolve(tmpdir()),dir=mkdtempSync(join(root,'aariv-doc-check-')),rel=relative(root,dir);
 assert.ok(!isAbsolute(rel)&&/^aariv-doc-check-[^\\/]+$/.test(rel));
 try{
  for(const p of ['contract','trace','architecture','index','closure'].map(k=>docsPaths[k])){mkdirSync(join(dir,dirname(p)),{recursive:true});copyFileSync(p,join(dir,p));}
  const result=spawnSync(process.execPath,[resolve('scripts/generate-docs.mjs')],{cwd:dir,encoding:'utf8',timeout:10000});
  assert.equal(result.status,0,result.stderr);assert.match(result.stdout,/Preserved reviewed architecture/);assert.match(result.stdout,/private originals intentionally absent/);
  for(const p of ['contract','trace','architecture','index','closure'].map(k=>docsPaths[k]))assert.deepEqual(readFileSync(join(dir,p)),readFileSync(p));
  assert.equal(existsSync(join(dir,'docs/traceability.json')),false);assert.equal(existsSync(join(dir,'docs/DEEP_TECHNICAL_ARCHITECTURE.md')),false);
  writeFileSync(join(dir,'AARIV_CODEX_MASTER_BUILD_PROMPT_V3_FINAL.md'),'tampered local spec');
  assert.throws(()=>readDocsContract(dir),/Private original hash mismatch/);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('All maintained Markdown links and heading anchors resolve with exact case',()=>{
 const result=checkMarkdownLinks();assert.ok(result.files>30);assert.ok(result.links>200);assert.deepEqual(result.failures,[]);
 assert.equal(exactPath(process.cwd(),'rEaDmE.md'),false);assert.equal(exactPath(process.cwd(),'../README.md'),false);
});
test('Private originals are excluded by the publication scanner, and by Docker context rules',()=>{
 for(const p of ['AARIV_CODEX_MASTER_BUILD_PROMPT_V3_FINAL.md','AARIV_CODEX_MOBILE_FIRST_INTEGRATION_AND_RELEASE_PLAN.md']){
  assert.equal(privatePath(p),true);assert.ok(readFileSync('.dockerignore','utf8').split(/\r?\n/).includes(p));
 }
 assert.equal(privatePath(docsPaths.contract),false);
});

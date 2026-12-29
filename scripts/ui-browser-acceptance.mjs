// One local, non-billable acceptance command. Each script owns an isolated browser/profile.
import {spawnSync} from 'node:child_process';
import {readdirSync,readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createHash,randomUUID} from 'node:crypto';
import {join} from 'node:path';
const env={...process.env,AARIV_CAPTURE_SCREENSHOTS:'1',AARIV_BROWSER_EXTRACTION_FIXTURE:'0'};
const sourceFiles=['server.mjs','package.json','scripts/ui-browser-acceptance.mjs','scripts/landing-browser-check.mjs','scripts/browser-check.mjs','scripts/browser-fixture.mjs',...['public','src','api','cloud'].flatMap(dir=>readdirSync(dir,{withFileTypes:true}).filter(f=>f.isFile()).map(f=>join(dir,f.name)))].sort();
const fingerprint=()=>{const h=createHash('sha256');for(const p of sourceFiles)h.update(p.replaceAll('\\','/')).update('\0').update(readFileSync(p)).update('\0');return h.digest('hex');};
const before=fingerprint(),startedAt=new Date().toISOString();
function run(label,script,extra={}){
 console.log('\n--- '+label+' ---');
 const result=spawnSync(process.execPath,[script],{stdio:'inherit',env:{...env,...extra},windowsHide:true});
 if(result.error)console.error(result.error.code||'Browser test process failed');
 return result.status===0;
}
const landing=run('Public homepage','scripts/landing-browser-check.mjs');
const workspace=run('Workspace and login UI','scripts/browser-check.mjs');
const fixture=workspace?run('Synthetic extraction recovery','scripts/browser-check.mjs',{AARIV_BROWSER_EXTRACTION_FIXTURE:'1'}):false;
const unchanged=before===fingerprint();const result={landing,workspace,syntheticExtraction:workspace?fixture:'not run: workspace browser acceptance failed',passed:landing&&workspace&&fixture&&unchanged,paidCalls:0,sourceUnchanged:unchanged,sourceFingerprint:before,startedAt,finishedAt:new Date().toISOString()};
const dir=join('.aariv-data','verification');mkdirSync(dir,{recursive:true});const receipt=join(dir,'ui-acceptance-'+randomUUID()+'.json');writeFileSync(receipt,JSON.stringify(result,null,2),{flag:'wx'});
console.log(JSON.stringify({...result,receipt}));
if(!result.passed)process.exitCode=1;

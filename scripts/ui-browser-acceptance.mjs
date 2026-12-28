// One local, non-billable acceptance command. Each script owns an isolated browser/profile.
import {spawnSync} from 'node:child_process';
const env={...process.env,AARIV_CAPTURE_SCREENSHOTS:'1',AARIV_BROWSER_EXTRACTION_FIXTURE:'0'};
function run(label,script,extra={}){
 console.log('\n--- '+label+' ---');
 const result=spawnSync(process.execPath,[script],{stdio:'inherit',env:{...env,...extra},windowsHide:true});
 if(result.error)console.error(result.error.code||'Browser test process failed');
 return result.status===0;
}
const landing=run('Public homepage','scripts/landing-browser-check.mjs');
const workspace=run('Workspace and login UI','scripts/browser-check.mjs');
const fixture=workspace?run('Synthetic extraction recovery','scripts/browser-check.mjs',{AARIV_BROWSER_EXTRACTION_FIXTURE:'1'}):false;
console.log(JSON.stringify({landing,workspace,syntheticExtraction:workspace?fixture:'not run: workspace browser acceptance failed',passed:landing&&workspace&&fixture,paidCalls:0}));
if(!landing||!workspace||!fixture)process.exitCode=1;

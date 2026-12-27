// Read-only local Git history scan. Never print matching blobs, values or private filenames.
import {spawnSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
import {parseEnv} from 'node:util';
import {privatePath,templatePath,secretName,tokenPatterns,templateCredentialCount} from './secret-audit-rules.mjs';
const run=(args,input)=>{const r=spawnSync('git',args,{input,maxBuffer:100_000_000,windowsHide:true});if(r.status!==0)throw Error('Git history unavailable');return r.stdout;};
const env=existsSync('.env')?parseEnv(readFileSync('.env','utf8')):{};
const secrets=Object.entries(env).filter(([k,v])=>secretName(k)&&typeof v==='string'&&v.length>=12).map(([k,v])=>({key:k,value:Buffer.from(v)}));
const objects=run(['rev-list','--objects','--all','--reflog']).toString('utf8').trim().split(/\r?\n/).filter(Boolean).map(l=>{const i=l.indexOf(' ');return {sha:i<0?l:l.slice(0,i),path:i<0?'':l.slice(i+1)};});
const paths=run(['log','--all','--reflog','--format=','--name-only','-z']).toString('utf8').split('\0').map(x=>x.trim()).filter(Boolean);const privateHistoryPaths=new Set(paths.filter(p=>privatePath(p,{historical:true})));
const batch=run(['cat-file','--batch'],Buffer.from(objects.map(x=>x.sha).join('\n')+'\n'));let at=0,blobs=0,templateBlobs=0,nonplaceholder=0;const hits=new Set(),patternHits=new Set();
for(const obj of objects){const end=batch.indexOf(10,at);if(end<0)throw Error('Incomplete Git object scan');const [sha,kind,sizeText]=batch.subarray(at,end).toString().split(' '),size=Number(sizeText);if(sha!==obj.sha||!Number.isSafeInteger(size)||size<0||end+1+size>=batch.length)throw Error('Incomplete Git object scan');const data=batch.subarray(end+1,end+1+size);at=end+size+2;if(kind!=='blob')continue;blobs++;
 for(const secret of secrets)if(data.includes(secret.value))hits.add(secret.key);
 for(const kind of tokenPatterns(data,obj.path))patternHits.add(kind);if(templatePath(obj.path)){templateBlobs++;nonplaceholder+=templateCredentialCount(data);}
}
const report={scope:'locally available refs and reflogs; not remote-only, unreachable objects, or provider logs',blobsScanned:blobs,templateBlobs,privateHistoricalPaths:privateHistoryPaths.size,nonplaceholderTemplateCredentialAssignments:nonplaceholder,currentConfiguredCredentialMatches:[...hits],credentialPatternMatches:[...patternHits],obsoleteTemplatePendingRemoval:run(['ls-files','--','.env.integrations.example']).toString().trim()==='.env.integrations.example'&&!existsSync('.env.integrations.example'),passed:!privateHistoryPaths.size&&!nonplaceholder&&!hits.size&&!patternHits.size};console.log(JSON.stringify(report,null,2));if(!report.passed)process.exitCode=1;

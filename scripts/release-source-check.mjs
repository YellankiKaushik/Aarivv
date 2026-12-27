// Read-only Git preflight. Do not fetch/push/stage or print remote URLs/keys.
import {spawnSync} from 'node:child_process';
import {readFileSync,lstatSync,existsSync,realpathSync} from 'node:fs';
import {resolve,relative,isAbsolute,sep} from 'node:path';
import {parseEnv} from 'node:util';
import {privatePath,secretName,tokenPatterns,templateCredentialCount} from './secret-audit-rules.mjs';
const git=(args)=>{const r=spawnSync('git',args,{encoding:'utf8',maxBuffer:10_000_000,windowsHide:true});return {ok:r.status===0,text:r.stdout||''};};
const root=realpathSync(process.cwd()),tracked=git(['ls-files','-z']),candidate=git(['ls-files','--cached','--others','--exclude-standard','-z']);
if(!tracked.ok||!candidate.ok){console.log(JSON.stringify({passed:false,reason:'Git index unavailable'}));process.exit(1);}
const paths=[...new Set(candidate.text.split('\0').filter(Boolean))],trackedPaths=tracked.text.split('\0').filter(Boolean);const forbidden=privatePath;
const env=existsSync('.env')?parseEnv(readFileSync('.env','utf8')):{};const secrets=Object.entries(env).filter(([k,v])=>secretName(k)&&typeof v==='string'&&v.length>=12).map(([k,v])=>({key:k,value:Buffer.from(v)}));
let scanned=0,missing=0,large=0;const violations=[];
for(const path of paths){const full=resolve(root,path),rel=relative(root,full);if(rel.startsWith('..'+sep)||isAbsolute(rel)){violations.push({reason:'outside workspace candidate'});continue;}if(!existsSync(full)){missing++;continue;}if(forbidden(path)){violations.push({path,reason:'private path'});continue;}const st=lstatSync(full);if(st.isSymbolicLink()||!st.isFile()){violations.push({path,reason:'non-regular tracked source'});continue;}if(st.size>15_000_000){large++;violations.push({path,reason:'large source requires manual inspection'});continue;}const data=readFileSync(full);scanned++;for(const kind of tokenPatterns(data,path))violations.push({reason:'credential-shaped source token',kind});if(path==='.env.example'&&templateCredentialCount(data))violations.push({reason:'populated credential in template'});for(const s of secrets)if(data.includes(s.value)){// Do not output the path or secret value if a filename itself contains it.
 violations.push({reason:'private configured credential appears in candidate source',variable:s.key});}}
const remote=git(['remote','get-url','origin']);let remoteMatches=false;if(remote.ok){const r=remote.text.trim();remoteMatches=/^(?:https:\/\/(?:[^@/]+@)?github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)(YellankiKaushik\/Aarivv)(?:\.git)?\/?$/i.test(r);}
// A clean working copy can conceal a different staged blob. Inspect staged
// additions/modifications independently before the owner commits/pushes.
const staged=git(['diff','--cached','--name-only','--diff-filter=ACMR','-z']);let stagedScanned=0;
if(!staged.ok)violations.push({reason:'staged index unavailable'});
for(const path of staged.text.split('\0').filter(Boolean)){
 if(forbidden(path)){violations.push({reason:'private path staged for publication'});continue;}
 const blob=spawnSync('git',['show',':'+path],{maxBuffer:15_000_000,windowsHide:true});
 if(blob.status!==0||!Buffer.isBuffer(blob.stdout)){violations.push({reason:'staged blob unavailable or exceeds scan limit'});continue;}
 stagedScanned++;for(const kind of tokenPatterns(blob.stdout,path))violations.push({reason:'credential-shaped staged token',kind});if(path==='.env.example'&&templateCredentialCount(blob.stdout))violations.push({reason:'populated credential in staged template'});for(const secret of secrets)if(blob.stdout.includes(secret.value))violations.push({reason:'private configured credential appears in staged blob',variable:secret.key});
}
const report={scope:'read-only working-tree and staged source inspection; pending deletions must be staged and reviewed before publication',stagedScanned,candidateFiles:paths.length,scanned,deletedCandidatePaths:missing,large,privateTrackedPresent:trackedPaths.filter(p=>forbidden(p)&&existsSync(resolve(root,p))).length,privateTrackedPendingRemoval:trackedPaths.filter(p=>forbidden(p)&&!existsSync(resolve(root,p))).length,remoteMatches,violations,passed:violations.length===0&&remoteMatches};console.log(JSON.stringify(report,null,2));if(!report.passed)process.exitCode=1;

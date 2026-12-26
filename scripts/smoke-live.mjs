// Explicit one-request smoke. NEVER called by npm test, build, startup or CI.
import {Sarvam} from '../api/sarvam.mjs';
import {isoDay} from '../src/domain.mjs';
const client=new Sarvam();
if(!client.config()){console.error('Live probe refused: configure key, enable live, and confirm balance in .env.');process.exit(2);}
try{const result=await client.extract('explicit-smoke',{raw:'Read for 10 minutes.',lang:'en-IN',day:isoDay()});console.log(JSON.stringify({result:'schema-valid',model:result.model,taskCount:result.tasks.length,trace:client.status().trace,units:'reserved request count; reconcile on Indus'},null,2));}catch(e){console.error(JSON.stringify({result:'failed',code:e.code||'internal',message:e.message,trace:client.status().trace}));process.exitCode=1;}

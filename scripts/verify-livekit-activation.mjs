// Deliberate nonbillable verification after the owner corrects the project credentials.
import {verifyLiveKit} from './verify-services.mjs';
import {activatePrivateEnv} from './activate-private-env.mjs';
let result;
if(process.argv.includes('--require-enabled')&&process.env.LIVEKIT_ENABLED!=='true')result={status:'FAIL',detail:'LiveKit explicitly disabled until credentials are verified.'};
else try{result=await verifyLiveKit(process.env);}catch{result={status:'BLOCKED',detail:'LiveKit network/configuration unavailable.'};}
if(process.argv.includes('--enable-on-pass')){try{activatePrivateEnv('LIVEKIT_ENABLED',result.status==='PASS'?'true':'false');}catch{result={status:'FAIL',detail:'Could not safely update local LiveKit gate.'};}}
console.log(JSON.stringify({...result,paidRequests:0,roomsCreated:0}));if(result.status!=='PASS')process.exitCode=1;

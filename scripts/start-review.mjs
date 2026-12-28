// Public-product review and manual local workspace. Never read the private environment
// file, enable network integrations, or touch existing cloud accounts.
import {createApp} from '../server.mjs';
import {Sarvam,ApiError} from '../api/sarvam.mjs';
import {Connectors} from '../api/connectors.mjs';
const deny=async()=>{throw Error('External services are disabled in the local review server.');};
const server=createApp({provider:new Sarvam({env:{},fetcher:deny}),connectors:new Connectors({env:{},fetcher:deny}),realtimeChecker:async()=>{throw new ApiError("local_capture","Realtime bridge disabled in review mode.",503);}});
server.on('error',error=>{console.error(error.code==='EADDRINUSE'?'Port 4174 is already in use. Stop your earlier review server and retry.':'Local review server failed.');process.exitCode=1;});
server.listen(4174,'127.0.0.1',()=>console.log('Aariv public homepage: http://127.0.0.1:4174/\nLocal workspace: http://127.0.0.1:4174/app\nExternal services disabled. No paid calls.'));

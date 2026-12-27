import {spawn} from 'node:child_process';import {readFileSync} from 'node:fs';import {parseEnv} from 'node:util';
// Only required OS and Actual-specific values cross the worker boundary.
const config=parseEnv(readFileSync('.env','utf8'));
const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>/^(PATH|PATHEXT|SystemRoot|WINDIR|TEMP|TMP|USERPROFILE|HOME|APPDATA|LOCALAPPDATA|COMSPEC)$/i.test(k)));
for(const key of ['ACTUAL_SERVICE_TOKEN','ACTUAL_ENABLED','ACTUAL_CURRENCY','ACTUAL_SERVER_URL','ACTUAL_PASSWORD','ACTUAL_SYNC_ID','ACTUAL_ACCOUNT_ID','ACTUAL_ENCRYPTION_PASSWORD','ACTUAL_SERVICE_PORT'])if(config[key]!==undefined)env[key]=config[key];
if(!env.ACTUAL_SERVICE_PORT)env.ACTUAL_SERVICE_PORT='4181';
const docker=process.argv.includes('--docker');const port=Number(env.ACTUAL_SERVICE_PORT);if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid Actual service port');
// Docker receives explicit names from a filtered subprocess environment, NOT
// the entire .env file and NOT secret values as command-line arguments.
const args=docker?['run','--rm','-p',`127.0.0.1:${port}:4181`,...Object.keys(env).filter(k=>k.startsWith('ACTUAL_')&&k!=='ACTUAL_SERVICE_PORT').flatMap(k=>['--env',k]),'aariv-actual:preview']:['services/actual-service.mjs'];
const child=spawn(docker?'docker':process.execPath,args,{env,stdio:'inherit',windowsHide:true});child.on('exit',code=>{process.exitCode=code??1;});child.on('error',()=>{console.error('Actual service failed to start.');process.exitCode=1;});

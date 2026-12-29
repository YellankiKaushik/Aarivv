// Explicit owner-only desktop OAuth setup. No provider calls during startup/tests.
// Google installed-app flow: PKCE + loopback, no pasted auth code or exposed secret.
import {createHash,randomBytes,timingSafeEqual} from 'node:crypto';
import {createServer} from 'node:http';
import {readFile,writeFile,rename,unlink} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const SCOPE='https://www.googleapis.com/auth/calendar.events';
const AUTH='https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN='https://oauth2.googleapis.com/token';
const key='GOOGLE_OAUTH_REFRESH_TOKEN';
const safeValue=s=>typeof s==='string'&&/^[A-Za-z0-9_.~+\/-]{1,4096}$/.test(s);
export function oauthRequest(clientId,redirect){
 if(!safeValue(clientId)||!/^http:\/\/127\.0\.0\.1:[0-9]+\/oauth\/callback$/.test(redirect))throw Error('Invalid desktop OAuth configuration.');
 const verifier=randomBytes(48).toString('base64url'),state=randomBytes(32).toString('base64url');
 const challenge=createHash('sha256').update(verifier).digest('base64url');
 const url=new URL(AUTH);
 url.search=new URLSearchParams({client_id:clientId,redirect_uri:redirect,response_type:'code',scope:SCOPE,access_type:'offline',prompt:'consent',code_challenge:challenge,code_challenge_method:'S256',state});
 return {url,verifier,state,redirect};
}
export function callbackCode(url,expected){
 if(url.pathname!=='/oauth/callback'||url.searchParams.getAll('state').length!==1)return null;
 const got=Buffer.from(url.searchParams.get('state')||''),want=Buffer.from(expected);
 if(got.length!==want.length||!timingSafeEqual(got,want))return null;
 if(url.searchParams.has('error'))throw Error('Google authorization was declined or failed.');
 const codes=url.searchParams.getAll('code');
 if(codes.length!==1||!safeValue(codes[0]))throw Error('Invalid Google authorization response.');
 return codes[0];
}
export async function exchangeCalendarCode({clientId,secret,request,code,fetcher=fetch}){
 if(!safeValue(clientId)||!safeValue(secret)||!safeValue(code))throw Error('Invalid desktop OAuth configuration.');
 let response;
 try{response=await fetcher(TOKEN,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:clientId,client_secret:secret,code,code_verifier:request.verifier,redirect_uri:request.redirect,grant_type:'authorization_code'}),redirect:'error',signal:AbortSignal.timeout(15000)});}catch{throw Error('Google token exchange unavailable. No automatic retry.');}
 if(!response.ok)throw Error('Google token exchange rejected. Verify desktop client and consent settings.');
 let data;try{const raw=await response.text();if(raw.length<=30000)data=JSON.parse(raw);}catch{}
 if(!safeValue(data?.refresh_token)||String(data.token_type).toLowerCase()!=='bearer'||!String(data.scope||'').split(/\s+/).includes(SCOPE))throw Error('Google did not return a usable Calendar refresh token and required permission.');
 return data.refresh_token;
}
export function fillBlankRefreshToken(original,token){
 if(!safeValue(token))throw Error('Invalid refresh token.');
 const lines=original.split(/\r?\n/),matches=lines.map((line,index)=>({line,index})).filter(x=>/^\s*(?:export\s+)?GOOGLE_OAUTH_REFRESH_TOKEN\s*=/.test(x.line));
 if(matches.length!==1||!/^\s*GOOGLE_OAUTH_REFRESH_TOKEN\s*=\s*(?:""|'')?\s*$/.test(matches[0].line))throw Error('Refresh-token assignment must exist exactly once and be blank. Existing credentials will not be overwritten.');
 lines[matches[0].index]=key+'='+token;
 return lines.join(original.includes('\r\n')?'\r\n':'\n');
}
async function main(){
 if(!process.argv.includes('--confirm-calendar-oauth'))throw Error('Requires explicit --confirm-calendar-oauth. This opens a private Google consent flow; no events will be read or written.');
 const envPath=resolve('.env'),original=await readFile(envPath,'utf8'),env=process.env;
 if(env[key]||env.GOOGLE_CALENDAR_ACCESS_TOKEN)throw Error('Existing Calendar credentials are present. No overwrite.');
 fillBlankRefreshToken(original,'placeholder');
 const clientId=env.GOOGLE_OAUTH_CLIENT_ID,secret=env.GOOGLE_OAUTH_CLIENT_SECRET;
 if(!safeValue(clientId)||!safeValue(secret)||!env.GOOGLE_CALENDAR_ID)throw Error('Set desktop client ID, client secret and authorized Calendar ID in ignored .env first.');
 let request,origin,done=false,resolveCode,rejectCode;
 const result=new Promise((res,rej)=>{resolveCode=res;rejectCode=rej;});
 const server=createServer((req,res)=>{
   res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Content-Type','text/plain; charset=utf-8');
   res.setHeader('Content-Security-Policy',"default-src 'none'; frame-ancestors 'none'; base-uri 'none'");
   if(req.method!=='GET'||req.headers.host!==new URL(origin).host||done){res.statusCode=404;return res.end('Not found');}
   let url;try{url=new URL(req.url,origin);}catch{res.statusCode=400;return res.end('Invalid request.');}
   if(url.origin!==origin){res.statusCode=400;return res.end('Invalid request.');}
   if(url.pathname==='/'&&!url.search){res.statusCode=303;res.setHeader('Location',request.url.href);return res.end('Continue to Google consent.');}
   try{const code=callbackCode(url,request.state);if(!code){res.statusCode=400;return res.end('Invalid authorization callback.');}done=true;res.end('Authorization code received. Return to your private terminal.');resolveCode(code);}
   catch(e){done=true;res.statusCode=400;res.end('Authorization not completed.');rejectCode(e);}
 });
 await new Promise((res,rej)=>{server.once('error',rej);server.listen(0,'127.0.0.1',res);});
 const timer=setTimeout(()=>{done=true;rejectCode(Error('Authorization window expired. No credential saved.'));},180000);
 try{
  origin='http://127.0.0.1:'+server.address().port;
  request=oauthRequest(clientId,origin+'/oauth/callback');
  console.log('Open this local URL privately, review the Google Calendar permission, and approve only the dedicated account: '+origin+'/');
  const code=await result,token=await exchangeCalendarCode({clientId,secret,request,code});
  if(await readFile(envPath,'utf8')!==original)throw Error('.env changed during authorization. No overwrite; revoke this grant in Google account permissions if unused.');
  const temp=envPath+'.calendar-'+randomBytes(8).toString('hex')+'.tmp';
  try{await writeFile(temp,fillBlankRefreshToken(original,token),{flag:'wx',mode:0o600});await rename(temp,envPath);}finally{await unlink(temp).catch(()=>{});}
  console.log('Refresh token saved to the previously blank private .env assignment. No calendar events read or written. Connector enablement is separate.');
 }finally{clearTimeout(timer);server.closeAllConnections();await new Promise(r=>server.close(r));}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)main().catch(e=>{console.error(e.message);process.exitCode=1;});

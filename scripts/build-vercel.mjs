// Vercel Build Output API v3. An explicit allowlist prevents legacy adapter
// files from being auto-discovered as independent unauthenticated functions.
import {mkdirSync,writeFileSync,readFileSync,copyFileSync,rmSync,existsSync,lstatSync,realpathSync,readdirSync} from 'node:fs';
import {resolve,join,relative,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {livekitOrigin} from '../cloud/livekit.mjs';
const root=realpathSync(process.cwd()),vercel=join(root,'.vercel'),output=join(vercel,'output');
if(relative(root,output)!==join('.vercel','output'))throw Error('Invalid output path');
if(existsSync(vercel)&&lstatSync(vercel).isSymbolicLink())throw Error('Refuse linked .vercel directory');
if(existsSync(output)){if(lstatSync(output).isSymbolicLink()||realpathSync(output)!==output)throw Error('Refuse linked output directory');rmSync(output,{recursive:true,force:true});}
const staticRoot=join(output,'static'),func=join(output,'functions','api','dispatch.func');
mkdirSync(staticRoot,{recursive:true});mkdirSync(func,{recursive:true});
const write=(path,content)=>{mkdirSync(dirname(path),{recursive:true});writeFileSync(path,content);};
const copy=(from,to)=>{mkdirSync(dirname(to),{recursive:true});copyFileSync(join(root,from),to);};
const frontend=['landing.css','landing.mjs','landing-demo.mjs','showcase/today.png','showcase/review.png','showcase/desktop.png','showcase/everyday.png','styles.css','app.mjs','review-inputs.mjs','capture-audio.mjs','workflows.mjs','i18n.mjs','cloud-client.mjs','rtc-client.mjs','livekit-client.mjs','conversation.mjs','document-preview.mjs','login.html','login.mjs','manifest.webmanifest','icon.svg','sw.mjs','icon-192.png','icon-512.png'];
for(const f of frontend)copy('public/'+f,join(staticRoot,f));
const vendor=['livekit-client.umd.js','livekit-LICENSE.txt','livekit-manifest.json'];
const present=vendor.filter(f=>existsSync(join(root,'public/vendor',f)));
let livekitCsp='';
if(present.length){
 if(present.length!==vendor.length)throw Error('Incomplete optional LiveKit browser SDK');
 const manifest=JSON.parse(readFileSync('public/vendor/livekit-manifest.json','utf8'));
 if(manifest.version!=='2.26.3'||vendor.slice(0,2).some(f=>createHash('sha256').update(readFileSync('public/vendor/'+f)).digest('hex')!==manifest.sha256?.[f]))throw Error('Invalid optional LiveKit SDK manifest');
 for(const f of vendor)copy('public/vendor/'+f,join(staticRoot,'vendor',f));
 const origin=process.env.LIVEKIT_ENABLED==='true'?livekitOrigin(process.env.LIVEKIT_URL):null;
 if(origin)livekitCsp=' '+origin+' '+origin.replace('wss:','https:');
}

for(const f of ['Hazlo-MIT.txt','Sarvam-Cookbook-Apache-2.0.txt'])copy('licenses/'+f,join(staticRoot,'licenses',f));
copy('public/landing.html',join(staticRoot,'index.html'));
write(join(staticRoot,'app.html'),readFileSync('public/index.html','utf8').replace('name="aariv-runtime" content="local"','name="aariv-runtime" content="cloud"'));
for(const f of ['domain.mjs','intelligence.mjs','orchestration.mjs','podcast-audio.mjs']){copy('src/'+f,join(staticRoot,f));copy('src/'+f,join(staticRoot,'src',f));}
for(const dir of ['cloud','api','src'])for(const file of readdirSync(dir))if(file.endsWith('.mjs'))copy(dir+'/'+file,join(func,dir,file));
write(join(func,'package.json'),JSON.stringify({type:'module',private:true}));
write(join(func,'index.mjs'),"export { default } from './cloud/handler.mjs';\n");
write(join(func,'.vc-config.json'),JSON.stringify({runtime:'nodejs24.x',handler:'index.mjs',launcherType:'Nodejs',shouldAddHelpers:false,maxDuration:60},null,2));
const headers={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Strict-Transport-Security':'max-age=31536000','Permissions-Policy':'microphone=(self), camera=(), geolocation=()','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; media-src 'self' blob: data:; connect-src 'self'"+livekitCsp+"; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",'Cache-Control':'no-store'};
write(join(output,'config.json'),JSON.stringify({version:3,routes:[{src:'/.*',headers,continue:true},{src:'/api/([a-z/-]+)',dest:'/api/dispatch?__aariv_route=$1'},{src:'/',dest:'/index.html'},{src:'/app/?',dest:'/app.html'},{handle:'filesystem'}]},null,2));
console.log('Vercel Build Output API v3 generated: static allowlist and one protected Node 24 function. No environment secrets or provider calls.');

import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {randomBytes,timingSafeEqual} from 'node:crypto';
import {Sarvam,ApiError} from './api/sarvam.mjs';
const ROOT=fileURLToPath(new URL('.',import.meta.url));
const staticFiles=new Map([['/','public/index.html'],['/styles.css','public/styles.css'],['/app.mjs','public/app.mjs'],['/domain.mjs','src/domain.mjs'],['/manifest.webmanifest','public/manifest.webmanifest'],['/icon.svg','public/icon.svg']]);
const mime={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',mjs:'text/javascript; charset=utf-8',svg:'image/svg+xml',webmanifest:'application/manifest+json'};
export function createApp({provider=new Sarvam()}={}){
  const sessions=new Map();const rates=new Map();
  function send(res,status,data){res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});res.end(JSON.stringify(data));}
  function validHost(req){return /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host||'');}
  const cookie=req=>req.headers.cookie?.match(/(?:^|;\s*)aariv=([a-f0-9]{48})(?:;|$)/)?.[1];
  async function json(req){if(!String(req.headers['content-type']).startsWith('application/json'))throw new ApiError('content_type','Expected JSON.',415);let n=0;const parts=[];for await(const c of req){n+=c.length;if(n>3_200_000)throw new ApiError('too_large','Request too large.',413);parts.push(c);}try{return JSON.parse(Buffer.concat(parts).toString('utf8'));}catch{throw new ApiError('invalid_json','Invalid request body.');}}
  return http.createServer(async(req,res)=>{const id=randomBytes(8).toString('hex');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');res.setHeader('Permissions-Policy','microphone=(self), camera=(), geolocation=()');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self' blob: data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
    try{if(!validHost(req))throw new ApiError('forbidden','Local-only Aariv server.',403);const path=new URL(req.url,'http://localhost').pathname;
      if(req.method==='GET'&&staticFiles.has(path)){const file=staticFiles.get(path);res.writeHead(200,{'Content-Type':mime[file.split('.').at(-1)],'Cache-Control':'no-store'});res.end(await readFile(ROOT+file));return;}
      if(req.method==='GET'&&path==='/api/session'){if(req.headers['sec-fetch-site']==='cross-site')throw new ApiError('forbidden','Cross-site request denied.',403);let sid=cookie(req);if(!sid||!sessions.has(sid)){if(sessions.size>=1000) sessions.clear();sid=randomBytes(24).toString('hex');sessions.set(sid,randomBytes(24).toString('hex'));}res.setHeader('Set-Cookie',`aariv=${sid}; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400`);return send(res,200,{ok:true,csrf:sessions.get(sid),provider:provider.status()});}
      if(req.method==='GET'&&path==='/api/health')return send(res,200,{ok:true,app:'Aariv',version:'0.1.0',mode:'local',paidProbe:false});
      if(req.method!=='POST'||!path.startsWith('/api/'))throw new ApiError('not_found','Not found.',404);
      const sid=cookie(req),expected=sessions.get(sid),actual=req.headers['x-aariv-csrf'];if(!expected||typeof actual!=='string'||actual.length!==expected.length||!timingSafeEqual(Buffer.from(actual),Buffer.from(expected))||req.headers.origin!==`http://${req.headers.host}`)throw new ApiError('forbidden','Open Aariv locally and retry.',403);
      let r=rates.get(sid)||{start:Date.now(),count:0};if(Date.now()-r.start>60000)r={start:Date.now(),count:0};if(++r.count>15)throw new ApiError('rate_limit','Too many requests. Try again shortly.',429);rates.set(sid,r);
      const routes={'/api/plan/extract':'extract','/api/capture/transcribe':'transcribe','/api/speech/synthesize':'speak','/api/translate':'translate','/api/capture/dictate':'dictate','/api/plan/classify':'classify','/api/documents/start':'docStart','/api/documents/poll':'docGet'};const route=routes[path];if(!route)throw new ApiError('not_found','Not found.',404);const body=await json(req);if(!body||body.consent!==true)throw new ApiError('consent_required','Explicit consent required.',403);const data=await provider[route](sid,body);return send(res,200,{ok:true,data,correlationId:id,provider:provider.status()});
    }catch(e){if(!res.headersSent)send(res,e instanceof ApiError?e.status:500,{ok:false,error:{code:e instanceof ApiError?e.code:'internal',message:e instanceof ApiError?e.message:'Aariv could not complete the request.',correlationId:id}});else res.end();}
  });
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){const port=Number(process.env.PORT)||4173;const server=createApp();server.listen(port,'127.0.0.1',()=>console.log(`Aariv running at http://localhost:${port} (local only)`));}

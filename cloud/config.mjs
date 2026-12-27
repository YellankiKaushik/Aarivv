import {ApiError} from '../api/sarvam.mjs';
export const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
export const denied=(code,message,status=503)=>new ApiError(code,message,status);
export function supabaseKeys(env){
 const modernPublic=env.SUPABASE_PUBLISHABLE_KEY||'',modernSecret=env.SUPABASE_SECRET_KEY||'';
 const anon=modernPublic||env.SUPABASE_ANON_KEY,service=modernSecret||env.SUPABASE_SERVICE_ROLE_KEY;
 const valid=x=>typeof x==='string'&&x.length>=24&&x.length<=4096&&!/\s/.test(x);
 const wrong=(x,prefix)=>typeof x==='string'&&x.startsWith('sb_')&&!x.startsWith(prefix);
 if(!valid(anon)||!valid(service)||anon===service||wrong(anon,'sb_publishable_')||wrong(service,'sb_secret_')||modernPublic&&!modernPublic.startsWith('sb_publishable_')||modernSecret&&!modernSecret.startsWith('sb_secret_'))throw denied('configuration','Supabase API keys are incomplete or have incorrect roles.');
 return {anon,service};
}
export function cloudConfig(env=process.env){
 const originList=[];for(const value of String(env.AARIV_ORIGINS||'').split(',').map(x=>x.trim()).filter(Boolean)){try{const u=new URL(value);if(u.protocol!=='https:'||u.origin!==value||u.username||u.password)throw Error();originList.push(u.origin);}catch{throw denied('configuration','Invalid production origin configuration.');}}
 for(const host of [env.VERCEL_URL,env.VERCEL_PROJECT_PRODUCTION_URL])if(typeof host==='string'&&/^[a-z0-9][a-z0-9.-]+\.vercel\.app$/i.test(host))originList.push('https://'+host);
 const url=env.SUPABASE_URL;let validUrl=false;try{const u=new URL(url);validUrl=u.protocol==='https:'&&/^[a-z0-9-]+\.supabase\.co$/.test(u.hostname)&&u.origin===url;}catch{}
 const validKey=x=>typeof x==='string'&&x.length>=24&&x.length<=4096&&!/\s/.test(x);
 if(!validUrl||!validKey(env.AARIV_SESSION_HMAC)||env.AARIV_SESSION_HMAC.length<32||!originList.length)throw denied('configuration','Production authentication and database configuration are incomplete.');
 const {anon,service}=supabaseKeys(env);
 const limit=(key,def,max)=>{const val=env[key]===undefined?def:Number(env[key]);if(!Number.isInteger(val)||val<1||val>max)throw denied('configuration','Invalid production request-limit configuration.');return val;};
 return {url,anon,service,hmac:env.AARIV_SESSION_HMAC,origins:[...new Set(originList)],globalLimit:limit('SARVAM_DAILY_CALL_LIMIT',6,30),userLimit:limit('SARVAM_SESSION_CALL_LIMIT',4,10),env,externalOwner:uuid(env.AARIV_EXTERNAL_OWNER_ID)?env.AARIV_EXTERNAL_OWNER_ID:null};
}

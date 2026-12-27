import {readFile,writeFile,unlink} from 'node:fs/promises';import {join} from 'node:path';import {ApiError} from './sarvam.mjs';
const validId=x=>typeof x==='string'&&/^[a-f0-9]{32}$/.test(x);
export async function realtimeStatus(body,dir='.aariv-data/transport',now=Date.now()){
 const file=join(dir,'realtime-status.json');let d;try{const raw=await readFile(file,'utf8');if(raw.length>30000)throw Error();d=JSON.parse(raw);}catch(e){if(e.code==='ENOENT')return {status:'idle'};throw new ApiError('local_capture','Realtime status unavailable.',409);}
 if(!validId(d.id)||!['connecting','listening','ready','failed','cancelled'].includes(d.status)||!Number.isFinite(d.updatedAt)||typeof d.partial!=='string'||d.partial.length>12000||typeof d.final!=='string'||d.final.length>12000)throw new ApiError('local_capture','Invalid realtime status.',409);
 const active=['connecting','listening'].includes(d.status)&&now-d.updatedAt<60000;
 if(body.action==='cancel'||body.action==='clear'){if(body.approved!==true||body.id!==d.id)throw new ApiError('local_capture','Review the active capture first.',403);if(active){await writeFile(join(dir,'realtime-cancel-'+d.id),'cancel');return {id:d.id,status:'cancelling'};}if(body.action==='clear'){await unlink(file);return {status:'idle'};}return {id:d.id,status:d.status};}
 if(body.action!=='read')throw new ApiError('local_capture','Invalid realtime status action.');if(now-d.updatedAt>300000)return {id:d.id,status:'expired'};
 return {id:d.id,status:d.status,partial:active?d.partial:'',final:d.status==='ready'?d.final:''};
}

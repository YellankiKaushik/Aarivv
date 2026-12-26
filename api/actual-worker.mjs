import {actualSummary} from './actual-budget.mjs';
process.once('message',async body=>{try{const result=await actualSummary(process.env,body,()=>import('@actual-app/api'),body.dir);process.send?.({ok:true,data:result});}catch{process.send?.({ok:false});}});

/** Operator-only Notion round trip. Exact unique synthetic page, reviewed
 * create/update/import, persistent connector receipt and explicit cleanup.
 * Neither unconfirmed create nor interrupted update is automatically retried. */
import {Connectors} from '../api/connectors.mjs';
import * as D from '../src/domain.mjs';
import * as O from '../src/orchestration.mjs';
import {randomUUID} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {createInterface} from 'node:readline/promises';

const must=(condition,code)=>{if(!condition)throw Error(code);};
const sameId=(a,b)=>typeof a==='string'&&typeof b==='string'&&a.replaceAll('-','').toLowerCase()===b.replaceAll('-','').toLowerCase();

export async function verifyNotionSync({connector,confirm,checkpoint,run=randomUUID()}){
  must(/^[a-f0-9-]{36}$/.test(run),'invalid_test_marker');
  const session='notion-verification-'+run,initial='Aariv synthetic verification '+run,changed=initial+' reviewed update';
  const evidence={run,scope:'one explicitly approved synthetic Notion page; no Sarvam requests',status:'incomplete',checks:[],cleanup:'not-created'};
  const save=async()=>checkpoint({...evidence,recovery:{initialTitle:initial,updatedTitle:changed,externalId:evidence.externalId??null}});
  const check=async name=>{evidence.checks.push(name);await save();};
  const get=async title=>connector.snapshot(session,{service:'notion',exactTitle:title});
  try{
    must(connector.status().notion,'notion_disabled');
    // The exact scoped query excludes all unrelated page contents from display.
    const before=await get(initial);must(before.rows.length===0&&!before.truncated,'marker_collision');
    const win=D.windowOf(D.isoDay(),'09:00','18:00');let state=D.newState();
    const task=D.makeTask(initial,{duration:10});
    state=D.approve(state,D.propose(state,[task],win,'Synthetic Notion verification'));
    const review=connector.preview(session,{service:'notion',task:state.tasks[0]});
    if(!await confirm('Create exactly one synthetic page in the configured Notion data source: '+initial+'?')){evidence.status='declined';await save();return evidence;}
    evidence.cleanup='create-uncertain';await save(); // durable marker before request
    const created=await connector.commit(session,{id:review.id,approved:true});must(created.status==='created'&&typeof created.externalId==='string'&&/^[a-f0-9-]{32,36}$/i.test(created.externalId),'create_receipt_invalid');evidence.externalId=created.externalId;evidence.cleanup='page-created';await check('actual-reviewed-create');
    const found=await get(initial);must(found.rows.length===1&&!found.truncated&&sameId(found.rows[0].id,created.externalId),'created_page_not_found');
    await check('actual-scoped-incoming-read');
    // Prove the same create digest is idempotent, without a second external POST.
    const replay=connector.preview(session,{service:'notion',task:state.tasks[0]});
    const originalFetcher=connector.fetcher;let replayed;try{connector.fetcher=async()=>{throw Error('Replay must not issue any network request');};replayed=await connector.commit(session,{id:replay.id,approved:true});}finally{connector.fetcher=originalFetcher;}must(replayed.replayed===true&&sameId(replayed.externalId,created.externalId),'duplicate_receipt_mismatch');
    await check('persistent-create-replay');
    // Import only the exact synthetic record into a new isolated Aariv workspace.
    let imported=O.queueContribution(D.newState(),{origin:'automation',key:'notion:'+found.rows[0].id,title:initial,evidence:'Reviewed Notion synthetic task',duration:10});
    const candidate=O.reviewContributions(imported,[imported.contributions[0].id]);imported=O.receiptContributions(D.approve(imported,D.propose(imported,candidate,win)));
    const update=await connector.previewUpdate(session,{service:'notion',task:{...state.tasks[0],title:changed},externalId:created.externalId});
    if(!await confirm('Update only that synthetic page title to: '+changed+'?')){evidence.status='partial';await save();return evidence;}
    evidence.cleanup='update-uncertain';await save();
    const updated=await connector.commit(session,{id:update.id,approved:true});must(updated.status==='updated'&&sameId(updated.externalId,created.externalId),'update_receipt_invalid');evidence.cleanup='page-updated';await check('actual-reviewed-update');
    const after=await get(changed);must(after.rows.length===1&&!after.truncated&&sameId(after.rows[0].id,created.externalId),'updated_page_not_found');
    const tasks=O.remoteTaskReview(imported,'notion',after.rows[0]);must(imported.tasks[0].title===initial&&tasks[0].title===changed,'incoming_review_failed');
    if(!await confirm('Approve the updated synthetic task in the isolated Aariv verification workspace?')){evidence.status='partial';await save();return evidence;}
    imported=D.approve(imported,D.propose(imported,tasks,win));D.validateState(imported);must(imported.tasks[0].title===changed,'incoming_approval_failed');await check('actual-incoming-reconciliation-review');
    // Cleanup is an exact known synthetic page, never a bulk delete or an
    // inferred page ID. Re-read immediately before the separate approved trash.
    if(await confirm('Move only the exact synthetic test page to Notion trash?')){
      const env=connector.env,prop=env.NOTION_TITLE_PROPERTY||'Name',url='https://api.notion.com/v1/pages/'+encodeURIComponent(created.externalId),headers={'Notion-Version':'2025-09-03'};
      const page=await connector.request(url,env.NOTION_API_KEY,undefined,headers,'GET');
      const name=page.properties?.[prop]?.title?.map(x=>x.plain_text).join('');
      must(page.object==='page'&&sameId(page.id,created.externalId)&&sameId(page.parent?.data_source_id,env.NOTION_DATA_SOURCE_ID)&&!page.in_trash&&!page.archived&&name===changed,'cleanup_scope_mismatch');
      evidence.cleanup='trash-uncertain';await save();
      const trash=await connector.request(url,env.NOTION_API_KEY,{in_trash:true},headers,'PATCH');
      must(sameId(trash.id,created.externalId)&&(trash.in_trash===true||trash.archived===true),'cleanup_receipt_invalid');
      const absent=await get(changed);must(absent.rows.length===0&&!absent.truncated,'cleanup_not_confirmed');evidence.cleanup='trashed';await check('actual-exact-synthetic-cleanup');
    }
    evidence.status='verified';await save();return evidence;
  }catch(e){evidence.status='failed';evidence.error=typeof e.code==='string'?e.code:['invalid_test_marker','notion_disabled','marker_collision','create_receipt_invalid','created_page_not_found','duplicate_receipt_mismatch','update_receipt_invalid','updated_page_not_found','incoming_review_failed','incoming_approval_failed','cleanup_scope_mismatch','cleanup_receipt_invalid','cleanup_not_confirmed'].includes(e.message)?e.message:'verification_failed';const http=/^External service returned HTTP (\d{3})\./.exec(e.message||'');if(http)evidence.httpStatus=Number(http[1]);await save();return evidence;}
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(import.meta.filename)){
  if(!process.stdin.isTTY||!process.argv.includes('--confirm-synthetic')){console.error('Refused: run interactively with --confirm-synthetic; only explicitly approved synthetic writes.');process.exit(2);}
  const run=randomUUID(),dir=resolve('.aariv-data','verification'),report=join(dir,'notion-sync-'+run+'.json');await mkdir(dir,{recursive:true});
  const rl=createInterface({input:process.stdin,output:process.stdout});
  try{const result=await verifyNotionSync({connector:new Connectors(),run,confirm:async prompt=>(await rl.question(prompt+' Type YES: ')).trim()==='YES',checkpoint:async data=>writeFile(report,JSON.stringify(data,null,2),{mode:0o600})});console.log(JSON.stringify({status:result.status,checks:result.checks,cleanup:result.cleanup,error:result.error??null,httpStatus:result.httpStatus??null,paidRequests:0,report}));if(result.status!=='verified')process.exitCode=1;}finally{rl.close();}
}

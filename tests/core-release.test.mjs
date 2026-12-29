import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {Connectors} from '../api/connectors.mjs';
import {verifyNotionSync} from '../scripts/verify-notion-sync.mjs';
import {localized} from '../public/i18n.mjs';

const target='11111111-1111-4111-8111-111111111111',id='22222222-2222-4222-8222-222222222222',run='33333333-3333-4333-8333-333333333333',prop='Task';
const env={NOTION_ENABLED:'true',NOTION_API_KEY:'fixture-only',NOTION_DATA_SOURCE_ID:target,NOTION_TITLE_PROPERTY:prop};
async function fixture(fn,{failCreate=false,foreign=false}={}){
  const dir=mkdtempSync(join(tmpdir(),'aariv-notion-release-'));let page=null,created=0,patched=0,trashed=0,reads=0;
  const connector=new Connectors({env,receiptDir:dir,fetcher:async(url,req)=>{
    assert.ok(url.startsWith('https://api.notion.com/v1/'));assert.equal(req.headers['Notion-Version'],'2025-09-03');const method=req.method,body=req.body?JSON.parse(req.body):null;
    if(url.endsWith('/query')){reads++;assert.equal(body.filter.property,prop);const match=body.filter.title.equals;return Response.json({results:page&&!page.in_trash&&page.properties[prop].title[0].plain_text===match?[page]:[],has_more:false});}
    if(url.endsWith('/pages')&&method==='POST'){created++;if(failCreate)throw Error('uncertain');
      assert.equal(body.parent.data_source_id,target);page={id,object:'page',parent:{data_source_id:foreign?'44444444-4444-4444-8444-444444444444':target},last_edited_time:'2026-12-27T11:00:00Z',in_trash:false,properties:{[prop]:{type:'title',title:[{plain_text:body.properties[prop].title[0].text.content}]}}};return Response.json(page);}
    assert.ok(url.endsWith('/pages/'+id));if(method==='GET')return Response.json(page);
    assert.equal(method,'PATCH');if(body.in_trash){trashed++;page.in_trash=true;}else{patched++;page.properties[prop].title=[{plain_text:body.properties[prop].title[0].text.content}];page.last_edited_time='2026-12-27T11:01:00Z';}return Response.json(page);
  }});
  try{await fn(connector,()=>({created,patched,trashed,reads}));}finally{rmSync(dir,{recursive:true,force:true});}
}
test('Notion release round trip uses reviewed actual adapters, exact filter, one durable create/replay, exact title reconciliation and explicit cleanup (fixture only)',()=>fixture(async(c,stats)=>{
  const approvals=[],journal=[];const r=await verifyNotionSync({connector:c,run,confirm:async p=>{approvals.push(p);return true;},checkpoint:async x=>journal.push(structuredClone(x))});
  assert.equal(r.status,'verified');assert.equal(r.cleanup,'trashed');assert.equal(stats().created,1);assert.equal(stats().patched,1);assert.equal(stats().trashed,1);assert.equal(approvals.length,4);assert.ok(journal.some(x=>x.cleanup==='create-uncertain'));assert.ok(r.checks.includes('actual-incoming-reconciliation-review'));
}));
test('Declined Notion review never creates a page',()=>fixture(async(c,stats)=>{const r=await verifyNotionSync({connector:c,run,confirm:async()=>false,checkpoint:async()=>{}});assert.equal(r.status,'declined');assert.equal(stats().created,0);}));
test('Uncertain Notion create stops without retries or unconfirmed cleanup',()=>fixture(async(c,stats)=>{const r=await verifyNotionSync({connector:c,run,confirm:async()=>true,checkpoint:async()=>{}});assert.equal(r.status,'failed');assert.equal(r.cleanup,'create-uncertain');assert.equal(stats().created,1);assert.equal(stats().trashed,0);},{failCreate:true}));
test('Foreign Notion page is rejected before update or trash',()=>fixture(async(c,stats)=>{const r=await verifyNotionSync({connector:c,run,confirm:async()=>true,checkpoint:async()=>{}});assert.equal(r.status,'failed');assert.equal(stats().created,1);assert.equal(stats().patched,0);assert.equal(stats().trashed,0);},{foreign:true}));
test('Voice clip local download is localized and does not depend on provider admission',()=>{
 const app=readFileSync('public/app.mjs','utf8');assert.match(app,/btn\('Save WAV locally','save-record','button',recorded&&!clipBusy\?'':'disabled'\)/);assert.match(app,/case 'save-record':\{if\(!recorded\).*return exportFile\('aariv-voice-note.wav','audio\/wav'/);for(const lang of ['hi-IN','te-IN'])assert.notEqual(localized('Save WAV locally',lang),'Save WAV locally');
});

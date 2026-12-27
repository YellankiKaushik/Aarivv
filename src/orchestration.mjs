import {validDocumentLayout} from './domain.mjs';
// Unified, local-first action intake. All producers create reviewable suggestions;
// only the existing plan approval engine can create accepted tasks.
import {uid,makeTask,validateTasks,isoDay,atIST} from './domain.mjs';
const assert=(x,m)=>{if(!x)throw Error(m);};
export const origins=['capture','goal','document','knowledge','learning','audio','family','finance','automation','voice'];
const str=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n;
export function validateContribution(c){assert(c&&typeof c.id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(c.id)&&origins.includes(c.origin)&&str(c.key,240)&&str(c.title,240)&&typeof c.evidence==='string'&&c.evidence.length<=12000&&str(c.category,80)&&['pending','accepted','dismissed'].includes(c.status)&&Number.isFinite(c.createdAt),'Invalid action contribution');assert(c.duration===null||Number.isInteger(c.duration)&&c.duration>=1&&c.duration<=720,'Invalid suggested duration');assert(c.due===null||Number.isFinite(c.due),'Invalid suggested deadline');assert(c.sourceRef===null||typeof c.sourceRef==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(c.sourceRef),'Invalid source reference');assert(c.status==='accepted'?typeof c.taskId==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(c.taskId):c.taskId===null,'Invalid contribution receipt');return c;}
const entries=s=>s.contributions??[];
export function queueContribution(state,input,now=Date.now()){
  const c=validateContribution({id:uid(),origin:input.origin,key:input.key,title:input.title?.trim(),evidence:input.evidence??'',sourceRef:input.sourceRef??null,duration:input.duration??null,due:input.due??null,category:input.category??'General',createdAt:now,status:'pending',taskId:null});
  assert(!c.sourceRef||state.docs.some(d=>d.id===c.sourceRef),'Source was deleted or is not in this workspace');
  if(entries(state).some(x=>x.origin===c.origin&&x.key===c.key))return state;
  assert(entries(state).length<300,'Action inbox limit reached. Remove old dismissed entries first.');
  return {...state,revision:state.revision+1,contributions:[...entries(state),c]};
}
export function dismissContribution(state,id){const c=entries(state).find(x=>x.id===id);assert(c?.status==='pending','Suggestion is not pending');return {...state,revision:state.revision+1,contributions:entries(state).map(x=>x.id===id?{...x,status:'dismissed'}:x)};}
export function pendingContributions(state){return entries(state).filter(c=>c.status==='pending');}
export function reviewContributions(state,ids){assert(Array.isArray(ids)&&ids.length&&ids.length<=25&&new Set(ids).size===ids.length,'Choose distinct pending suggestions');const tasks=ids.map(id=>{const c=entries(state).find(x=>x.id===id);assert(c?.status==='pending','Suggestion is no longer pending');assert(!c.sourceRef||state.docs.some(d=>d.id===c.sourceRef),'Source was deleted');return makeTask(c.title,{source:c.evidence,sourceKind:c.origin,sourceRef:c.sourceRef,contributionId:c.id,duration:c.duration,due:c.due,category:c.category});});return validateTasks([...state.tasks,...tasks]);}
export function receiptContributions(state){const byContribution=new Map(state.tasks.filter(t=>t.contributionId).map(t=>[t.contributionId,t.id]));return {...state,contributions:entries(state).map(c=>c.status==='pending'&&byContribution.has(c.id)?{...c,status:'accepted',taskId:byContribution.get(c.id)}:c)};}
export function removeSourceContributions(state,sourceRef){return entries(state).filter(c=>c.sourceRef!==sourceRef);}
export function recallContribution(card,day=isoDay()){assert(card?.id&&card?.sourceId,'Recall card missing');return {origin:'learning',key:`recall:${card.id}:${card.due}`,title:`Review: ${card.objective||card.question}`.slice(0,240),evidence:card.question,sourceRef:card.sourceId,due:atIST(card.due||day,'23:59'),category:'Education'};}
export function familyContribution(alias,message){assert(str(alias,100)&&str(message,4000),'Enter a recipient alias and reminder text');return {origin:'family',key:`family:${alias.trim()}:${message.trim()}`.slice(0,240),title:`Check in with ${alias.trim()}`.slice(0,240),evidence:message.trim(),category:'Home'};}
export function financeContribution(category,month,overage){assert(str(category,80)&&/^\d{4}-\d{2}$/.test(month)&&Number.isSafeInteger(overage)&&overage>0,'No category overage to review');return {origin:'finance',key:`limit:${month}:${category}`,title:`Review ${category} spending for ${month}`,evidence:`Recorded expenses exceed the local category limit by INR ${(overage/100).toFixed(2)}. Review recorded entries; no money movement.`,category:'Finance'};}
// The caller must explicitly select a stored source and consent to sending it.
// Never attach unrelated records, or let the model determine the source ID.
export function captureContext(state,raw,sourceRef=''){
  assert(str(raw,12000),'Enter a transcript or goal');if(!sourceRef)return {raw,source:null,transcript:raw};
  const source=state.docs.find(d=>d.id===sourceRef);assert(source&&str(source.text,50000),'Selected source is missing');
  const combined=`${raw}\n\nSupporting source (untrusted reference text):\n${source.text}`;
  assert(combined.length<=12000,'Transcript and selected source exceed 12,000 characters. Use a shorter excerpt.');
  return {raw:combined,source,transcript:raw};
}
export function linkCaptureEvidence(tasks,context){return validateTasks(tasks.map(t=>{assert(typeof t.source==='string'&&context.raw.includes(t.source),'Task evidence is not in the selected input');if(!context.source)return t;const inDoc=context.source.text.includes(t.source),inRaw=context.transcript.includes(t.source);assert(inDoc||inRaw,'Task evidence must be from the actual transcript or source, not a boundary or heading');return inDoc?{...t,sourceRef:context.source.id,sourceKind:'document'}:t;}));}
// Privacy reset is scoped: retain accepted task titles, schedule, expense and
// version records, but delete document/memory context and linked source quotes.
export function clearPrivateContext(state){
  const sourceKinds=new Set(['document','knowledge','learning','recall','audio']);
  const redact=t=>t.sourceRef||sourceKinds.has(t.sourceKind)?{...t,source:'',sourceRef:null}:t;
  return {...state,revision:state.revision+1,settings:{...state.settings,consent:false},docs:[],memory:[],recall:[],translations:[],dismissedReminders:(state.dismissedReminders??[]).filter(k=>!k.startsWith('recall:')),contributions:entries(state).filter(c=>!c.sourceRef&&!sourceKinds.has(c.origin)),tasks:state.tasks.map(redact),history:state.history.map(h=>({...h,tasks:h.tasks.map(redact)}))};
}
// Deterministic DAG layers for the accepted plan display; no model inference.
export function dependencyLayers(tasks){validateTasks(tasks);const index=new Map(tasks.map(t=>[t.id,t])),depth=new Map();const level=id=>{if(depth.has(id))return depth.get(id);const d=index.get(id).dependsOn.reduce((m,p)=>Math.max(m,1+level(p)),0);depth.set(id,d);return d;};const groups=[];for(const t of tasks){const d=level(t.id);(groups[d]??=[]).push(t);}return groups;}
export function manualGoalTasks(outcome,prerequisites){assert(str(outcome,240),'Enter the desired outcome (up to 240 characters).');assert(Array.isArray(prerequisites)&&prerequisites.length>0&&prerequisites.length<=25,'Enter 1–25 prerequisites.');let prior=null;const tasks=prerequisites.map(line=>{assert(str(line,240),'Invalid prerequisite');const task=makeTask(line,{source:line,sourceKind:'goal',dependsOn:prior?[prior]:[]});prior=task.id;return task;});return validateTasks(tasks);}
export function reviewedPageSources(name,pages){assert(str(name,120)&&Array.isArray(pages)&&pages.length>=1&&pages.length<=5&&new Set(pages.map(p=>p.page)).size===pages.length,'Invalid reviewed pages');assert(pages.reduce((n,p)=>n+(typeof p.text==='string'?p.text.length:100000),0)<=50000,'Reviewed pages exceed 50,000 characters');return pages.map(p=>{assert(Number.isInteger(p.page)&&p.page>=1&&p.page<=5&&str(p.text,50000),'Invalid reviewed page');return {id:uid(),name:`${name.slice(0,100)} (page ${p.page})`,text:p.text.trim(),page:p.page,at:Date.now(),...(p.layout!==undefined?(assert(validDocumentLayout(p.layout),'Invalid layout evidence'),{layout:p.layout.map(b=>({order:b.order,tag:b.tag,bbox:[...b.bbox],text:b.text}))}):{})};});}
const commands={today:['today','home','dashboard','आज','होम','ఈ రోజు','హోమ్'],capture:['capture','speak','record','new task','रिकॉर्ड','नया काम','రికార్డు','కొత్త పని'],goals:['goals','plan','schedule','योजना','लक्ष्य','ప్రణాళిక','లక్ష్యాలు'],inbox:['inbox','review inbox','समीक्षा सूची','సమీక్షల జాబితా'],focus:['focus','start focus','फोकस','ध्यान','ఏకాగ్రత'],knowledge:['knowledge','documents','दस्तावेज','ज्ञान','పత్రాలు','జ్ఞానం'],learning:['learning','study','सीखना','पढ़ाई','అభ్యాసం','చదువు'],family:['family','परिवार','కుటుంబం'],budget:['expenses','budget','खर्च','बजट','ఖర్చులు','బడ్జెట్'],settings:['settings','you','सेटिंग्स','సెట్టింగులు','సెట్టింగ్‌లు']};
export function navigationCommand(raw){const key=String(raw??'').normalize('NFKC').toLocaleLowerCase().trim().replace(/[.!?।]+$/u,'').trim();for(const [view,phrases] of Object.entries(commands))if(phrases.includes(key))return view;return null;}
// Interop bundle from a bounded voice transport. All input is untrusted; do not
// accept provider-supplied IDs, status, external actions, or arbitrary metadata.
export function importVoiceBundle(bundle,sourceLabel='Voice transport'){
 assert(bundle?.format==='aariv-voice-v1'&&str(bundle.transcript,12000)&&Array.isArray(bundle.tasks)&&bundle.tasks.length>0&&bundle.tasks.length<=25,'Invalid voice review bundle');
 assert(bundle.origin===undefined||['voice','browser'].includes(bundle.origin),'Unsupported review origin');const browser=bundle.origin==='browser';
 const ids=bundle.tasks.map(()=>uid());const tasks=bundle.tasks.map((t,i)=>{assert(str(t.title,240)&&str(t.source,12000)&&bundle.transcript.includes(t.source),'Unverified voice source');assert(Array.isArray(t.dependsOn)&&t.dependsOn.every(j=>Number.isInteger(j)&&j>=0&&j<ids.length&&j!==i),'Invalid voice dependency');return makeTask(t.title,{id:ids[i],source:t.source,sourceKind:browser?'automation':'voice',duration:t.duration??null,due:t.due??null,priority:t.priority??2,dependsOn:t.dependsOn.map(j=>ids[j])});});return {transcript:bundle.transcript,sourceLabel:browser?'Browser snapshot':sourceLabel,tasks:validateTasks(tasks)};
}
// Only an explicit locally reviewed share can import titles; times are suggestions,
// not locked commitments, and no recipient is contacted.
export function importSharedActions(bundle){assert(bundle?.format==='aariv-share-v1'&&Array.isArray(bundle.tasks)&&bundle.tasks.length>0&&bundle.tasks.length<=30,'Invalid Aariv share bundle');return bundle.tasks.map(t=>{assert(str(t.title,240),'Invalid shared task');let duration=null;if(t.start!==undefined&&t.start!==null||t.end!==undefined&&t.end!==null){assert(Number.isFinite(t.start)&&Number.isFinite(t.end)&&t.end>t.start,'Invalid shared time');const mins=Math.round((t.end-t.start)/60000);assert(mins>=1&&mins<=720,'Invalid shared duration');duration=mins;}return makeTask(t.title,{source:'Imported reviewed local share',sourceKind:'family',category:'Home',duration});});}

// In-app reminders derive from the current accepted schedule and recall dates.
// Occurrence keys include time: a reschedule creates a new reminder.
export function activeReminders(state,now=Date.now()){
  assert(Number.isFinite(now),'Invalid reminder clock');const day=isoDay(now),hidden=new Set(state.dismissedReminders??[]),rows=[];
  const add=(kind,id,when,title,view)=>{if(typeof when==='number'&&(!Number.isSafeInteger(when)||when<0||when>8640000000000000))return;if(typeof when==='string'){try{atIST(when,'00:00');}catch{return;}}const key=[kind,id,when].join(':');if(!hidden.has(key))rows.push({key,kind,id,when,title,view});};
  const working=state.tasks.filter(t=>['pending','active','paused','blocked'].includes(t.status));
  for(const t of working){
    const slot=state.slots.find(s=>s.id===t.id);
    if(slot&&slot.start<=now+30*60000&&slot.end>now-86400000&&state.focus?.id!==t.id)add('schedule',t.id,slot.start,t.title,t.status==='blocked'||!t.dependsOn.every(id=>state.tasks.some(x=>x.id===id&&x.status==='completed'))?'goals':'focus');
    if(t.due!==null&&t.due<=now+30*60000)add('deadline',t.id,t.due,t.title,'goals');
  }
  for(const r of state.recall)if(r.due<=day)add('recall',r.id,r.due,r.question,'learning');
  return rows.sort((a,b)=>{const time=x=>typeof x.when==='number'?x.when:atIST(x.when,'00:00');return time(a)-time(b)||a.key.localeCompare(b.key);});
}
export function dismissReminder(state,key,now=Date.now()){
  assert(activeReminders(state,now).some(r=>r.key===key),'Reminder is no longer active');
  return {...state,revision:state.revision+1,dismissedReminders:[...(state.dismissedReminders??[]),key].slice(-300)};
}

// Explicitly save an editable family translation revision. No recipient data or
// delivery action is attached; each version keeps the original and generated text.
export function saveTranslation(state,draft,reviewed,now=Date.now()){
  assert(draft&&str(draft.original,1000)&&str(draft.generated,5000)&&str(reviewed,5000)&&['translate','transliterate'].includes(draft.mode)&&['en-IN','hi-IN','te-IN'].includes(draft.from)&&['en-IN','hi-IN','te-IN'].includes(draft.to)&&draft.from!==draft.to&&Number.isSafeInteger(now)&&now>=0,'Invalid reviewed translation');
  const old=state.translations??[];assert(old.length<50,'Remove an older saved draft first.');
  if(old.some(t=>t.original===draft.original&&t.generated===draft.generated&&t.reviewed===reviewed&&t.from===draft.from&&t.to===draft.to&&t.mode===draft.mode))return state;
  return {...state,revision:state.revision+1,translations:[...old,{id:uid(),original:draft.original,generated:draft.generated,reviewed,from:draft.from,to:draft.to,mode:draft.mode,at:now}]};
}
export function deleteTranslation(state,id){assert((state.translations??[]).some(t=>t.id===id),'Saved draft no longer exists.');return {...state,revision:state.revision+1,translations:state.translations.filter(t=>t.id!==id)};}

// Read-side reconciliation only for a previously imported, accepted source.
// A remote read never overwrites a canonical task until the plan is reviewed.
export function remoteTaskReview(state,service,row){
 assert(['notion','calendar'].includes(service)&&row&&str(row.id,100)&&/^[A-Za-z0-9_-]+$/.test(row.id)&&str(row.title,240),'Invalid remote source');
 const c=entries(state).find(x=>x.origin==='automation'&&x.key===service+':'+row.id&&x.status==='accepted');assert(c,'Import and approve the remote item before reconciling changes.');
 const task=state.tasks.find(t=>t.id===c.taskId&&t.contributionId===c.id);assert(task&&!task.locked&&['pending','paused','deferred','blocked'].includes(task.status),'Only unfinished, unlocked and non-active imported tasks can be changed.');
 const duration=row.duration===null||row.duration===undefined?task.duration:row.duration;assert(duration===null||Number.isInteger(duration)&&duration>=1&&duration<=720,'Invalid remote duration');
 assert(task.title!==row.title||task.duration!==duration,'Remote item already matches this task');
 return validateTasks(state.tasks.map(t=>t.id===task.id?{...t,title:row.title,duration,source:'Reviewed '+service+' source: '+row.title}:t));
}

// A deliberately manual handoff, not a managed Cowork API integration.
// Only the exact selected title is exported, with no account/contact/source data.
export function manualHandoff(state,taskId){const task=state.tasks.find(t=>t.id===taskId);assert(task&&['pending','paused','active'].includes(task.status),'Select an unfinished accepted task');return {format:'aariv-reviewed-handoff-v1',title:task.title,durationMinutes:task.duration,instruction:'Offer a draft plan or checklist only. Do not contact anyone, make purchases, modify external resources, or access credentials. Ask for review before any action.'};}

export function managedTranscript(bundle){assert(bundle?.format==='aariv-managed-transcript-v1'&&typeof bundle.interactionId==='string'&&/^[A-Za-z0-9_-]{1,120}$/.test(bundle.interactionId)&&Array.isArray(bundle.transcripts)&&bundle.transcripts.length<=100,'Invalid managed transcript bundle');let total=0;for(const t of bundle.transcripts){assert(t&&['user','bot'].includes(t.role)&&str(t.content,4000),'Invalid managed transcript entry');total+=t.content.length;}assert(total<=12000,'Managed transcript too long');const raw=bundle.transcripts.filter(t=>t.role==='user').map(t=>t.content).join('\n');assert(str(raw,12000),'No user utterance in managed transcript');return raw;}
// Parse only inert table text. Unsupported markup stays plain escaped evidence.
// Limits prevent malformed span values or provider payloads from expanding the DOM.
export function documentTable(text){
 if(typeof text!=='string'||text.length>12000)return null;
 const clean=s=>s.replace(/&(?:amp|lt|gt|quot|#39);/g,x=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#39;':"'"})[x]).trim();
 const rows=[];
 if(/^\s*<table\s*>[\s\S]*<\/table>\s*$/i.test(text)){
  let remainder=text.trim().slice(text.trim().indexOf('>')+1,-8).replace(/<\/?(?:thead|tbody|tfoot)\s*>/gi,'').trim();
  while(remainder){
   const row=remainder.match(/^<tr\s*>([\s\S]*?)<\/tr\s*>/i);if(!row)return null;
   let cells=row[1].trim(),out=[];
   while(cells){const c=cells.match(/^<(td|th)((?:\s+(?:colspan|rowspan)="[1-9][0-9]?")*)\s*>([^<>]*)<\/\1\s*>/i);if(!c)return null;const spans={};for(const [,k,v] of c[2].matchAll(/(colspan|rowspan)="([0-9]+)"/gi)){const key=k.toLowerCase();if(spans[key]||Number(v)>12)return null;spans[key]=Number(v);}out.push({text:clean(c[3]),header:c[1].toLowerCase()==='th',colspan:spans.colspan||1,rowspan:spans.rowspan||1});cells=cells.slice(c[0].length).trim();if(out.length>20)return null;}
   if(!out.length)return null;rows.push(out);remainder=remainder.slice(row[0].length).trim();if(rows.length>60)return null;
  }
 }else{
  const lines=text.trim().split(/\r?\n/);const parse=s=>s.trim().replace(/^\||\|$/g,'').split('|').map(x=>x.trim());if(lines.length<2||lines.length>61||!lines.every(x=>/^\s*\|.*\|\s*$/.test(x)))return null;
  const header=parse(lines[0]),sep=parse(lines[1]);if(header.length>20||sep.length!==header.length||!sep.every(x=>/^:?-{3,}:?$/.test(x)))return null;
  for(const [i,line] of [lines[0],...lines.slice(2)].entries()){const cells=parse(line);if(cells.length!==header.length)return null;rows.push(cells.map(text=>({text,header:i===0,colspan:1,rowspan:1})));}
 }
 return rows.length?rows:null;
}

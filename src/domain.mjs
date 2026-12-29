// Aariv canonical domain; owner-authorized source ports documented in docs/SOURCE_REUSE.md.
export const uid = () => crypto.randomUUID();
export const LANGS = ['en-IN','hi-IN','te-IN'];
export const taskStatuses = ['pending','active','paused','completed','deferred','blocked'];
export const isoDay = (now=Date.now()) => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
export function dayAfter(day,n=1){ return new Date(Date.parse(day+'T00:00:00+05:30')+n*86400000+19800000).toISOString().slice(0,10); }
export function atIST(day,time){ if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw Error('Invalid date or time'); const n=Date.parse(`${day}T${time}:00+05:30`);if(!Number.isFinite(n)||isoDay(n)!==day)throw Error('Invalid date'); return n; }
export const timeLabel = ms => new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:true}).format(ms);
export function windowOf(day,start,end){const a=atIST(day,start),b=atIST(day,end);if(b<=a)throw Error('Availability must end after it begins');return {start:a,end:b};}
const invariant=(ok,msg)=>{if(!ok)throw Error(msg)};
const timestamp=value=>Number.isSafeInteger(value)&&Math.abs(value)<=8.64e15;
export function makeTask(title,extra={}){return {id:uid(),title:title.trim(),duration:null,due:null,priority:2,dependsOn:[],status:'pending',source:'',sourceKind:'user',category:'General',locked:null,completedAt:null,actualMs:0,...extra};}
export function validateTasks(tasks){
  invariant(Array.isArray(tasks)&&tasks.length<=100,'Task limit exceeded');
  const ids=new Set(),contributionIds=new Set();
  for(const t of tasks){invariant(t&&typeof t.id==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(t.id)&&!ids.has(t.id),'Duplicate or invalid task ID');ids.add(t.id);
    invariant(typeof t.title==='string'&&t.title.trim().length>0&&t.title.length<=240,'Enter a task title (1–240 characters)');
    invariant(t.duration===null||Number.isInteger(t.duration)&&t.duration>0&&t.duration<=720,'Duration must be 1–720 minutes or unknown');
    invariant(t.due===null||timestamp(t.due),'Invalid deadline'); invariant([1,2,3].includes(t.priority),'Invalid priority');
    invariant(Array.isArray(t.dependsOn)&&new Set(t.dependsOn).size===t.dependsOn.length&&t.dependsOn.every(x=>typeof x==='string'),'Invalid dependencies');
    invariant(taskStatuses.includes(t.status),'Invalid task status');invariant(typeof t.source==='string'&&t.source.length<=12000,'Invalid source');
    invariant(typeof t.category==='string'&&t.category.length<=80,'Invalid category');
    invariant(Number.isFinite(t.actualMs)&&t.actualMs>=0,'Invalid focus duration');
    if(t.contributionId!=null){invariant(typeof t.contributionId==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(t.contributionId)&&!contributionIds.has(t.contributionId),'Invalid or duplicate action origin');contributionIds.add(t.contributionId);}
    if(t.locked)invariant(timestamp(t.locked.start)&&timestamp(t.locked.end)&&t.locked.end>t.locked.start&&t.duration!==null&&t.locked.end-t.locked.start===t.duration*60000,'Invalid locked commitment');
  }
  const map=new Map(tasks.map(t=>[t.id,t]));const visiting=new Set(),done=new Set();
  function visit(id){invariant(map.has(id),'Unknown prerequisite');if(done.has(id))return;invariant(!visiting.has(id),'Dependency cycle detected');visiting.add(id);for(const p of map.get(id).dependsOn)visit(p);visiting.delete(id);done.add(id);}
  for(const t of tasks)visit(t.id);return tasks;
}
export function readyTasks(tasks){validateTasks(tasks);const done=new Set(tasks.filter(t=>t.status==='completed').map(t=>t.id));return tasks.filter(t=>['pending','active','paused'].includes(t.status)&&t.dependsOn.every(d=>done.has(d))).sort(rank);}
// Retraza frontier.ts: dependency leverage and impact × urgency × leverage / effort.
// Only canonical ready tasks are scored; no invented likelihood.
export function actionFrontier(tasks){const ready=readyTasks(tasks),pending=tasks.filter(t=>!['completed','deferred','blocked'].includes(t.status));return ready.map(task=>{
  const direct=pending.filter(t=>t.dependsOn.includes(task.id)).length;
  const leverage=1+direct;
  const urgency=task.due===null?2:3;
  const effort=task.duration===null?2:Math.max(task.duration/30,0.25);
  return {task,score:Math.round(task.priority*urgency*leverage/effort*100)/100,unlocks:direct};
}).sort((a,b)=>Number(b.task.status==='active')-Number(a.task.status==='active')||Number(b.task.locked!==null)-Number(a.task.locked!==null)||(a.task.due??Infinity)-(b.task.due??Infinity)||b.score-a.score||rank(a.task,b.task));}
// Keep the imported ready-frontier scoring, but respect the approved timeline.
// A future fixed appointment must not displace an action scheduled for now.
// Unscheduled ready actions remain selectable rather than silently discarded.
export function recommendedAction(state,now=Date.now()){
  const frontier=actionFrontier(state.tasks),slots=new Map(state.slots.map(s=>[s.id,s]));
  if(!frontier.length)return null;
  const active=frontier.find(r=>r.task.id===state.focus?.id);
  if(active)return {...active,slot:slots.get(active.task.id)||null,reason:'active'};
  const scheduled=frontier.filter(r=>slots.has(r.task.id)).map(r=>({...r,slot:slots.get(r.task.id)}));
  const current=scheduled.find(r=>r.slot.start<=now&&now<r.slot.end);
  if(current)return {...current,reason:'current'};
  const missed=scheduled.filter(r=>r.slot.end<=now&&!r.slot.locked).sort((a,b)=>a.slot.start-b.slot.start)[0];
  if(missed)return {...missed,reason:'overdue'};
  const future=scheduled.filter(r=>r.slot.start>now).sort((a,b)=>a.slot.start-b.slot.start)[0];
  if(future)return {...future,reason:'upcoming'};
  return {...frontier[0],slot:slots.get(frontier[0].task.id)||null,reason:'review'};
}
// Reverse-Engg-VibeSprint frontier.ts progressOf: canonical goal actions only.
export function progressOf(tasks){const trackable=tasks,done=trackable.filter(t=>t.status==='completed').length,total=trackable.length;return {done,total,percent:total===0?0:Math.round(done/total*100)};}
// Hazlo taskExtractor.ts: numbered/bullet lists and imperative conjunction splits.
// Preserve mixed prose/list input and exact source spans; only split clear commands.
export function captureParts(raw){
  const imperative=/^(?:call|email|send|make|do|finish|start|buy|get|check|review|update|create|write|schedule|remind|meet|submit|pay|book|plan|prepare|organize|clean|fix|build|design|develop|test|deploy|launch|open|close|read|listen|watch|learn|study|practice|exercise|run|walk|cook|eat|drink|sleep|rest|visit|travel|return|find|help|share|explain|report|discuss|research|upload|download|edit|revise|complete)\b/i;
  const numberedPattern=/^\s*\d+[.)]\s+/;
  const bulletPattern=/^\s*[-*•]\s+/u;
  return raw.split(/\r?\n|;/u).flatMap(line=>line.replace(numberedPattern,'').replace(bulletPattern,'').split(/[.!?।](?=\s|$)/u)).map(x=>x.trim()).filter(Boolean).flatMap(sentence=>{
    const andMatch=sentence.match(/^(.+?)\s+and\s+([^.!?]+)$/i);
    return andMatch&&imperative.test(andMatch[1])&&imperative.test(andMatch[2])?[andMatch[1].trim(),andMatch[2].trim()]:[sentence];
  });
}
// Hazlo speechRecognition.ts getSpeechErrorMessage adapted from vendor speech
// errors to native getUserMedia DOMException names. No implicit restarts.
export function microphoneError(name){
  switch(name){
    case 'NotAllowedError':case 'SecurityError':return 'Microphone permission denied. Allow microphone access or type instead.';
    case 'NotFoundError':case 'DevicesNotFoundError':return 'No microphone found. Check your device microphone or type instead.';
    case 'NotReadableError':case 'TrackStartError':return 'Microphone unavailable. Close other recording apps or type instead.';
    default:return 'Voice recording stopped unexpectedly. Try again or type instead.';
  }
}
function rank(a,b){return (a.due??Infinity)-(b.due??Infinity)||b.priority-a.priority||a.title.localeCompare(b.title)||a.id.localeCompare(b.id);}
export const PLAN_POLICIES=Object.freeze(['deadline','priority','shortest']);
function policyRank(policy){invariant(PLAN_POLICIES.includes(policy),'Unknown planning strategy');return policy==='priority'?(a,b)=>b.priority-a.priority||rank(a,b):policy==='shortest'?(a,b)=>(a.duration??Infinity)-(b.duration??Infinity)||rank(a,b):rank;}
export function schedule(tasks,availability,policy='deadline'){validateTasks(tasks);const compare=policyRank(policy);invariant(availability&&timestamp(availability.start)&&timestamp(availability.end)&&availability.end>availability.start,'Set a valid availability window');const slots=[],unscheduled=[],ends=new Map(),pending=new Map();
  for(const t of tasks){if(t.status==='completed'){ends.set(t.id,-Infinity);continue;}if(['blocked','deferred'].includes(t.status)){unscheduled.push({id:t.id,reason:t.status});continue;}if(t.locked){const s={id:t.id,...t.locked,locked:true};invariant(s.start>=availability.start&&s.end<=availability.end,'Locked commitment outside availability');invariant(!slots.some(x=>x.start<s.end&&s.start<x.end),'Overlapping locked commitments');invariant(t.due===null||s.end<=t.due,'Locked commitment after deadline');slots.push(s);ends.set(t.id,s.end);}else pending.set(t.id,t);}
  const missed=new Set(unscheduled.map(x=>x.id));
  function fit(earliest,duration,latest){let start=Math.max(earliest,availability.start);for(const s of [...slots].sort((a,b)=>a.start-b.start)){if(s.end<=start)continue;if(start+duration<=s.start)break;start=Math.max(start,s.end);}return start+duration<=Math.min(availability.end,latest)?start:null;}
  // Fixed commitments impose hard latest-finish constraints on prerequisites.
  const fixedLimits=new Map(),byId=new Map(tasks.map(t=>[t.id,t])),ordered=[],visited=new Set();
  function order(task){if(visited.has(task.id))return;visited.add(task.id);task.dependsOn.forEach(id=>order(byId.get(id)));ordered.push(task);}
  tasks.forEach(order);
  for(const task of ordered.reverse()){
    if(task.status==='completed')continue;
    const limit=fixedLimits.get(task.id)??Infinity,start=Math.min(task.locked?.start??Infinity,limit-(task.duration??0)*60000);
    if(Number.isFinite(start))for(const id of task.dependsOn)fixedLimits.set(id,Math.min(fixedLimits.get(id)??Infinity,start));
  }
  // Recompute the ready frontier after each placement, not each batch.
  while(pending.size){
    const blocked=[...pending.values()].filter(t=>t.dependsOn.some(d=>missed.has(d)));for(const t of blocked){unscheduled.push({id:t.id,reason:'Prerequisite unscheduled or blocked'});missed.add(t.id);pending.delete(t.id);}
    const t=[...pending.values()].filter(t=>t.dependsOn.every(d=>ends.has(d))).sort((a,b)=>(fixedLimits.get(a.id)??Infinity)-(fixedLimits.get(b.id)??Infinity)||compare(a,b))[0];
    if(!t){if(blocked.length)continue;for(const x of pending.values())unscheduled.push({id:x.id,reason:'Prerequisite unavailable'});break;}
    const earliest=Math.max(availability.start,...t.dependsOn.map(d=>ends.get(d))),latest=Math.min(t.due??Infinity,fixedLimits.get(t.id)??Infinity);
    const start=t.duration===null?null:fit(earliest,t.duration*60000,latest);
    if(start===null){unscheduled.push({id:t.id,reason:t.duration===null?'Duration needed':'No time before deadline/window end'});missed.add(t.id);}else{const end=start+t.duration*60000;slots.push({id:t.id,start,end,locked:false});ends.set(t.id,end);}
    pending.delete(t.id);
  }
  for(const t of tasks.filter(t=>t.locked&&t.status!=='completed'))invariant(t.dependsOn.every(id=>ends.has(id)&&ends.get(id)<=t.locked.start),'Locked commitment has unavailable prerequisite');
  return {slots:slots.sort((a,b)=>a.start-b.start),unscheduled};
}
export function manualExtract(raw,day=isoDay()){
  invariant(typeof raw==='string'&&raw.trim()&&raw.length<=12000,'Enter a thought (up to 12,000 characters)');
  atIST(day,'00:00');const parts=captureParts(raw);
  invariant(parts.length>0&&parts.length<=25,'Enter 1-25 clearly separated actions.');
  return parts.map(p=>{
    const normalized=p.replace(/[\u0966-\u096f\u0c66-\u0c6f]/gu,c=>String(c.codePointAt(0)-(c.codePointAt(0)>=0x0c66?0x0c66:0x0966)));
    const lengths=[...normalized.matchAll(/(?:^|[^\d])(\d{1,3})\s*(?:min(?:ute)?s?\b|\u092e\u093f\u0928\u091f|\u0c28\u0c3f\u0c2e\u0c3f\u0c37\u0c3e\u0c32\u0c41|\u0c28\u0c3f\u0c2e\u0c3f\u0c37\u0c02|\u0c2e\u0c3f\u0c28\u0c3f\u0c1f\u0c4d\u0c38\u0c4d)/giu)].map(m=>Number(m[1]));
    const d=new Set(lengths).size===1&&!/(?:^|[^\d])[-+]\s*\d+\s*(?:min|\u092e\u093f\u0928\u091f|\u0c28\u0c3f\u0c2e\u0c3f\u0c37)|\d[.,]\d+\s*(?:min|\u092e\u093f\u0928\u091f|\u0c28\u0c3f\u0c2e\u0c3f\u0c37)/iu.test(normalized)&&!/\d+\s*(?:[-\u2013]|\bto\b)\s*\d+\s*(?:min|\u092e\u093f\u0928\u091f|\u0c28\u0c3f\u0c2e\u0c3f\u0c37)/iu.test(normalized)?lengths[0]:null;
    const dates=new Set([...normalized.matchAll(/\b(?:due(?:\s+on)?|by|deadline\s*[:=]?)\s+(\d{4}-\d{2}-\d{2})\b/gi)].map(m=>m[1]));
    if(/\btomorrow\b|\u0c30\u0c47\u0c2a\u0c41/iu.test(p))dates.add(dayAfter(day));
    if(/\btoday\b|\u0906\u091c|\u0c08 \u0c30\u0c4b\u0c1c\u0c41|\u0c08\u0c30\u0c4b\u0c1c\u0c41/iu.test(p))dates.add(day);
    let due=null;if(dates.size===1)try{due=atIST([...dates][0],'23:59');}catch{/* Invalid date remains unknown for review. */}
    return makeTask(p.slice(0,240),{duration:d&&d<=720?d:null,due,source:p,sourceKind:'capture',category:'General'});
  });
}
export function modelTasks(payload,source){invariant(payload&&Array.isArray(payload.tasks)&&payload.tasks.length>0&&payload.tasks.length<=25,'Unexpected task schema');
  const ids=payload.tasks.map(()=>uid());const tasks=payload.tasks.map((p,i)=>{invariant(p&&typeof p.title==='string'&&typeof p.quote==='string'&&p.quote.trim()&&source.includes(p.quote),'Unverified source quote');invariant(Array.isArray(p.dependencies)&&p.dependencies.every(d=>Number.isInteger(d)&&d>=0&&d<ids.length&&d!==i),'Invalid model dependency');
    invariant(p.deadline===null||typeof p.deadline==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(p.deadline),'Invalid model deadline');return makeTask(p.title,{id:ids[i],duration:p.minutes,due:p.deadline===null?null:atIST(p.deadline,'23:59'),priority:p.priority,dependsOn:p.dependencies.map(d=>ids[d]),source:p.quote,sourceKind:'model',category:'General'});}); return validateTasks(tasks);}
export function newState(){return {schema:1,revision:0,tasks:[],history:[],receipts:[],slots:[],unscheduled:[],focus:null,docs:[],expenses:[],memory:[],recall:[],goals:[],limits:[],contributions:[],dismissedReminders:[],translations:[],onboarded:false,settings:{lang:'en-IN',day:isoDay(),start:'09:00',end:'18:00',consent:false},checkins:[]};}
export function compareSchedules(tasks,availability){validateTasks(tasks);return PLAN_POLICIES.map(policy=>{try{const result=schedule(tasks,availability,policy);return {policy,feasible:true,scheduled:result.slots.length,unscheduled:result.unscheduled.length,minutes:result.slots.reduce((n,x)=>n+(x.end-x.start)/60000,0)};}catch{return {policy,feasible:false,scheduled:0,unscheduled:0,minutes:0};}});}
export function assertReviewBase(state,base){invariant(Number.isSafeInteger(base)&&state.revision===base,'Workspace changed; reject this draft and start a new review.');return state;}
export function propose(state,tasks,availability,reason='New plan',policy='deadline'){invariant(!state.focus,'Pause current focus before changing the plan.');const result=schedule(tasks,availability,policy);return {id:uid(),base:state.revision,tasks:structuredClone(tasks),availability,reason,policy,...result};}
export function approve(state,draft){if(state.receipts.includes(draft.id))return state;invariant(state.revision===draft.base,'Plan changed; review a fresh proposal');invariant(!state.focus,'Pause current focus before changing the plan.');const result=schedule(draft.tasks,draft.availability,draft.policy??'deadline');invariant(JSON.stringify(result.slots)===JSON.stringify(draft.slots)&&JSON.stringify(result.unscheduled)===JSON.stringify(draft.unscheduled),'Schedule changed; review a fresh proposal');for(const old of state.tasks.filter(t=>t.status==='completed'||t.locked)){const next=draft.tasks.find(t=>t.id===old.id);invariant(next&&JSON.stringify(next)===JSON.stringify(old),'Completed and locked tasks must stay unchanged');}
  return {...state,revision:state.revision+1,tasks:structuredClone(draft.tasks),...result,history:[...state.history,{revision:state.revision,tasks:structuredClone(state.tasks),slots:structuredClone(state.slots),reason:draft.reason,at:Date.now()}].slice(-30),receipts:[...state.receipts,draft.id].slice(-100)};}
export function revise(state,{delay=0,availability,reason='Check-in',policy='deadline'}={}){invariant(Number.isInteger(delay)&&delay>=0&&delay<=720,'Invalid delay');return propose(state,state.tasks,{start:availability.start+delay*60000,end:availability.end},reason,policy);}
export function completionWindow(availability,now=Date.now()){invariant(availability&&timestamp(availability.start)&&timestamp(availability.end)&&timestamp(now),'Set a valid availability window');const start=Math.max(availability.start,Math.ceil(now/60000)*60000);invariant(start<availability.end,'Day ended. Choose a new availability window.');return {start,end:availability.end};}
// Completion proposes a reviewable schedule for remaining time, never auto-approves.
export function completionCandidate(state,now=Date.now(),policy='deadline'){
  if(state.focus)return {candidate:null,reason:'Pause current focus before changing the plan.'};
  const availability=windowOf(state.settings.day,state.settings.start,state.settings.end);
  let remaining;try{remaining=completionWindow(availability,now);}catch(e){return {candidate:null,reason:e.message};}const {start}=remaining;
  if(state.tasks.some(t=>t.status!=='completed'&&t.locked&&t.locked.start<start))return {candidate:null,reason:'A fixed commitment needs your review before replanning.'};
  try{return {candidate:propose(state,state.tasks,{start,end:availability.end},'Completion replan',policy),reason:null};}
  catch{return {candidate:null,reason:'Review your availability and fixed commitments before replanning.'};}
}
export function transition(state,id,status,now=Date.now()){const task=state.tasks.find(t=>t.id===id);invariant(task&&taskStatuses.includes(status),'Unknown task/status');invariant(task.status!=='completed','Completed task is immutable');if(['active','completed'].includes(status))invariant(readyTasks(state.tasks).some(t=>t.id===id),'Prerequisite blocked');const tasks=state.tasks.map(t=>t.id===id?{...t,status,completedAt:status==='completed'?now:null}:t);return {...state,revision:state.revision+1,tasks};}
export function startFocus(state,id,now=Date.now()){invariant(!state.focus,'Pause current focus first');invariant(timestamp(now),'Invalid focus time');const next=transition(state,id,'active',now);return {...next,focus:{id,started:now}};}
export function pauseFocus(state,now=Date.now()){if(!state.focus)return state;invariant(timestamp(now),'Invalid focus time');const f=state.focus;const tasks=state.tasks.map(t=>t.id===f.id?{...t,status:'paused',actualMs:t.actualMs+Math.max(0,now-f.started)}:t);return {...state,tasks,revision:state.revision+1,focus:null};}
export function complete(state,id,now=Date.now()){const s=state.focus?.id===id?pauseFocus(state,now):state;return transition(s,id,'completed',now);}
export function diffPlan(state,draft){const old=new Map(state.slots.map(s=>[s.id,s]));const next=new Map(draft.slots.map(s=>[s.id,s]));return [...new Set([...old.keys(),...next.keys()])].filter(id=>JSON.stringify(old.get(id))!==JSON.stringify(next.get(id))).map(id=>({id,before:old.get(id)||null,after:next.get(id)||null}));}
// Reverse-Engg-VibeSprint planner.server.ts diffPlanNodes, adapted to canonical
// immutable IDs (duplicate titles remain distinct) and actual editable fields.
export function diffTasks(beforeTasks,afterTasks){
  validateTasks(beforeTasks);validateTasks(afterTasks);
  const before=new Map(beforeTasks.map(node=>[node.id,node])),after=new Map(afterTasks.map(node=>[node.id,node])),rows=[];
  const fields=['title','duration','due','priority','dependsOn','status','locked','source','sourceKind','category'];
  for(const [key,node] of after){
    const previous=before.get(key);
    if(!previous){rows.push({id:key,type:'ADDED',before:null,after:node.title,fields:[]});continue;}
    const changed=fields.filter(field=>JSON.stringify(previous[field])!==JSON.stringify(node[field]));
    if(changed.length)rows.push({id:key,type:'MODIFIED',before:previous.title,after:node.title,fields:changed});
  }
  for(const [key,node] of before){if(after.has(key))continue;rows.push({id:key,type:'REMOVED',before:node.title,after:null,fields:[]});}
  return rows;
}
export function moneyPaise(value){invariant(typeof value==='string'&&/^\d{1,9}(?:\.\d{1,2})?$/.test(value.trim()),'Use a valid INR amount with up to 2 decimal places');const [a,b='']=value.trim().split('.');return Number(a)*100+Number(b.padEnd(2,'0'));}
export function expenseTotal(expenses){return expenses.reduce((sum,e)=>sum+e.paise,0);}
export function findEvidence(docs,query){
  const tokens=v=>[...new Set(v.normalize('NFKC').toLocaleLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu)||[])].filter(x=>x.length>=2);
  const words=tokens(query);if(!words.length)return [];
  return docs.flatMap(d=>d.text.split(/\r?\n/).map((quote,i)=>({id:d.id,name:d.name,page:d.page??null,line:i+1,quote,score:tokens(quote).filter(w=>words.includes(w)).length}))).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.line-b.line).slice(0,5);
}
export function validDocumentLayout(rows){return Array.isArray(rows)&&rows.length<=500&&rows.every(b=>b&&Number.isSafeInteger(b.order)&&b.order>=1&&b.order<=500&&typeof b.tag==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(b.tag)&&Array.isArray(b.bbox)&&b.bbox.length===4&&b.bbox.every(v=>Number.isFinite(v)&&v>=0&&v<=1)&&b.bbox[2]>=b.bbox[0]&&b.bbox[3]>=b.bbox[1]&&typeof b.text==='string'&&b.text.length<=50000)&&new Set(rows.map(b=>b.order)).size===rows.length&&rows.reduce((n,b)=>n+b.text.length,0)<=50000;}
export function validateState(s){invariant(s&&s.schema===1&&Number.isSafeInteger(s.revision)&&s.revision>=0,'Unsupported data version');validateTasks(s.tasks);for(const k of ['history','receipts','slots','unscheduled','docs','expenses','memory','recall','goals','checkins'])invariant(Array.isArray(s[k])&&s[k].length<=1000,'Invalid data collection');invariant(s.settings&&LANGS.includes(s.settings.lang)&&typeof s.settings.consent==='boolean','Invalid settings');windowOf(s.settings.day,s.settings.start,s.settings.end);
  const safeId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(x);const strings=(x,n)=>typeof x==='string'&&x.length<=n;const records=(rows,validate)=>new Set(rows.map(x=>x?.id)).size===rows.length&&rows.every(x=>x&&safeId(x.id)&&validate(x));
  invariant(records(s.expenses,e=>Number.isSafeInteger(e.paise)&&e.paise>=0&&strings(e.title,240)&&strings(e.category,80)&&(e.at==null||Number.isFinite(e.at)&&Math.abs(e.at)<=8.64e15))&&Number.isSafeInteger(expenseTotal(s.expenses)),'Invalid ledger');
  invariant(records(s.docs,d=>strings(d.name,240)&&strings(d.text,50000)&&(d.page==null||Number.isInteger(d.page)&&d.page>0)&&(d.layout===undefined||validDocumentLayout(d.layout))),'Invalid documents');
  invariant(records(s.memory,m=>strings(m.text,500)&&(m.kind===undefined||m.kind==='duration'&&strings(m.category,80)&&Number.isInteger(m.minutes)&&m.minutes>=1&&m.minutes<=720)),'Invalid memory');invariant(records(s.recall,r=>s.docs.some(d=>d.id===r.sourceId)&&strings(r.objective,500)&&strings(r.question,1000)&&strings(r.answer,5000)&&/^\d{4}-\d{2}-\d{2}$/.test(r.due)&&(r.history===undefined||Array.isArray(r.history)&&r.history.length<=30&&r.history.every(h=>h&&Number.isInteger(h.score)&&h.score>=0&&h.score<=100))&&(r.attempts===undefined||Number.isSafeInteger(r.attempts)&&r.attempts>=0)&&(r.streak===undefined||Number.isSafeInteger(r.streak)&&r.streak>=0)),'Invalid recall');invariant(records(s.goals,g=>strings(g.outcome,12000)&&(g.taskIds===undefined||Array.isArray(g.taskIds)&&g.taskIds.length<=100&&new Set(g.taskIds).size===g.taskIds.length&&g.taskIds.every(safeId))),'Invalid goals');
  invariant(s.limits===undefined||Array.isArray(s.limits)&&s.limits.length<=100&&new Set(s.limits.map(l=>l.category)).size===s.limits.length&&s.limits.every(l=>l&&strings(l.category,80)&&Number.isSafeInteger(l.paise)&&l.paise>0),'Invalid budget limits');
  invariant(s.onboarded===undefined||typeof s.onboarded==='boolean','Invalid onboarding status');
  invariant(s.contributions===undefined||Array.isArray(s.contributions)&&s.contributions.length<=300&&records(s.contributions,c=>['capture','goal','document','knowledge','learning','audio','family','finance','automation','voice'].includes(c.origin)&&strings(c.key,240)&&c.key.trim()&&strings(c.title,240)&&c.title.trim()&&strings(c.evidence,12000)&&strings(c.category,80)&&c.category.trim()&&['pending','accepted','dismissed'].includes(c.status)&&Number.isFinite(c.createdAt)&&(c.duration===null||Number.isInteger(c.duration)&&c.duration>0&&c.duration<=720)&&(c.due===null||Number.isFinite(c.due))&&(c.sourceRef===null||safeId(c.sourceRef)&&s.docs.some(d=>d.id===c.sourceRef))&&(c.status==='accepted'?safeId(c.taskId):c.taskId===null))&&new Set(s.contributions.map(c=>c.origin+'\0'+c.key)).size===s.contributions.length,'Invalid contribution inbox');
  invariant(s.translations===undefined||Array.isArray(s.translations)&&s.translations.length<=50&&records(s.translations,t=>strings(t.original,1000)&&t.original.trim()&&strings(t.generated,5000)&&t.generated.trim()&&strings(t.reviewed,5000)&&t.reviewed.trim()&&LANGS.includes(t.from)&&LANGS.includes(t.to)&&t.from!==t.to&&['translate','transliterate'].includes(t.mode)&&Number.isSafeInteger(t.at)&&t.at>=0),'Invalid reviewed translations');
  invariant(s.dismissedReminders===undefined||Array.isArray(s.dismissedReminders)&&s.dismissedReminders.length<=300&&new Set(s.dismissedReminders).size===s.dismissedReminders.length&&s.dismissedReminders.every(k=>typeof k==='string'&&/^(schedule|deadline|recall):[A-Za-z0-9_-]{1,100}:(?:[0-9]{1,16}|[0-9]{4}-[0-9]{2}-[0-9]{2})$/.test(k)),'Invalid reminder receipts');
  const checkSlots=(slots,tasks)=>{invariant(Array.isArray(slots)&&slots.every(x=>x&&tasks.some(t=>t.id===x.id)&&timestamp(x.start)&&timestamp(x.end)&&x.end>x.start),'Invalid schedule');let ordered=[...slots].sort((a,b)=>a.start-b.start);invariant(new Set(slots.map(x=>x.id)).size===slots.length&&ordered.every((x,i)=>i===0||ordered[i-1].end<=x.start),'Overlapping or duplicate schedule');};checkSlots(s.slots,s.tasks);
  for(const h of s.history){invariant(h&&Number.isInteger(h.revision)&&strings(h.reason,12000),'Invalid history');validateTasks(h.tasks);checkSlots(h.slots,h.tasks);}invariant(s.receipts.every(safeId),'Invalid receipts');invariant(new Set(s.unscheduled.map(u=>u?.id)).size===s.unscheduled.length&&s.unscheduled.every(u=>u&&s.tasks.some(t=>t.id===u.id)&&strings(u.reason,300)),'Invalid unscheduled tasks');invariant(s.focus===null||s.focus&&s.tasks.some(t=>t.id===s.focus.id&&t.status==='active')&&timestamp(s.focus.started),'Invalid focus');return s;}

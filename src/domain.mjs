// Independent Aariv domain: no vendor or browser dependencies.
export const uid = () => crypto.randomUUID();
export const LANGS = ['en-IN','hi-IN','te-IN'];
export const taskStatuses = ['pending','active','paused','completed','deferred','blocked'];
export const isoDay = (now=Date.now()) => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
export function dayAfter(day,n=1){ return new Date(Date.parse(day+'T00:00:00+05:30')+n*86400000+19800000).toISOString().slice(0,10); }
export function atIST(day,time){ if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw Error('Invalid date or time'); const n=Date.parse(`${day}T${time}:00+05:30`);if(!Number.isFinite(n)||isoDay(n)!==day)throw Error('Invalid date'); return n; }
export const timeLabel = ms => new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:true}).format(ms);
export function windowOf(day,start,end){const a=atIST(day,start),b=atIST(day,end);if(b<=a)throw Error('Availability must end after it begins');return {start:a,end:b};}
const invariant=(ok,msg)=>{if(!ok)throw Error(msg)};
export function makeTask(title,extra={}){return {id:uid(),title:title.trim(),duration:null,due:null,priority:2,dependsOn:[],status:'pending',source:'',sourceKind:'user',category:'General',locked:null,completedAt:null,actualMs:0,...extra};}
export function validateTasks(tasks){
  invariant(Array.isArray(tasks)&&tasks.length<=100,'Task limit exceeded');
  const ids=new Set();
  for(const t of tasks){invariant(t&&typeof t.id==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(t.id)&&!ids.has(t.id),'Duplicate or invalid task ID');ids.add(t.id);
    invariant(typeof t.title==='string'&&t.title.trim().length>0&&t.title.length<=240,'Enter a task title (1–240 characters)');
    invariant(t.duration===null||Number.isInteger(t.duration)&&t.duration>0&&t.duration<=720,'Duration must be 1–720 minutes or unknown');
    invariant(t.due===null||Number.isFinite(t.due),'Invalid deadline'); invariant([1,2,3].includes(t.priority),'Invalid priority');
    invariant(Array.isArray(t.dependsOn)&&new Set(t.dependsOn).size===t.dependsOn.length&&t.dependsOn.every(x=>typeof x==='string'),'Invalid dependencies');
    invariant(taskStatuses.includes(t.status),'Invalid task status');invariant(typeof t.source==='string'&&t.source.length<=12000,'Invalid source');
    invariant(typeof t.category==='string'&&t.category.length<=80,'Invalid category');
    invariant(Number.isFinite(t.actualMs)&&t.actualMs>=0,'Invalid focus duration');
    if(t.locked)invariant(Number.isFinite(t.locked.start)&&Number.isFinite(t.locked.end)&&t.locked.end>t.locked.start&&t.duration!==null&&t.locked.end-t.locked.start===t.duration*60000,'Invalid locked commitment');
  }
  const map=new Map(tasks.map(t=>[t.id,t]));const visiting=new Set(),done=new Set();
  function visit(id){invariant(map.has(id),'Unknown prerequisite');if(done.has(id))return;invariant(!visiting.has(id),'Dependency cycle detected');visiting.add(id);for(const p of map.get(id).dependsOn)visit(p);visiting.delete(id);done.add(id);}
  for(const t of tasks)visit(t.id);return tasks;
}
export function readyTasks(tasks){validateTasks(tasks);const done=new Set(tasks.filter(t=>t.status==='completed').map(t=>t.id));return tasks.filter(t=>['pending','active','paused'].includes(t.status)&&t.dependsOn.every(d=>done.has(d))).sort(rank);}
function rank(a,b){return (a.due??Infinity)-(b.due??Infinity)||b.priority-a.priority||a.title.localeCompare(b.title)||a.id.localeCompare(b.id);}
export function schedule(tasks,availability){validateTasks(tasks);invariant(availability&&Number.isFinite(availability.start)&&Number.isFinite(availability.end)&&availability.end>availability.start,'Set a valid availability window');const slots=[],unscheduled=[],ends=new Map(),pending=new Map();
  for(const t of tasks){if(t.status==='completed'){ends.set(t.id,-Infinity);continue;}if(['blocked','deferred'].includes(t.status)){unscheduled.push({id:t.id,reason:t.status});continue;}if(t.locked){const s={id:t.id,...t.locked,locked:true};invariant(s.start>=availability.start&&s.end<=availability.end,'Locked commitment outside availability');invariant(!slots.some(x=>x.start<s.end&&s.start<x.end),'Overlapping locked commitments');invariant(t.due===null||s.end<=t.due,'Locked commitment after deadline');slots.push(s);ends.set(t.id,s.end);}else pending.set(t.id,t);}
  const missed=new Set(unscheduled.map(x=>x.id));
  function fit(earliest,duration,latest){let start=Math.max(earliest,availability.start);for(const s of [...slots].sort((a,b)=>a.start-b.start)){if(s.end<=start)continue;if(start+duration<=s.start)break;start=Math.max(start,s.end);}return start+duration<=Math.min(availability.end,latest)?start:null;}
  while(pending.size){let progressed=false;for(const t of [...pending.values()].sort(rank)){
    if(t.dependsOn.some(d=>missed.has(d))){unscheduled.push({id:t.id,reason:'Prerequisite unscheduled or blocked'});missed.add(t.id);pending.delete(t.id);progressed=true;continue;}
    if(!t.dependsOn.every(d=>ends.has(d)))continue;
    const earliest=Math.max(availability.start,...t.dependsOn.map(d=>ends.get(d)));const min=t.duration;
    const start=min===null?null:fit(earliest,min*60000,t.due??Infinity);
    if(start===null){unscheduled.push({id:t.id,reason:min===null?'Duration needed':'No time before deadline/window end'});missed.add(t.id);}else{slots.push({id:t.id,start,end:start+min*60000,locked:false});ends.set(t.id,start+min*60000);}
    pending.delete(t.id);progressed=true;
  }if(!progressed){for(const t of pending.values())unscheduled.push({id:t.id,reason:'Prerequisite unavailable'});break;}}
  for(const t of tasks.filter(t=>t.locked&&t.status!=='completed'))invariant(t.dependsOn.every(id=>ends.has(id)&&ends.get(id)<=t.locked.start),'Locked commitment has unavailable prerequisite');
  return {slots:slots.sort((a,b)=>a.start-b.start),unscheduled};
}
export function manualExtract(raw,day=isoDay()){
  invariant(typeof raw==='string'&&raw.trim()&&raw.length<=12000,'Enter a thought (up to 12,000 characters)');
  const parts=raw.split(/\n|;|[.!?](?=\s|$)/u).map(x=>x.replace(/^\s*(?:[-*•]|\d+[.)])\s+/,'').trim()).filter(Boolean).slice(0,25);
  return parts.map(p=>{const duration=p.match(/\b(\d{1,3})\s*(?:min(?:ute)?s?)\b/i);const d=duration?Number(duration[1]):null;const deadline=/\btomorrow\b/i.test(p)?dayAfter(day):/\btoday\b/i.test(p)?day:null;const due=deadline?atIST(deadline,'23:59'):null;
    return makeTask(p.slice(0,240),{duration:d&&d<=720?d:null,due,source:p,sourceKind:'capture',category:'General'});});
}
export function modelTasks(payload,source){invariant(payload&&Array.isArray(payload.tasks)&&payload.tasks.length>0&&payload.tasks.length<=25,'Unexpected task schema');
  const ids=payload.tasks.map(()=>uid());const tasks=payload.tasks.map((p,i)=>{invariant(p&&typeof p.title==='string'&&typeof p.quote==='string'&&p.quote.trim()&&source.includes(p.quote),'Unverified source quote');invariant(Array.isArray(p.dependencies)&&p.dependencies.every(d=>Number.isInteger(d)&&d>=0&&d<ids.length&&d!==i),'Invalid model dependency');
    invariant(p.deadline===null||typeof p.deadline==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(p.deadline),'Invalid model deadline');return makeTask(p.title,{id:ids[i],duration:p.minutes,due:p.deadline===null?null:atIST(p.deadline,'23:59'),priority:p.priority,dependsOn:p.dependencies.map(d=>ids[d]),source:p.quote,sourceKind:'model',category:'General'});}); return validateTasks(tasks);}
export function newState(){return {schema:1,revision:0,tasks:[],history:[],receipts:[],slots:[],unscheduled:[],focus:null,docs:[],expenses:[],memory:[],recall:[],goals:[],limits:[],settings:{lang:'en-IN',day:isoDay(),start:'09:00',end:'18:00',consent:false},checkins:[]};}
export function propose(state,tasks,availability,reason='New plan'){const result=schedule(tasks,availability);return {id:uid(),base:state.revision,tasks:structuredClone(tasks),availability,reason,...result};}
export function approve(state,draft){if(state.receipts.includes(draft.id))return state;invariant(state.revision===draft.base,'Plan changed; review a fresh proposal');const result=schedule(draft.tasks,draft.availability);for(const old of state.tasks.filter(t=>t.status==='completed'||t.locked)){const next=draft.tasks.find(t=>t.id===old.id);invariant(next&&JSON.stringify(next)===JSON.stringify(old),'Completed and locked tasks must stay unchanged');}
  return {...state,revision:state.revision+1,tasks:structuredClone(draft.tasks),...result,history:[...state.history,{revision:state.revision,tasks:structuredClone(state.tasks),slots:structuredClone(state.slots),reason:draft.reason,at:Date.now()}].slice(-30),receipts:[...state.receipts,draft.id].slice(-100)};}
export function revise(state,{delay=0,availability,reason='Check-in'}={}){invariant(Number.isInteger(delay)&&delay>=0&&delay<=720,'Invalid delay');return propose(state,state.tasks,{start:availability.start+delay*60000,end:availability.end},reason);}
export function transition(state,id,status,now=Date.now()){const task=state.tasks.find(t=>t.id===id);invariant(task&&taskStatuses.includes(status),'Unknown task/status');invariant(task.status!=='completed','Completed task is immutable');if(['active','completed'].includes(status))invariant(readyTasks(state.tasks).some(t=>t.id===id),'Prerequisite blocked');const tasks=state.tasks.map(t=>t.id===id?{...t,status,completedAt:status==='completed'?now:null}:t);return {...state,revision:state.revision+1,tasks};}
export function startFocus(state,id,now=Date.now()){invariant(!state.focus?.started,'Pause current focus first');const next=transition(state,id,'active',now);return {...next,focus:{id,started:now}};}
export function pauseFocus(state,now=Date.now()){if(!state.focus?.started)return state;const f=state.focus;const tasks=state.tasks.map(t=>t.id===f.id?{...t,status:'paused',actualMs:t.actualMs+Math.max(0,now-f.started)}:t);return {...state,tasks,revision:state.revision+1,focus:null};}
export function complete(state,id,now=Date.now()){const s=state.focus?.id===id?pauseFocus(state,now):state;return transition(s,id,'completed',now);}
export function diffPlan(state,draft){const old=new Map(state.slots.map(s=>[s.id,s]));const next=new Map(draft.slots.map(s=>[s.id,s]));return [...new Set([...old.keys(),...next.keys()])].filter(id=>JSON.stringify(old.get(id))!==JSON.stringify(next.get(id))).map(id=>({id,before:old.get(id)||null,after:next.get(id)||null}));}
export function moneyPaise(value){invariant(typeof value==='string'&&/^\d{1,9}(?:\.\d{1,2})?$/.test(value.trim()),'Use a valid INR amount with up to 2 decimal places');const [a,b='']=value.trim().split('.');return Number(a)*100+Number(b.padEnd(2,'0'));}
export function expenseTotal(expenses){return expenses.reduce((sum,e)=>sum+e.paise,0);}
export function findEvidence(docs,query){const words=query.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu)||[];return docs.flatMap(d=>d.text.split(/\n+/).map((quote,i)=>({id:d.id,name:d.name,page:d.page??null,line:i+1,quote,score:words.filter(w=>quote.toLowerCase().includes(w)).length}))).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,5);}
export function validateState(s){invariant(s&&s.schema===1&&Number.isSafeInteger(s.revision)&&s.revision>=0,'Unsupported data version');validateTasks(s.tasks);for(const k of ['history','receipts','slots','unscheduled','docs','expenses','memory','recall','goals','checkins'])invariant(Array.isArray(s[k])&&s[k].length<=1000,'Invalid data collection');invariant(s.settings&&LANGS.includes(s.settings.lang)&&typeof s.settings.consent==='boolean','Invalid settings');windowOf(s.settings.day,s.settings.start,s.settings.end);
  const safeId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(x);const strings=(x,n)=>typeof x==='string'&&x.length<=n;const records=(rows,validate)=>new Set(rows.map(x=>x?.id)).size===rows.length&&rows.every(x=>x&&safeId(x.id)&&validate(x));
  invariant(records(s.expenses,e=>Number.isSafeInteger(e.paise)&&e.paise>=0&&strings(e.title,240)&&strings(e.category,80))&&Number.isSafeInteger(expenseTotal(s.expenses)),'Invalid ledger');
  invariant(records(s.docs,d=>strings(d.name,240)&&strings(d.text,50000)&&(d.page==null||Number.isInteger(d.page)&&d.page>0)),'Invalid documents');
  invariant(records(s.memory,m=>strings(m.text,500)&&(m.kind===undefined||m.kind==='duration'&&strings(m.category,80)&&Number.isInteger(m.minutes)&&m.minutes>=1&&m.minutes<=720)),'Invalid memory');invariant(records(s.recall,r=>s.docs.some(d=>d.id===r.sourceId)&&strings(r.objective,500)&&strings(r.question,1000)&&strings(r.answer,5000)&&/^\d{4}-\d{2}-\d{2}$/.test(r.due)&&(r.history===undefined||Array.isArray(r.history)&&r.history.length<=30&&r.history.every(h=>h&&Number.isInteger(h.score)&&h.score>=0&&h.score<=100))&&(r.attempts===undefined||Number.isSafeInteger(r.attempts)&&r.attempts>=0)&&(r.streak===undefined||Number.isSafeInteger(r.streak)&&r.streak>=0)),'Invalid recall');invariant(records(s.goals,g=>strings(g.outcome,12000)),'Invalid goals');
  invariant(s.limits===undefined||Array.isArray(s.limits)&&s.limits.length<=100&&new Set(s.limits.map(l=>l.category)).size===s.limits.length&&s.limits.every(l=>l&&strings(l.category,80)&&Number.isSafeInteger(l.paise)&&l.paise>0),'Invalid budget limits');
  const checkSlots=(slots,tasks)=>{invariant(Array.isArray(slots)&&slots.every(x=>x&&tasks.some(t=>t.id===x.id)&&Number.isFinite(x.start)&&Number.isFinite(x.end)&&x.end>x.start),'Invalid schedule');let ordered=[...slots].sort((a,b)=>a.start-b.start);invariant(new Set(slots.map(x=>x.id)).size===slots.length&&ordered.every((x,i)=>i===0||ordered[i-1].end<=x.start),'Overlapping or duplicate schedule');};checkSlots(s.slots,s.tasks);
  for(const h of s.history){invariant(h&&Number.isInteger(h.revision)&&strings(h.reason,12000),'Invalid history');validateTasks(h.tasks);checkSlots(h.slots,h.tasks);}invariant(s.receipts.every(safeId),'Invalid receipts');invariant(s.unscheduled.every(u=>u&&s.tasks.some(t=>t.id===u.id)&&strings(u.reason,300)),'Invalid unscheduled tasks');invariant(s.focus===null||s.focus&&s.tasks.some(t=>t.id===s.focus.id&&t.status==='active')&&Number.isFinite(s.focus.started),'Invalid focus');return s;}

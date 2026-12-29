// Independent, deterministic intelligence: no external calls or hidden model substitutions.
import {uid,dayAfter,isoDay,moneyPaise} from './domain.mjs';
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
const terms=value=>[...new Set(String(value).normalize('NFKC').toLocaleLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu)||[])].filter(x=>x.length>1&&!['the','and','what','when','how','are','for','from','with','is','of','in','a','to','में','क्या','है','और','లో','ఏమిటి'].includes(x));
export function retrieve(docs,question,limit=5){
  const words=terms(question);if(!words.length)return [];
  return docs.flatMap(d=>d.text.split(/\r?\n/).map((quote,i)=>({id:d.id,name:d.name,line:i+1,page:d.page??null,quote:quote.trim(),score:terms(quote).filter(w=>words.includes(w)).length})))
    .filter(x=>x.score>0&&x.quote.length<=2000).sort((a,b)=>b.score-a.score||a.line-b.line).slice(0,limit);
}
// Explicit single-document sample for a bounded semantic ranking.
export function selectedPassages(doc){require(doc&&typeof doc.text==='string','Choose a source');return doc.text.split(/\r?\n/).map((quote,i)=>({id:doc.id,name:doc.name,line:i+1,page:doc.page??null,quote:quote.trim()})).filter(x=>x.quote.length>=5&&x.quote.length<=1000).slice(0,8);}
export function groundedAnswer(docs,question){const sources=retrieve(docs,question);return {mode:'local-extractive',abstained:!sources.length,answer:sources.map(s=>s.quote).join('\n'),sources};}
// Conservative receipt-to-draft, not a payment or automatic ledger write.
// Only an explicit INR total line can suggest an amount; ambiguity abstains.
export function receiptDraft(doc){
 require(doc&&typeof doc.text==='string'&&typeof doc.name==='string','Choose a reviewed receipt source');
 const matches=[];for(const [i,raw] of doc.text.split(/\r?\n/).entries()){
  const line=raw.trim();if(line.length>240)continue;
  const normalized=line.replace(/[\u0966-\u096f\u0c66-\u0c6f]/gu,c=>String(c.codePointAt(0)-(c.codePointAt(0)>=0x0c66?0x0c66:0x0966)));const m=normalized.match(/^(?:grand total|total(?: amount| due| payable)?|amount (?:paid|due|payable)|कुल राशि|कुल भुगतान|మొత్తం|చెల్లించాల్సిన మొత్తం)\s*[:=-]?\s*(?:INR|Rs\.?|₹)\s*(\d{1,9}(?:\.\d{1,2})?|\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d{1,2}(?:,\d{2})*,\d{3}(?:\.\d{1,2})?)\s*$/iu);
  if(!m)continue;try{const paise=moneyPaise(m[1].replaceAll(',',''));if(paise>0)matches.push({paise,quote:line,line:i+1});}catch{}
 }
 if(!matches.length||new Set(matches.map(x=>x.paise)).size!==1)return {abstained:true,reason:'No unambiguous explicit INR receipt total.'};
 return {abstained:false,title:doc.name.slice(0,240),sourceId:doc.id,page:doc.page??null,...matches[0]};
}
export function sourceDigest(doc){require(doc&&typeof doc.text==='string','Choose a source');const lines=doc.text.split(/\r?\n/).map((quote,i)=>({quote:quote.trim(),line:i+1})).filter(x=>x.quote.length>=15&&x.quote.length<=350).slice(0,4);require(lines.length,'No suitable source passages. Add notes with readable lines.');return {sourceId:doc.id,name:doc.name,lines,script:lines.map(l=>l.quote).join(' ').slice(0,600)};}
export function createPractice(doc,objective,day=isoDay()) {require(typeof objective==='string'&&objective.trim()&&objective.length<=500,'Enter a learning objective');const digest=sourceDigest(doc);return digest.lines.map(l=>({id:uid(),sourceId:doc.id,objective:objective.trim(),question:`Recall the key point from ${doc.name}, line ${l.line}: ${l.quote.split(/\s+/).slice(0,3).join(' ')} …`,answer:l.quote,due:day,line:l.line,attempts:0,streak:0,history:[]}));}
// Repeat practice creation is idempotent for the same source, goal and exact
// passage. Existing review history is never replaced by a new card.
export function addPractice(cards,doc,objective,day=isoDay()){
 const proposed=createPractice(doc,objective,day),seen=new Set(cards.map(r=>JSON.stringify([r.sourceId,r.objective,r.line,r.answer])));
 const added=proposed.filter(r=>!seen.has(JSON.stringify([r.sourceId,r.objective,r.line,r.answer])));
 require(cards.length+added.length<=1000,'Recall card limit reached.');
 return {cards:added.length?[...cards,...added]:cards,added:added.length};
}
export function assessRecall(card,response,day=isoDay()){require(typeof response==='string'&&response.trim()&&response.length<=5000,'Write your response');const expected=terms(card.answer);const actual=new Set(terms(response));const matched=expected.filter(t=>actual.has(t));const score=expected.length?Math.round(100*matched.length/expected.length):0;const streak=score>=80?(card.streak||0)+1:0;const interval=score>=80?Math.min(30,2**Math.min(streak,5)):score>=50?2:1;
  return {...card,attempts:(card.attempts||0)+1,streak,due:dayAfter(day,interval),history:[...(card.history||[]),{day,score,matched:matched.length,total:expected.length}].slice(-30)};
}
export function applySemanticAssessment(card,assessment,day=isoDay()){require(assessment?.mode==='sarvam'&&!assessment.uncertain&&Number.isInteger(assessment.score)&&assessment.score>=0&&assessment.score<=100&&typeof assessment.referenceQuote==='string'&&assessment.referenceQuote.trim()&&card.answer.includes(assessment.referenceQuote),'Review a grounded, non-uncertain assessment first');const score=assessment.score,streak=score>=80?(card.streak||0)+1:0,interval=score>=80?Math.min(30,2**Math.min(streak,5)):score>=50?2:1;return {...card,attempts:(card.attempts||0)+1,streak,due:dayAfter(day,interval),history:[...(card.history||[]),{day,score,mode:'semantic'}].slice(-30)};}
export function memorySuggestions(memory,task){const matches=memory.filter(m=>m.kind==='duration'&&typeof m.category==='string'&&m.category===task.category&&Number.isInteger(m.minutes));return task.duration===null&&matches.length?{minutes:matches.at(-1).minutes,reason:matches.at(-1).text,id:matches.at(-1).id}:null;}
export function editMemory(memory,id,{text,minutes},now=Date.now()){
 const current=memory.find(m=>m.id===id);require(current,'Preference no longer exists');require(typeof text==='string'&&text.trim()&&text.trim().length<=500,'Enter a preference up to 500 characters.');const next={...current,text:text.trim(),at:now};if(current.kind==='duration'){require(Number.isInteger(minutes)&&minutes>=1&&minutes<=720,'Duration must be 1–720 minutes.');next.minutes=minutes;}return [...memory.filter(m=>m.id!==id),next];
}
export function budgetSummary(expenses,limits,month=isoDay().slice(0,7)){const categories=[...new Set([...limits.map(l=>l.category),...expenses.map(e=>e.category)])];return categories.map(category=>{const spent=expenses.filter(e=>e.category===category&&Number.isFinite(e.at)&&isoDay(e.at).startsWith(month)).reduce((s,e)=>s+e.paise,0);const limit=limits.find(l=>l.category===category)?.paise??null;return {category,spent,limit,remaining:limit===null?null:limit-spent};});}
export function setLimit(limits,category,amount){require(typeof category==='string'&&category.trim()&&category.length<=80,'Choose category');const paise=moneyPaise(amount);require(paise>0,'Limit must be positive');return [...limits.filter(x=>x.category!==category),{category,paise}];}
export function correctedExpense(expense,title,amount,category){require(expense&&typeof title==='string'&&title.trim()&&title.length<=240,'Enter valid description');require(typeof category==='string'&&category.trim()&&category.length<=80,'Choose category');const paise=moneyPaise(amount);require(paise>0,'Amount must be positive');return {...expense,title:title.trim(),paise,category,correctedAt:Date.now(),corrections:[...(expense.corrections||[]),{title:expense.title,paise:expense.paise,category:expense.category,at:Date.now()}].slice(-20)};}
const csv=v=>'"'+String(v).replace(/^[=+@\-\t\r]/,m=>"'"+m).replaceAll('"','""')+'"';
export function actualCsv(expenses){return 'Date,Payee,Notes,Amount\r\n'+expenses.map(e=>[isoDay(e.at),csv(e.title),csv(e.category),(-e.paise/100).toFixed(2)].join(',')).join('\r\n')+'\r\n';}
export function sharingPreview(tasks,slots,ids,{recipient='',includeTimes=true}={}){require(Array.isArray(ids)&&ids.length>0&&ids.length<=30&&new Set(ids).size===ids.length,'Select distinct tasks');require(typeof recipient==='string'&&recipient.length<=120&&typeof includeTimes==='boolean','Invalid share scope');return {format:'aariv-share-v1',...(recipient.trim()?{recipient:recipient.trim(),scope:'local export only'}:{}),tasks:ids.map(id=>{const t=tasks.find(x=>x.id===id);require(t,'Unknown task');const s=slots.find(x=>x.id===id);return includeTimes?{title:t.title,start:s?.start??null,end:s?.end??null}:{title:t.title};})};}

// An explicitly reviewed read-only Actual import never overwrites existing expenses.
// Stable provider-scoped IDs detect duplicate imports; same-date/same-amount manual
// records are flagged for reconciliation rather than silently double-counted.
export function actualImportReview(expenses,detail){
 require(detail?.mode==='actual-budget'&&Array.isArray(detail.transactions)&&detail.transactions.length<=2000,'Read transaction details first.');
 const seen=new Set();return detail.transactions.map(x=>{
  require(x&&/^actual-[a-f0-9]{64}$/.test(x.id)&&!seen.has(x.id)&&typeof x.title==='string'&&x.title.trim()&&x.title.length<=120&&typeof x.category==='string'&&x.category.trim()&&x.category.length<=80&&Number.isSafeInteger(x.paise)&&x.paise>0&&typeof x.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date),'Invalid transaction detail.');seen.add(x.id);const at=Date.parse(x.date+'T12:00:00+05:30');require(Number.isFinite(at)&&isoDay(at)===x.date,'Invalid transaction date.');
  const existing=expenses.find(e=>e.id===x.id);const status=existing?(existing.title===x.title&&existing.paise===x.paise&&existing.category===x.category&&isoDay(existing.at)===x.date?'duplicate':'conflict'):expenses.some(e=>Number.isFinite(e.at)&&isoDay(e.at)===x.date&&e.paise===x.paise)?'possible duplicate':'new';return {id:x.id,title:x.title,category:x.category,paise:x.paise,at,status};
 });
}
export function applyActualImport(expenses,detail,selected){
 require(Array.isArray(selected)&&selected.length>0&&new Set(selected).size===selected.length,'Choose new expenses.');const rows=actualImportReview(expenses,detail),chosen=selected.map(id=>rows.find(x=>x.id===id));require(chosen.every(x=>x?.status==='new')&&expenses.length+chosen.length<=1000,'Import changed or contains a possible duplicate. Review again.');return [...expenses,...chosen.map(({status,...record})=>record)];
}

// Trailing seven calendar days in IST, exact INR paise; no individual descriptions
// or account identifiers leave this function. Entries without a valid date are excluded.
export function weeklyExpenses(expenses,day=isoDay()){
  const from=dayAfter(day,-6),dated=e=>Number.isFinite(e.at)&&Math.abs(e.at)<=8.64e15,rows=expenses.filter(e=>dated(e)&&isoDay(e.at)>=from&&isoDay(e.at)<=day);
  const total=rows.reduce((sum,e)=>sum+e.paise,0);
  require(Number.isSafeInteger(total)&&total>=0,'Invalid ledger');
  return {from,to:day,count:rows.length,paise:total,undated:expenses.filter(e=>!dated(e)).length};
}
export function weeklyExpenseText(summary,lang='en-IN'){
  const amount=new Intl.NumberFormat(lang,{style:'currency',currency:'INR'}).format(summary.paise/100),num=n=>new Intl.NumberFormat(lang).format(n);
  const dates=value=>new Intl.DateTimeFormat(lang,{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'}).format(new Date(value+'T12:00:00+05:30'));
  const from=dates(summary.from),to=dates(summary.to);
  if(lang==='hi-IN')return from+' से '+to+' तक '+num(summary.count)+' पुष्ट खर्च, कुल '+amount+'। बिना तारीख वाली प्रविष्टियाँ शामिल नहीं हैं: '+num(summary.undated)+'।';
  if(lang==='te-IN')return from+' నుంచి '+to+' వరకు '+num(summary.count)+' నిర్ధారిత ఖర్చులు, మొత్తం '+amount+'. తేదీ లేని నమోదులు చేర్చలేదు: '+num(summary.undated)+'.';
  return from+' to '+to+': '+num(summary.count)+' confirmed expenses totaling '+amount+'. Undated entries excluded: '+num(summary.undated)+'.';
}

export function knowledgeSharePreview(doc,{summary,attribution,recipient,language,authorized}){
 require(doc&&typeof doc.name==='string'&&typeof doc.text==='string','Choose a source');
 require(authorized===true,'Confirm you have permission to share this summary.');
 require(typeof summary==='string'&&summary.trim()&&summary.trim().length<=1200,'Enter a reviewed summary up to 1,200 characters.');
 require(typeof attribution==='string'&&attribution.trim()&&attribution.trim().length<=240,'Enter the source attribution.');
 require(typeof recipient==='string'&&recipient.trim()&&recipient.trim().length<=120,'Enter a destination label.');
 require(['en-IN','hi-IN','te-IN'].includes(language),'Choose a supported language.');
 // The user reviews/redacts every exported field. No document IDs, source
 // body, account ID, recipient address lookup, or remote action.
 return {format:'aariv-knowledge-share-v1',scope:'local export only',recipient:recipient.trim(),language,attribution:attribution.trim(),summary:summary.trim()};
}

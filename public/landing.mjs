import {SAMPLE_COPY,DEFAULT_DURATIONS,validDurations,sampleProposal,approveSample,completeSample,approveSampleReplan,legacyWorkspacePath} from './landing-demo.mjs';
import {timeLabel} from './src/domain.mjs';
// Only exact former workspace hashes migrate; product section anchors remain public.
const legacy=legacyWorkspacePath(location.hash);
if(legacy)location.replace(legacy);
else initLanding();

function initLanding(){
 window.addEventListener('hashchange',()=>{const path=legacyWorkspacePath(location.hash);if(path)location.replace(path);});
 document.documentElement.classList.add('js-enabled');
 const $=id=>document.getElementById(id);
 const toggle=$('nav-toggle'),nav=$('site-nav');
 const groups=[...nav.querySelectorAll('details.nav-group')];
 const closeGroups=()=>groups.forEach(g=>g.open=false);
 const setMenu=open=>{nav.dataset.open=String(open);toggle.setAttribute('aria-expanded',String(open));if(!open)closeGroups();};
 groups.forEach(group=>group.addEventListener('toggle',()=>{if(group.open)groups.forEach(other=>{if(other!==group)other.open=false;});}));
 toggle.addEventListener('click',()=>setMenu(toggle.getAttribute('aria-expanded')!=='true'));
 nav.addEventListener('click',e=>{const link=e.target.closest('a');if(!link)return;setMenu(false);const href=link.getAttribute('href');if(href?.startsWith('#')){const target=document.getElementById(href.slice(1));if(target){target.setAttribute('tabindex','-1');requestAnimationFrame(()=>target.focus({preventScroll:true}));}}});
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('.site-header'))setMenu(false);});
 document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const group=groups.find(g=>g.open);if(group){group.open=false;group.querySelector('summary').focus();return;}if(toggle.getAttribute('aria-expanded')==='true'){setMenu(false);toggle.focus();}});
 const desktop=matchMedia('(min-width:851px)');desktop.addEventListener?.('change',()=>setMenu(false));
 // Progressive, one-time transition only on elements in the viewport.
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('reveal');observer.unobserve(entry.target);}}, {threshold:.12});
  document.querySelectorAll('.section-intro,.feature-card,.scenario,.trust-grid article').forEach(el=>observer.observe(el));
 }
 const stages=[
  ['Say it naturally.','Start with a thought in the language you prefer. The real workspace accepts voice or text; this public preview uses prepared examples.','Transcribe sample →'],
  ['Read the transcript.','Saaras can transcribe an authorized recording. Here you are seeing a prepared transcript, not a live recognition result.','Understand sample →'],
  ['Turn words into tasks.','Aariv can extract durations and prerequisites through structured Sarvam 105B output. These are fictional pre-authored tasks, not a model response.','Review the tasks →'],
  ['Make the proposal yours.','Change any sample duration. Nothing enters your workspace; the approved example will use the actual deterministic scheduling engine.','Review sample plan →'],
  ['Your afternoon has a plan.','See what fits from 2:00–3:20 PM, with dependencies respected. Approve this fictional timeline before moving to focus.','Approve sample plan →'],
  ['One clear next action.','Complete the first scheduled task in this sample. To demonstrate change, assume it took 25 minutes longer than planned.','Complete sample task →'],
  ['Adapt to the time left.','Aariv’s completion replan uses the remaining window and preserves completed work. Review the new candidate before accepting it.','Approve sample replan ✓']
 ];
 let step=0,furthest=0,lang='en-IN',durations=[...DEFAULT_DURATIONS],sample=null,accepted=null,result=null,replanned=null;
 const preview=$('demo-preview'),next=$('demo-next'),back=$('demo-back');
 const stepButtons=[...document.querySelectorAll('[data-step]')],languageButtons=[...document.querySelectorAll('[data-language]')];
 const el=(name,cls,text)=>{const node=document.createElement(name);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
 const add=(parent,name,cls,text)=>{const node=el(name,cls,text);parent.append(node);return node;};
 function heading(label,icon='✳'){const h=add(preview,'div','demo-preview-label');const mark=add(h,'span','demo-icon',icon);mark.setAttribute('aria-hidden','true');add(h,'span','',label);}
 function quote(){const p=add(preview,'p','sample-quote','“'+SAMPLE_COPY[lang].quote+'”');p.lang=lang;}
 function note(text){add(preview,'p','mode-note',text);}
 function taskNames(tasks){return new Map(tasks.map(t=>[t.id,t.title]));}
 function taskList(tasks){tasks.forEach((t,i)=>{const row=add(preview,'div','demo-task');add(row,'strong','',t.title).lang=lang;add(row,'span','duration',t.duration+' min');add(row,'small','',i===1?SAMPLE_COPY[lang].depends:SAMPLE_COPY[lang].any).lang=lang;});}
 function timeline(draft,tasks){
  const names=taskNames(tasks);
  for(const slot of draft.slots){const row=add(preview,'div','demo-timeline-row');add(row,'strong','',names.get(slot.id)).lang=lang;add(row,'span','',timeLabel(slot.start)+' – '+timeLabel(slot.end));add(row,'small','',(slot.end-slot.start)/60000+' min');}
  for(const item of draft.unscheduled){add(preview,'p','unscheduled',names.get(item.id)+': '+item.reason);}
  if(!draft.slots.length&&!draft.unscheduled.length)note('No remaining tasks in this window.');
 }
 function reset(){step=0;furthest=0;durations=[...DEFAULT_DURATIONS];sample=accepted=result=replanned=null;render();}
 function render(){
  $('stage-title').textContent=stages[step][0];$('stage-description').textContent=stages[step][1];
  $('demo-count').textContent=(step+1)+' of 7';back.disabled=step===0;
  next.textContent=step===6&&(replanned||!result?.candidate)?'Start again ↻':stages[step][2];
  stepButtons.forEach((b,i)=>{b.disabled=i>furthest;b.classList.toggle('completed',i<step);if(i===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
  languageButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===lang)));
  preview.replaceChildren();
  if(step===0||step===1){heading(step===0?'VOICE NOTE · SAMPLE':'TRANSCRIPT · SAMPLE',step===0?'∿':'≡');if(step===0){const wave=add(preview,'div','sample-wave');wave.setAttribute('aria-hidden','true');for(let i=0;i<15;i++)add(wave,'i');}quote();note(step===0?'Prepared language example. No recording.':'Prepared text only; no speech-to-text request was made.');}
  if(step===2){heading('STRUCTURED TASKS · SAMPLE');taskList(sampleProposal(lang,DEFAULT_DURATIONS).draft.tasks);note('Prepared task extraction, not live AI output.');}
  if(step===3){heading('REVIEW PROPOSAL · SAMPLE','✓');const error=add(preview,'p','demo-error','');error.id='sample-validation';error.setAttribute('role','alert');
   SAMPLE_COPY[lang].titles.forEach((title,i)=>{const row=add(preview,'div','demo-review-row');const titleEl=add(row,'strong','',title);titleEl.lang=lang;const label=add(row,'label','','Minutes ');label.setAttribute('for','sample-duration-'+i);const input=add(label,'input');input.id='sample-duration-'+i;input.type='number';input.min='5';input.max='45';input.step='1';input.required=true;input.value=durations[i];input.setAttribute('aria-label',title+' duration in minutes');input.addEventListener('input',()=>{durations[i]=input.value===''?'':Number(input.value);furthest=3;sample=accepted=result=replanned=null;stepButtons.forEach((b,n)=>b.disabled=n>3);error.textContent=validDurations(durations)?'':'Enter whole minutes from 5 to 45.';});add(row,'small','',i===1?SAMPLE_COPY[lang].depends:SAMPLE_COPY[lang].any).lang=lang;});note('Review sample data before scheduling.');}
  if(step===4){heading('CANDIDATE TIMELINE · SAMPLE','▤');timeline(sample.draft,sample.draft.tasks);note('Computed with Aariv’s actual local scheduling engine. This is not yet approved.');}
  if(step===5){heading('NEXT ACTION · SAMPLE','→');const slot=accepted.slots[0],task=accepted.tasks.find(t=>t.id===slot?.id);if(task){const focus=add(preview,'div','demo-focus');add(focus,'strong','',task.title).lang=lang;add(focus,'p','',task.duration+' minutes · '+timeLabel(slot.start));}else note('No task fits this sample window. Go back to review durations.');note('Simulate completion (25 minutes later than the scheduled end). No timer or actual task is changed.');}
  if(step===6){heading(replanned?'APPROVED UPDATED SAMPLE':'REVISED PLAN · SAMPLE','↻');const name=result.state.tasks.find(t=>t.id===result.completedId)?.title;add(preview,'p','done-line','✓ '+name+' — completed at '+timeLabel(result.completedAt));if(result.candidate){timeline(result.candidate,result.state.tasks);note(replanned?'Updated sample approved for this page only. No data saved.':'Unscheduled work is explicitly identified. Review and accept the revised sample.');}else{note(result.reason);note('Choose new availability in the actual app to continue.');} }
 }
 function forward(){
  if(step===3){
   if(!validDurations(durations)){const bad=[...preview.querySelectorAll('input')].find(i=>!i.checkValidity());if(bad){bad.reportValidity();bad.focus();}else $('sample-validation').textContent='Enter whole minutes from 5 to 45.';return;}
   sample=sampleProposal(lang,durations);accepted=result=replanned=null;furthest=4;
  }
  if(step===4){accepted=approveSample(sample);result=replanned=null;furthest=5;}
  if(step===5){if(!accepted.slots.length){step=3;furthest=3;render();return;}result=completeSample(accepted);replanned=null;furthest=6;}
  if(step===6){if(!result.candidate||replanned){reset();return;}replanned=approveSampleReplan(result);render();return;}
  step++;furthest=Math.max(step,furthest);render();
 }
 stepButtons.forEach(b=>b.addEventListener('click',()=>{const target=Number(b.dataset.step);if(target>furthest)return;step=target;if(step===4&&!sample)sample=sampleProposal(lang,durations);render();}));
 languageButtons.forEach(b=>b.addEventListener('click',()=>{const chosen=b.dataset.language;if(chosen===lang)return;lang=chosen;if(step>=3){step=3;furthest=3;sample=accepted=result=replanned=null;}else{furthest=step;sample=accepted=result=replanned=null;}render();}));
 back.addEventListener('click',()=>{if(step>0){step--;render();}});next.addEventListener('click',forward);
 render();
}

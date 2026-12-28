// Public, explicitly fictional walkthrough. Only canonical pure domain functions;
// no API clients, storage, microphone, accounts, provider calls or workspace state.
import {makeTask,newState,windowOf,propose,approve,transition,completionCandidate} from '../src/domain.mjs';
export const DEFAULT_DURATIONS=Object.freeze([20,30,10]);
export const SAMPLE_DAY='2026-12-28';
export const SAMPLE_COPY=Object.freeze({
 'en-IN':{quote:'Review my notes for 20 minutes, then write a summary for 30 minutes. I also need to call home for 10 minutes.',titles:['Review notes','Write summary','Call home'],depends:'After reviewing notes',any:'No prerequisites'},
 'hi-IN':{quote:'20 मिनट नोट्स दोहराने हैं, फिर 30 मिनट में सारांश लिखना है। घर पर 10 मिनट फ़ोन भी करना है।',titles:['नोट्स दोहराएँ','सारांश लिखें','घर पर फ़ोन करें'],depends:'नोट्स दोहराने के बाद',any:'कोई पूर्व आवश्यकता नहीं'},
 'te-IN':{quote:'20 నిమిషాలు నోట్స్ చదివి, తర్వాత 30 నిమిషాలు సారాంశం రాయాలి. ఇంటికి 10 నిమిషాలు ఫోన్ కూడా చేయాలి.',titles:['నోట్స్ చదవండి','సారాంశం రాయండి','ఇంటికి ఫోన్ చేయండి'],depends:'నోట్స్ చదివిన తర్వాత',any:'ముందస్తు పని లేదు'}
});
export function validDurations(durations){return Array.isArray(durations)&&durations.length===3&&durations.every(x=>Number.isInteger(x)&&x>=5&&x<=45);}
export function sampleProposal(language='en-IN',durations=DEFAULT_DURATIONS){
 if(!Object.hasOwn(SAMPLE_COPY,language)||!validDurations(durations))throw Error('Choose a sample language and whole durations from 5 to 45 minutes.');
 const state=newState();state.settings={...state.settings,lang:language,day:SAMPLE_DAY,start:'14:00',end:'15:20'};
 const copy=SAMPLE_COPY[language],ids=['sample-notes','sample-summary','sample-call'];
 const tasks=copy.titles.map((title,i)=>makeTask(title,{id:ids[i],duration:durations[i],priority:i===0?3:i===1?2:1,dependsOn:i===1?[ids[0]]:[],source:copy.quote,sourceKind:'user'}));
 const draft=propose(state,tasks,windowOf(SAMPLE_DAY,'14:00','15:20'),'Fictional reviewed proposal');
 return {state,draft};
}
export function approveSample(sample){return approve(sample.state,sample.draft);}
export function completeSample(approved){
 const first=approved.slots[0];if(!first)throw Error('There is no scheduled sample task to complete.');
 const completedAt=first.end+25*60000;
 const state=transition(approved,first.id,'completed',completedAt);
 const {candidate,reason}=completionCandidate(state,completedAt);
 return {state,candidate,reason,completedId:first.id,completedAt};
}
export function approveSampleReplan(result){
 if(!result.candidate)throw Error('There is no remaining sample plan to approve.');
 return approve(result.state,result.candidate);
}
export function legacyWorkspacePath(hash){
 const allowed=new Set(['today','capture','goals','inbox','focus','knowledge','learning','family','budget','settings']);
 return typeof hash==='string'&&hash.startsWith('#')&&allowed.has(hash.slice(1))?'/app'+hash:null;
}

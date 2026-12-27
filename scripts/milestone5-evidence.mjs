import {atStatus as priorAT,impStatus as priorIMP,frChanges as priorFR,svChanges,extChanges as priorEXT} from './milestone4-evidence.mjs';
const P='Partially implemented', B='Blocked with a specific prerequisite';
const item=(status,evidence,blocker)=>({status,evidence,blocker});
export const atStatus={...priorAT,
 1:item(P,'Mobile-first five-tab shell, voice-first Today, separate Inbox and You workspaces, onboarding, installable public manifest/icons, Vercel static artifact','Actual mobile/browser install and protected preview acceptance'),
 2:item(P,'Direct user-tap Speak launch and existing bounded media capture; no auto inference','Actual microphone permission and real Saaras'),
 3:item(P,'Type instead directly focuses editable transcript, exact native UI controls, WAV validation','Real denied-mic path and accessibility acceptance'),
 8:item(P,'Deadline/priority/quick-wins comparison preserves constraints; reviewed selection and exact schedule recomputation tests','Browser-visible plan comparison and human evaluation'),
 9:item(P,'Explicit editable strategy and candidate schedule; exact revision/receipt and recomputation reject stale/tampered plan','Actual touch/keyboard review browser'),
 15:item(P,'Five tab labels, new voice/receipt/strategy/install controls Hindi/Telugu/English; automated static label tests','All dynamic strings and human language fidelity still pending'),
 16:item(B,'Responsive phone-first CSS bottom bar, safe-area padding and 10-view browser harness; Chrome Crashpad failed, in-app browser loopback timeout','Normal Windows/Android/iOS browser, mobile/touch/keyboard/visual test'),
 42:item(P,'Single ignored env, redacted env check, scoped Actual worker launch, static-only service worker test and existing cloud auth/CSRF/SQL gates','Real database and production security verification'),
 43:item(P,'Updated Vercel static/function artifact, public icon and service worker path verification','Remote Vercel project/DB/account and actual deployment/rollback'),
 55:item(P,'All four owner repository metadata and pinned source re-read through GitHub connector; ownership/admin access confirmed; owner grants direct reuse','Organizer clearance for prior competition code; no direct import yet')
};
export const impStatus={...priorIMP,
 1:item(P,'Pinned sources re-read and repository ownership/permissions verified; source overlap identified','Organizer clearance and exact license/build verification before direct import'),
 4:priorIMP[4],
 8:item(P,'Three deterministic reviewed scheduling alternatives, dependency-aware planner retained','Browser-visible strategy comparison and human acceptance'),
 21:item(P,'Phone-first UI, PWA static asset privacy gate, localized labels, env-check and expanded regression; actual browser attempt','Real mobile/desktop/RTC/login/provider security assessment'),
};
export const frChanges={...priorFR,1:'Phone-first Today, five tabs, dedicated inbox and You directory, PWA static icons and manifest; browser and actual install pending',4:'Three deterministic deadline/priority/quick-win schedule alternatives, exact review/recomputation; local tests, browser pending',11:'Consolidated ignored environment and versioned local/cloud storage contract, no actual cloud DB',12:'Mobile-first static and single protected Vercel function artifact locally verified, no actual deployment URL verified',24:'No new paid calls; redacted env check, DNS still fails; historical reservation unreconciled'};
export {svChanges};
export const extChanges={...priorEXT,'EXT-01':'All four owner repos accessible, direct ownership/reuse authorization provided and admin/push permissions verified; organizer clearance not established, no competition source imported'};

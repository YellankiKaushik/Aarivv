import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
const d=JSON.parse(readFileSync('docs/traceability.json','utf8'));
const v3=readFileSync('AARIV_CODEX_MASTER_BUILD_PROMPT_V3_FINAL.md','utf8'),mobile=readFileSync('AARIV_CODEX_MOBILE_FIRST_INTEGRATION_AND_RELEASE_PLAN.md','utf8');
const hash=s=>createHash('sha256').update(s).digest('hex');
const frPaths=[
 'public/index.html, public/styles.css, public/app.mjs, public/i18n.mjs, tests/mobile.test.mjs',
 'public/app.mjs, api/sarvam.mjs, tests/api.test.mjs, scripts/browser-check.mjs',
 'src/domain.mjs, api/sarvam.mjs, src/orchestration.mjs, tests/source-ports.test.mjs',
 'src/domain.mjs, public/app.mjs, tests/domain.test.mjs, tests/development.test.mjs',
 'src/domain.mjs, src/orchestration.mjs, public/app.mjs, tests/source-ports.test.mjs',
 'src/domain.mjs, public/app.mjs, tests/domain.test.mjs',
 'src/domain.mjs, src/orchestration.mjs, public/app.mjs, tests/development.test.mjs',
 'src/domain.mjs, public/app.mjs, tests/source-ports.test.mjs',
 'api/sarvam.mjs, public/app.mjs, public/workflows.mjs, tests/api.test.mjs',
 'src/orchestration.mjs, src/intelligence.mjs, public/app.mjs, tests/orchestration.test.mjs',
 'src/domain.mjs, public/cloud-client.mjs, cloud/store.mjs, tests/cloud.test.mjs',
 'server.mjs, cloud/handler.mjs, scripts/build-vercel.mjs, scripts/check-vercel-output.mjs',
 'api/sarvam.mjs, src/orchestration.mjs, public/app.mjs, tests/development.test.mjs',
 'src/pdf-admission.mjs, src/image-admission.mjs, api/sarvam.mjs, public/app.mjs, tests/pdf.test.mjs, tests/closure.test.mjs',
 'src/intelligence.mjs, api/sarvam.mjs, api/connectors.mjs, public/workflows.mjs, tests/development.test.mjs',
 'src/intelligence.mjs, src/orchestration.mjs, api/sarvam.mjs, public/workflows.mjs, tests/intelligence.test.mjs',
 'src/orchestration.mjs, src/intelligence.mjs, public/app.mjs, public/workflows.mjs, tests/development.test.mjs',
 'src/intelligence.mjs, api/actual-budget.mjs, services, public/workflows.mjs, tests/actual-service.test.mjs',
 'src/intelligence.mjs, src/orchestration.mjs, public/app.mjs, cloud/store.mjs, tests/intelligence.test.mjs',
 'api/connectors.mjs, cloud/connectors.mjs, src/orchestration.mjs, public/workflows.mjs, tests/development.test.mjs',
 'api/sarvam.mjs, public/app.mjs, tests/api.test.mjs',
 'api/sarvam.mjs, public/app.mjs, tests/api.test.mjs',
 'src/podcast-audio.mjs, src/intelligence.mjs, public/workflows.mjs, tests/podcast-audio.test.mjs',
 'api/sarvam.mjs, cloud/provider.mjs, scripts/verify-flagship.mjs, scripts/verify-cloud.mjs, tests/development.test.mjs',
 'integrations/pipecat_voice.py, integrations/pipecat_webrtc.py, integrations/livekit_voice.py, integrations/livekit_gateway.py, cloud/livekit.mjs, public/livekit-client.mjs, public/conversation.mjs, tests/livekit-conversation.test.mjs',
 'integrations/browser_review.py, integrations/browser_proxy.py, services/browser.compose.yml, scripts/Run-IsolatedBrowser.ps1, integrations/test_bridge.py',
 'api/connectors.mjs, api/sarvam.mjs, src/orchestration.mjs, public/workflows.mjs, integrations/managed_voice.py, integrations/test_managed_voice.py, tests/creative.test.mjs, tests/development.test.mjs',
 'src/orchestration.mjs, src/intelligence.mjs, public/workflows.mjs, tests/orchestration.test.mjs',
 'api/sarvam.mjs, public/workflows.mjs, tests/intelligence.test.mjs, tests/development.test.mjs',
 '(no code: private beta entitlement absent)'
];
const frGaps=[
 'Real desktop + small mobile visual, keyboard, screen reader and install acceptance; literal control and shared validation audits and composed application notices completed; genuine human/device fidelity pending.',
 'Real microphone on device, live multilingual transcription, cancel/permission test.',
 'Real 105B/Saaras input and named-language quality; no missing core deterministic API route.',
 'Actual device strategy review, including fixed/unscheduled cases.',
 'Actual UI goal edit and live goal decomposition.',
 'Real browser review/approval and hosted CAS confirmation.',
 'Real focus timer reload and in-app reminder UI; OS/background notification delivery not implemented.',
 'Real elapsed focus/replan browser and device acceptance.',
 'Real audible output + human language fidelity.',
 'Actual provider evidence accuracy and document source deletion across cloud sessions.',
 'Approved Supabase project configuration; actual migration, backup/restore and tenant isolation.',
 'Protected hosted project, real auth, database, domain and deploy/rollback.',
 'Real text identification, transliteration and translation; exact names/numerals and human comparison.',
 'Complex PDFs/office/archive inputs need safe admission; JPEG/TIFF/PNG/static PDF and normalized layout fixtures implemented; real OCR job/pages.',
 'Semantic ranking is one selected source, no local vector index/cache; RAGFlow document lifecycle implemented; real dataset and external PDF page citation mapping required.',
 'Actual teaching and meaning assessment; Tutor Starter source name/path not established.',
 'FamilyBridge exact upstream URL unavailable; recipient-scoped hosted selected-task share and revoke implemented; real database/two identities, no external contact send.',
 'Actual SDK runtime, account and INR confirmation; detailed reviewed import implemented for simple expenses; splits/transfers/income retained outside expense import.',
 'Actual cloud retention/isolation and human memory relevance; local edits/delete verified.',
 'Notion title update and Google OAuth refresh/revoke implemented; no background sync/deletion; genuine scoped read/create/update verification and race review.',
 'Genuine Prism labeled benchmark and uncertain classifications.',
 'Genuine Dictate audio and edit acceptance.',
 'Actual cookbook dialogue/preset/WAV component ports integrated; original background jobs/storage excluded to prevent automatic paid calls; live script/voice and listening review.',
 'No actual successful usage metadata yet; verify account balance separately, reconcile historical reservation, actual device timing.',
 'Install SDKs, actual WebRTC/private RTC session and interruption; local realtime partial/final bridge implemented, hosted streaming and both embedded browser transports implemented; autonomous duplex, SDK installation and real media verification remain outside the verified path.',
 'Docker Linux engine and supported isolated gateway mode; run approved-page capture and verify actual egress isolation and Chromium sandbox. No autonomous browser actions by policy.',
 'Managed Voice Agents bounded operator-only SDK session implemented but not installed/verified; no hosted real-time UI proxy; dedicated tool-free pinned version and separate entitlement needed; dubbing and Cowork live prerequisites.',
 'Hosted recipient sharing/revocation and inbox import implemented in prepared DB adapter; actual two-account test and community-share scope pending.',
 'Static PDF translation round-trip with page-count and strict admission added; actual layout fidelity and support for complex PDFs/other file formats remain; live batch/embedding comparison.',
 'Specific private beta account authorization and permitted documented interface; no code/endpoint invented.'
];
const nfrGaps=[
 'P0 actual live/device/hosted security gate open','100/100 generated accepted graphs, 3000 input tasks; named hard constraint corpus also tested','Named adversarial local/fixture tests only; actual database/remote writes and OS egress','Local artifact pattern checks; independent tracked-tree and production log scan required','Dynamic text, human review and live language matrix','Typed workflow fixture and local HTTP; real offline/reload browser and provider denied user journey','Generated 100-case corpus and stale/replay tests; real device persistence','20 samples 50 tasks; documented measured result only','Actual authorized capture-to-draft latency','Bounded retries/timeout/kill switch/quotas; real provider and concurrency','Mobile, accessibility, screen reader, audio listening, PWA device install','Real browser restore + chosen DB deletion/backup/retention','Actual two-user identity/DB RLS and external service scopes','Human/live exact source review across input paths','Exact paise local tests; actual SDK account aggregate reconciliation','Provider usage actual, quota SQL live, no hidden paid CI','Real known deployment/rollback, commit and dependencies/provenance','Real cloud restore drill and measured RPO/RTO, no hosted monitoring','Actual authorized remote actions and audit receipts, Cowork unavailable','Formal event/license review transitive optional runtimes and final submission','All 49 sections/218 subheadings detailed validation and release review remain','Live measured timing, units, user comparison; no invented savings'];
const row=(xs)=>'| '+xs.map(x=>String(x??'').replace(/\|/g,'\\|').replace(/\r?\n/g,' ')).join(' | ')+' |\n';
const getSpecRows=(prefix)=>v3.split(/\r?\n/).filter(x=>new RegExp('^\\| '+prefix+'-\\d+').test(x)).map(x=>x.split('|').slice(1,-1).map(y=>y.trim()));
const frSpec=getSpecRows('FR'),nfrSpec=getSpecRows('NFR');
let out='# Development gap audit — source-linked V3 register\n\nThis is an as-built audit, not a new master prompt, and does not supersede V3. Both full governing files were read in the execution phase. SHA-256 of current originals: V3 '+hash(v3)+'; mobile '+hash(mobile)+'. No secret values, real paid results or deployment claims. Fixture contract = local implementation evidence, not successful provider call. Local verified results are in [development evidence](evidence/final-activation-verification.md).\n\n## Functional requirements (30)\n\n| ID | V3 requirement | Actual source/test paths | Current implementation | Exact remaining gap |\n|---|---|---|---|---|\n';
for(const [i,x] of d.fr.entries()){const paths=frPaths[i];for(const p of paths.split(', '))if(!p.startsWith('(')&&!existsSync(p))throw Error('Missing audit path '+p);out+=row([x.requirementId,frSpec.find(r=>r[0]===x.requirementId)?.[2],paths,x.blocker,frGaps[i]]);}
out+='\n## Nonfunctional requirements (22)\n\n| ID | V3 target | Tests | Evidence / concrete outstanding gate |\n|---|---|---|---|\n';
for(const [i,x] of d.nfr.entries())out+=row([x.id,nfrSpec.find(r=>r[0]===x.id)?.[1],x.tests,nfrGaps[i]]);
for(const [title,arr] of [['Acceptance criteria (56)',d.at],['Implementation packages (24)',d.imp],['Sarvam products and beta (12)',d.sv],['External integration groups (9)',d.ext]]){
 out+='\n## '+title+'\n\n| ID | Criterion / gate | Status | Evidence / implementation | Prerequisite or missing scope |\n|---|---|---|---|---|\n';
 for(const x of arr)out+=row([x.id,x.scenario||x.gate||x.tests||x.acceptance||'See mapped requirement in original Section 27',x.status,x.evidence||'See functional source rows and integration register',x.blocker||(['SV','EXT'].includes(x.id.split('-')[0])?'Live acceptance or specific scope in current status':'None for the locally verified gate')]);
}
out+='\n## Conditional capabilities\n\nImplemented: text language identification, transliteration, EmbeddingGemma 2 ranking in one request, bounded batch speech, bounded text/static PDF document translation, TTS presets/pace, separate rights-gated dubbing. No voice cloning, no beta endpoint or private restricted model, no unsupported Cowork runtime. Remaining file layout support, actual provider access, human language checks and cost-model comparison are explicit gaps. See [credential matrix](CREDENTIALS.md) and [handoff](DEVELOPMENT_HANDOFF.md).\n';
writeFileSync('docs/DEVELOPMENT_GAP_AUDIT.md',out);
console.log('Audit generated: '+[d.fr.length,d.nfr.length,d.at.length,d.imp.length,d.sv.length,d.ext.length].join('/'));

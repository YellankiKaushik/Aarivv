import {readdirSync,readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
const dirs=['src','api','cloud','public','services','tests','scripts'];let count=0;
for(const dir of dirs)for(const f of readdirSync(dir)){if(!f.endsWith('.mjs'))continue;const path=join(dir,f);const result=spawnSync(process.execPath,['--check',path],{stdio:'inherit'});if(result.status!==0)process.exit(1);count++;}
const r=spawnSync(process.execPath,['--check','server.mjs'],{stdio:'inherit'});if(r.status!==0)process.exit(1);
for(const f of ['public/index.html','public/landing.html','public/landing.css','public/landing.mjs','public/landing-demo.mjs','public/sw.mjs','public/app.mjs','public/review-inputs.mjs','public/capture-audio.mjs','public/rtc-client.mjs','public/livekit-client.mjs','public/conversation.mjs','public/document-preview.mjs','public/login.mjs','public/styles.css','public/workflows.mjs','public/i18n.mjs','src/domain.mjs','src/intelligence.mjs','src/orchestration.mjs','src/podcast-audio.mjs']){const s=readFileSync(f,'utf8');if(/sk-[A-Za-z0-9]{30,}|api-subscription-key\s*:\s*["'][A-Za-z0-9_-]{30,}|(?:SARVAM_API_KEY|NOTION_API_KEY|GOOGLE_CALENDAR_ACCESS_TOKEN|RAGFLOW_API_KEY|ACTUAL_PASSWORD)\s*=/.test(s))throw Error('Potential key exposure in '+f);}
console.log(`Checked ${count+1} JavaScript modules and browser source secret patterns. No bundling required.`);

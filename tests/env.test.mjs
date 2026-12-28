import test from 'node:test';import assert from 'node:assert/strict';import {appendMissing,diagnose} from '../scripts/env-config.mjs';import {parseEnv} from 'node:util';
test('Consolidation appends missing defaults and preserves existing secret and enabled flag',()=>{const original='SARVAM_API_KEY="fixture-secret #1"\r\nSARVAM_LIVE_ENABLED=true\r\n';const change=appendMissing(original,'SARVAM_API_KEY=\nSARVAM_LIVE_ENABLED=false\nNOTION_ENABLED=false\n');assert.deepEqual(change.keys,['NOTION_ENABLED']);assert.equal(parseEnv(original+change.suffix).SARVAM_API_KEY,'fixture-secret #1');assert.equal(parseEnv(original+change.suffix).SARVAM_LIVE_ENABLED,'true');assert.equal(parseEnv(original+change.suffix).NOTION_ENABLED,'false');});
test('Configuration report never echoes private credential values and warns on incomplete opt-in',()=>{const r=diagnose({SARVAM_API_KEY:'secret-fixture',SARVAM_LIVE_ENABLED:'true',NOTION_ENABLED:'true',NOTION_API_KEY:'notion-secret'});assert.ok(r.issues.length>=2);assert.equal(r.groups.sarvam.configured,true);assert.equal(r.groups.notion.configured,false);assert.ok(!JSON.stringify(r).includes('secret-fixture'));assert.ok(!JSON.stringify(r).includes('notion-secret'));});
test('Configuration validation rejects unsafe origins, partial optional groups, weak tokens and duplicated role keys without leaking values',()=>{
 const r=diagnose({RAGFLOW_URL:'http://secret.example',ACTUAL_SERVICE_TOKEN:'fixture-short',SUPABASE_URL:'https://user:password@example.com',SUPABASE_ANON_KEY:'same',SUPABASE_SERVICE_ROLE_KEY:'same',AARIV_ORIGINS:'https://example.com/path',LIVEKIT_URL:'http://example.com',SARVAM_DUBBING_ENABLED:'true'});assert.ok(r.issues.length>=7);assert.ok(!JSON.stringify(r).includes('secret.example'));assert.ok(!JSON.stringify(r).includes('fixture-short'));assert.ok(!JSON.stringify(r).includes('password@example.com'));
});
import {addSessionSecret} from '../scripts/env-config.mjs';
test('Session secret generation preserves other private assignments and never replaces a populated secret',()=>{const original='SARVAM_API_KEY="private fixture"\r\nAARIV_SESSION_HMAC=\r\n';const r=addSessionSecret(original,()=> 'x'.repeat(64));assert.equal(r.changed,true);assert.equal(parseEnv(r.text).SARVAM_API_KEY,'private fixture');assert.equal(parseEnv(r.text).AARIV_SESSION_HMAC,'x'.repeat(64));assert.equal(addSessionSecret(r.text,()=>{throw Error('must not rotate');}).changed,false);assert.equal(diagnose({AARIV_SESSION_HMAC:'x'.repeat(64)}).issues.length,0);});
test('Calendar ID alone is not configured; access token or the complete valid OAuth group is required',()=>{
 const deferred=diagnose({CALENDAR_ENABLED:'false',GOOGLE_CALENDAR_ID:'primary'});
 assert.equal(deferred.groups.calendar.configured,false);
 assert.equal(deferred.issues.length,0);
 assert.equal(diagnose({GOOGLE_CALENDAR_ID:'primary',GOOGLE_CALENDAR_ACCESS_TOKEN:'fixture-token'}).groups.calendar.configured,true);
 const conflicting=diagnose({CALENDAR_ENABLED:'true',GOOGLE_CALENDAR_ID:'primary',GOOGLE_CALENDAR_ACCESS_TOKEN:'fixture-token',GOOGLE_OAUTH_CLIENT_ID:'fixture-client'});
 assert.equal(conflicting.groups.calendar.configured,false);assert.ok(conflicting.issues.length>0);
});
test('Cloud credential presence is distinct from syntax-ready hosted authentication configuration',()=>{
 const e={SUPABASE_URL:'https://example.supabase.co',SUPABASE_ANON_KEY:'a'.repeat(32),SUPABASE_SERVICE_ROLE_KEY:'b'.repeat(32),AARIV_SESSION_HMAC:'c'.repeat(48)};
 assert.equal(diagnose(e).groups.cloud.configured,true);
 assert.equal(diagnose(e).groups.cloud.hostedConfigReady,false);
 assert.equal(diagnose({...e,AARIV_ORIGINS:'https://aarivv.vercel.app'}).groups.cloud.hostedConfigReady,true);
});

// Read-only redacted audit primitives; never output matched text.
import {parseEnv} from 'node:util';
export const secretName=k=>/(?:KEY|TOKEN|SECRET|PASSWORD|HMAC|BYPASS|EMAIL)$/i.test(k);
export const templatePath=p=>/^\.env(?:\.[a-z0-9_-]+)*\.example$/i.test(p);
export const privatePath=(p,{historical=false}={})=>{
 const normalized=p.replaceAll('\\','/');
 if(normalized==='.env.example'||historical&&templatePath(normalized))return false;
 if(/(?:^|\/)AARIV_CODEX_(?:MASTER_BUILD_PROMPT_V3_FINAL|MOBILE_FIRST_INTEGRATION_AND_RELEASE_PLAN)\.md$/i.test(normalized))return true;
 return /(?:^|\/)(?:\.env(?:\.[^/]+)?|\.aariv-data|\.vercel|node_modules|\.venv(?:-[^/]+)?|venv|venvs|virtualenv|__pycache__|\.pytest_cache|\.mypy_cache|\.ruff_cache|\.cache|\.npm|coverage|dist|build|private|user-data|local-data|local-documents|recordings|uploads|verification|screenshots|secrets|\.vscode|\.idea|\.vs)(?:\/|$)/i.test(normalized)||/(?:\.(?:pem|key|p12|pfx|jks|wav|mp3|m4a|aac|ogg|opus|flac|webm|mp4|pdf|docx?|xlsx?|pptx?|tiff?|csv|tsv|zip|7z|rar|tar|gz|jpe?g|heic|webp|avif|bmp|py[cod]|whl|log|tmp|temp|bak|swp|swo|sqlite3?|db(?:-wal|-shm)?)$|(?:^|\/)(?:[^/]+\.local\.(?:json|ya?ml)|credentials\.json|service-account[^/]*\.json|secrets\.json|\.DS_Store|Thumbs\.db|Desktop\.ini|browser-local-[^/]*\.png)$)/i.test(normalized);
};
const patterns={privateKey:/-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----/g,github:/\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b/g,supabase:/\bsb_(?:secret|publishable)_[A-Za-z0-9_-]{20,}/g,notion:/\b(?:ntn_|secret_)[A-Za-z0-9]{30,}/g,jwt:/\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{16,}/g,google:/\b(?:AIza[\w-]{35}|ya29\.[\w-]{30,})/g,aws:/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g,openai:/\bsk-(?:proj-)?[A-Za-z0-9_-]{30,}/g,slack:/\bxox[baprs]-[A-Za-z0-9-]{20,}/g,basicAuth:/https?:\/\/[^\s/:@'"<>]+:[^\s/@'"<>]{8,}@[^\s/'"<>]+/g};
export function tokenPatterns(bytes,path){
 const text=bytes.toString('utf8'),hits=[];
 for(const [kind,regex] of Object.entries(patterns)){for(const match of text.matchAll(regex)){if(kind==='basicAuth'&&path==='tests/env.test.mjs'&&match[0]===['https://','user:', 'password@','example.com'].join(''))continue;if(kind==='supabase'&&path==='tests/cloud.test.mjs'&&/fixture/i.test(match[0]))continue;hits.push(kind);}}
 return [...new Set(hits)];
}
export function templateCredentialCount(bytes){
 try{return Object.entries(parseEnv(bytes.toString('utf8'))).filter(([k,v])=>secretName(k)&&v&&!/^(?:your[-_ ].*|replace[-_ ].*|example[-_ ].*|placeholder[-_ ].*|<[^>]+>|changeme|false|true|none|dummy[-_ ].*)$/i.test(v)).length;}catch{return 1;}
}

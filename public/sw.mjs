// Only public code/assets may be cached. No account HTML, API, uploads,
// sessions, provider receipts, worker grants or external requests enter CacheStorage.
const VERSION='aariv-public-shell-v17';
const ASSETS=new Set(['/styles.css','/app.mjs','/review-inputs.mjs','/capture-audio.mjs','/workflows.mjs','/i18n.mjs','/cloud-client.mjs','/rtc-client.mjs','/livekit-client.mjs','/conversation.mjs','/document-preview.mjs','/domain.mjs','/intelligence.mjs','/orchestration.mjs','/src/podcast-audio.mjs','/manifest.webmanifest','/icon.svg','/icon-192.png','/icon-512.png']);
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('aariv-public-shell-')&&key!==VERSION)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin||url.search||!ASSETS.has(url.pathname)||event.request.mode==='navigate')return;event.respondWith((async()=>{const cache=await caches.open(VERSION);try{const response=await fetch(event.request,{cache:'no-store'});const type=response.headers.get('content-type')||'';if(response.ok&&!response.redirected&&(/javascript|text\/css|image\/|application\/manifest\+json/.test(type)))await cache.put(url.pathname,response.clone());return response;}catch(e){return (await cache.match(url.pathname))||Response.error();}})());});

// Notification payloads are generic and contain no task or account information.
self.addEventListener('notificationclick',event=>{
 if(event.notification.tag!=='aariv-reminders')return;
 event.notification.close();
 event.waitUntil((async()=>{const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});const app=windows.find(c=>{const u=new URL(c.url);return u.origin===self.location.origin&&['/app','/app/','/app.html'].includes(u.pathname);});if(app)return app.focus();return self.clients.openWindow('/app#today');})());
});

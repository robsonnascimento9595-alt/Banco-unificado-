// Cache independente da Mesa; não modifica os caches ou dados do Banco.
const CACHE='bu-mesa-app-v8';
const urls=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','../prancha-remota.js?v=11','../prancha-qr.js?v=1','../prancha-sinal.js?v=4'].map(p=>new URL(p,self.location).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(urls)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||!urls.includes(u.href))return;
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)caches.open(CACHE).then(c=>c.put(u.href,r.clone())).catch(()=>{});return r}).catch(async()=>{const c=await caches.open(CACHE);return await c.match(u.href)||Response.error()}));
});

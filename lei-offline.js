/* Offline apenas para os arquivos de leitura e os recursos básicos do Banco. */
const cacheLei='bu-lei-offline-v1';
const basicos=new Set(['','index.html','dados/banco.json','dados/lei-seca.json','mascote.webp','avatar.webp']);
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url),scope=new URL(self.registration.scope);
  if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  const relative=url.pathname.slice(scope.pathname.length);
  if(!basicos.has(relative)||url.searchParams.has('conferencia'))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheLei);
    const key=new URL(relative,scope).href;
    try{
      const res=await fetch(event.request);
      if(res.ok)await cache.put(key,res.clone()).catch(()=>{});
      return res;
    }catch(error){
      const saved=await cache.match(key);
      if(saved)return saved;
      throw error;
    }
  })());
});

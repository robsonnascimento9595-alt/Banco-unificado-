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
      const res=await fetch(event.request,{cache:'no-store'});
      if(res.ok)await cache.put(key,res.clone()).catch(()=>{});
      return res;
    }catch(error){
      const saved=await cache.match(key);
      if(saved)return saved;
      throw error;
    }
  })());
});

/* Controles do modo fone na central de notificações do Android. */
const foneTag='bu-professor-fone';
self.addEventListener('message',event=>{
  const d=event.data;
  if(!d||!['bu-fone-notification','bu-fone-close'].includes(d.type)||!event.source?.id)return;
  event.waitUntil((async()=>{
    const current=await self.registration.getNotifications({tag:foneTag});
    if(d.type==='bu-fone-close'){
      for(const n of current)if(n.data?.clientId===event.source.id)n.close();
      return;
    }
    await self.registration.showNotification('Banco Unificado · Modo fone',{
      body:d.listening?'Ouvindo sua pergunta — toque em Concluir.':d.paused?'Aula pausada — toque em Continuar.':'Aula em andamento — controle por aqui.',
      icon:new URL('icon-192.png',self.registration.scope).href,
      tag:foneTag,silent:true,renotify:false,requireInteraction:true,
      data:{clientId:event.source.id,listening:!!d.listening},
      actions:[{action:'pause',title:d.paused?'▶ Continuar':'⏸ Pausar'},{action:'talk',title:d.listening?'✓ Concluir':'🎙 Falar'}]
    });
  })());
});
self.addEventListener('notificationclick',event=>{
  if(event.notification.tag!==foneTag)return;
  const id=event.notification.data?.clientId,action=event.action;
  event.notification.close();
  event.waitUntil((async()=>{
    const client=id?await self.clients.get(id):null;
    if(!client)return;
    if(action==='pause'||action==='talk'){
      // Android may block microphone capture while the web app is in the
      // background. Bring it forward only when starting a question.
      if(action==='talk'&&!event.notification.data?.listening&&client.visibilityState!=='visible'){
        await client.focus().catch(()=>{});
      }
      client.postMessage({type:'bu-fone-action',action});
    }else{
      await client.focus().catch(()=>{});
      client.postMessage({type:'bu-fone-action',action:'refresh'});
    }
  })());
});

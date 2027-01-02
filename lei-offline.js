/* Cache de abertura e leitura. Mantém o cache antigo e nunca toca no progresso. */
const cacheLei='bu-lei-offline-v1';
const basicos=new Set(['','index.html','prancha.html','dados/banco.json','dados/lei-seca.json','mascote.webp','avatar.webp','manifest.webmanifest','icon-192.png','icon-512.png','professora-idle.svg','professora-speaking.svg','professora-listening.svg','professor-robo.svg','dados/videos.json','dados/auditoria.json','fontes/AtkinsonHyperlegibleNext-Regular.ttf','fontes/AtkinsonHyperlegibleNext-Italic.ttf']);
const scripts=new Set(['modo-aprovacao.js','modo-aprovacao.css','prancha-remota.js','prancha-qr.js','prancha-sinal.js','macetes-prova.js','dados/cf-autoral.js','dados/simulados/dpe-am-2027-01.js','dados/simulados/dpe-am-2027-02.js','dados/simulados/dpe-am-2027-03.js','dados/simulados/dpe-am-2027-04.js','dados/simulados/dpe-am-2027-05.js','dados/simulados/dpe-am-2027-06.js','dados/simulados/dpe-am-2027-07.js','dados/simulados/dpe-am-2027-08.js','dados/simulados/skydive-02.js','dados/simulados/ciclo1-blocos-1-1-1-2.js','dados/simulados/ciclo1-bloco-1-3.js','dados/simulados/ciclo1-blocos-1-4-1-5.js','dados/simulados/ciclo1-blocos-1-6-1-9.js','dados/simulados/podc-avancado.js','dados/simulados/ciclo2-blocos-2-1-2-2.js','dados/simulados/ciclo2-blocos-2-3-2-7.js','dados/simulados/ciclo2-blocos-2-8-2-10.js','dados/simulados/adm-dificil-1.js','dados/simulados/const-dificil-1.js','dados/simulados/legislacao-dpe-2.js','dados/simulados/portugues-1.js','dados/simulados/gestao-dificil-1.js','dados/simulados/reforco-matriz-1.js','dados/simulados/portugues-2.js','dados/simulados/reforco-matriz-2.js','professor-lei.js','pos-simulado.js','aula-escrita.js','dados/aulas-escritas/indice.js','sync-privado.js','plano-diario.js','plano-diario.css','caderno-video.js','voz-video.js','caderno-video.css','dados/cadernos-video/podc.js']);
const warmFiles=['modo-aprovacao.js?v=4-compacta','modo-aprovacao.css?v=1','prancha-remota.js?v=12','prancha-qr.js?v=1','prancha-sinal.js?v=4','prancha.html','macetes-prova.js?v=4','index.html','fontes/AtkinsonHyperlegibleNext-Regular.ttf','fontes/AtkinsonHyperlegibleNext-Italic.ttf','dados/banco.json','dados/videos.json?conferencia=videos8','dados/cf-autoral.js?v=9','dados/simulados/dpe-am-2027-01.js?v=1','dados/simulados/dpe-am-2027-02.js?v=1','dados/simulados/dpe-am-2027-03.js?v=1','dados/simulados/dpe-am-2027-04.js?v=1','dados/simulados/dpe-am-2027-05.js?v=1','dados/simulados/dpe-am-2027-06.js?v=1','dados/simulados/dpe-am-2027-07.js?v=1','dados/simulados/dpe-am-2027-08.js?v=1','dados/simulados/skydive-02.js?v=2','dados/simulados/ciclo1-blocos-1-1-1-2.js?v=2','dados/simulados/ciclo1-bloco-1-3.js?v=2','dados/simulados/ciclo1-blocos-1-4-1-5.js?v=2','dados/simulados/ciclo1-blocos-1-6-1-9.js?v=2','dados/simulados/podc-avancado.js?v=2','dados/simulados/ciclo2-blocos-2-1-2-2.js?v=2','dados/simulados/ciclo2-blocos-2-3-2-7.js?v=3','dados/simulados/ciclo2-blocos-2-8-2-10.js?v=2','dados/simulados/adm-dificil-1.js?v=2','dados/simulados/const-dificil-1.js?v=2','dados/simulados/legislacao-dpe-2.js?v=2','dados/simulados/portugues-1.js?v=2','dados/simulados/gestao-dificil-1.js?v=2','dados/simulados/reforco-matriz-1.js?v=2','dados/simulados/portugues-2.js?v=2','dados/simulados/reforco-matriz-2.js?v=2','professor-lei.js?v=149-lateral','pos-simulado.js?v=3','aula-escrita.js?v=9','dados/aulas-escritas/indice.js?v=7','sync-privado.js?v=merge16-caderno','plano-diario.js?v=5','plano-diario.css?v=2','caderno-video.js?v=5','voz-video.js?v=1','caderno-video.css?v=5','dados/cadernos-video/podc.js?v=4','mascote.webp','avatar.webp','professora-idle.svg'];
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
function savedBank(response){const h=new Headers(response.headers);h.set('X-BU-Saved','1');return new Response(response.body,{status:response.status,statusText:response.statusText,headers:h});}
function usable(res,relative){return res.ok&&(!relative.endsWith('.json')||!(res.headers.get('content-type')||'').includes('text/html'));}
async function network(request,cache,key,relative){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),14000);
 try{
  const res=await fetch(request,{cache:'no-cache',signal:ctl.signal});
  if(!usable(res,relative))throw Error('Recurso indisponível');
  // Complete the cache write in parallel with the response stream.
  const done=cache.put(key,res.clone()).catch(()=>{});
  return {response:res,done};
 }finally{clearTimeout(timer)}
}
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url),scope=new URL(self.registration.scope);
 if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 const relative=url.pathname.slice(scope.pathname.length),script=scripts.has(relative);
 if(!basicos.has(relative)&&!script)return;
 // A legislative verification must always consult the published server edition.
 if(url.searchParams.has('conferencia')&&relative!=='dados/banco.json'&&relative!=='dados/videos.json')return;
 const fresh=url.searchParams.has('conferencia');
 const key=script?url.href:new URL(relative||'index.html',scope).href;
 const request=event.request;
 const work=(async()=>{
  const cache=await caches.open(cacheLei);
  const saved=await cache.match(key)||(!relative?await cache.match(scope.href):relative==='index.html'?await cache.match(scope.href):null);
  // Versioned scripts use their exact URL as a key; revalidate even when a
  // publisher forgot to bump the version. Never substitute a different URL.
  const updating=network(request,cache,key,relative);
  const done=updating.then(x=>x.done).catch(()=>{});
  // Abriu a cópia salva da página e já existe outra publicada: avisa a tela.
  const antiga=saved&&(!relative||relative==='index.html')&&request.mode==='navigate'?saved.clone():null;
  const avisar=async()=>{if(!antiga)return;try{const n=await updating;await n.done;const atual=await cache.match(key);if(!atual||await atual.text()===await antiga.text())return;
   for(const c of await self.clients.matchAll({type:'window'}))c.postMessage({type:'bu-nova-versao'});}catch(e){}};
  if(saved&&!fresh){
   // Prefer the current publication if it is quick; otherwise open with the
   // saved copy and complete the update in the background for the next access.
   let timer;const fast=await Promise.race([updating.catch(()=>null),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),400)})]);clearTimeout(timer);
   return {response:fast?.response||(relative==='dados/banco.json'?savedBank(saved):saved),done:fast?.response?done:Promise.all([done,avisar()])};
  }
  try{const next=await updating;return {response:next.response,done}}
  catch(e){if(saved)return {response:relative==='dados/banco.json'?savedBank(saved):saved,done};throw e}
 })();
 event.respondWith(work.then(x=>x.response));
 event.waitUntil(work.then(x=>x.done).catch(()=>{}));
});
let warming=null;
self.addEventListener('message',event=>{
 if(event.data?.type!=='bu-warm-start'||!event.source?.id)return;
 if(!warming)warming=(async()=>{
  const scope=new URL(self.registration.scope),cache=await caches.open(cacheLei);
  // Only fill missing resources; do not download the full legal library or pages on startup.
  await Promise.allSettled(warmFiles.map(async path=>{const base=path.split('?')[0],url=new URL(path,scope).href,key=scripts.has(base)?url:new URL(base,scope).href;if(await cache.match(key))return;const res=await network(url,cache,key,base);await res.done;}));
 })().finally(()=>{warming=null});
 event.waitUntil(warming);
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



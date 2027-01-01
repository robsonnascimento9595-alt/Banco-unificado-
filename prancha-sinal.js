// Pareamento persistente: só a sinalização (SDP cifrado) passa pelo PeerServer.
// Os traços são enviados exclusivamente pelo RTCDataChannel direto, sem TURN.
const bytes=s=>new TextEncoder().encode(s);
export const SIGNAL_URL='https://conexao-controle-fcc-robson.firmant129.chatgpt.site/signal';
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(16)));
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export const validPair=s=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s);
export async function credentials(secret,role){
 if(!validPair(secret))throw Error('Pareamento inválido');
 const derive=async label=>crypto.subtle.digest('SHA-256',bytes('bu-mesa-v1:'+label+':'+secret));
 const other=role==='tablet'?'phone':'tablet';
 return {id:'bu-'+hex(await derive('id:'+role)).slice(0,40),other:'bu-'+hex(await derive('id:'+other)).slice(0,40),token:hex(await derive('token:'+role)),room:hex(await derive('https-mailbox')),key:await crypto.subtle.importKey('raw',await derive('sdp'),{name:'AES-GCM'},false,['encrypt','decrypt'])};
}
export async function seal(key,type,session,desc){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const data=bytes(JSON.stringify({session,desc,at:Date.now()}));
 const encoded=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:bytes(type)},key,data);
 return {iv:b64(iv),data:b64(encoded)};
}
export async function unseal(key,type,payload){
 if(!payload||typeof payload.iv!=='string'||typeof payload.data!=='string'||payload.iv.length!==16||payload.data.length>50000)throw Error('Sinal inválido');
 const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(payload.iv),additionalData:bytes(type)},key,unb64(payload.data));
 const d=JSON.parse(new TextDecoder().decode(raw));
 if(!validPair(d.session)||!Number.isFinite(d.at)||Math.abs(Date.now()-d.at)>120000||d.desc?.type!==type.toLowerCase()||typeof d.desc.sdp!=='string'||!d.desc.sdp.startsWith('v=0')||d.desc.sdp.length>30000)throw Error('Sinal expirado ou inválido');
 return d;
}
function gather(pc){
 if(pc.iceGatheringState==='complete')return Promise.resolve();
 return new Promise(resolve=>{
  const done=()=>{clearTimeout(timeout);pc.removeEventListener('icegatheringstatechange',change);resolve()};
  const change=()=>{if(pc.iceGatheringState==='complete')done()};
  const timeout=setTimeout(done,3500);pc.addEventListener('icegatheringstatechange',change);change();
 });
}

// Consulta HTTPS curta durante a descoberta. Após o DataChannel abrir, a
// consulta é pausada; o serviço nunca recebe comandos, respostas ou desenhos.
export function createHttpSocket({endpoint=SIGNAL_URL,room,role,src,other,Fetch=globalThis.fetch,pollMs=1100}){
 let closed=false,paused=false,timer=0,polling=false,sending=false,last='',queued=null;
 const requests=new Set(),socket={readyState:0,onopen:null,onmessage:null,onerror:null,onclose:null};
 const readURL=new URL(endpoint);readURL.searchParams.set('room',room);readURL.searchParams.set('role',role);
 async function request(url,opts={}){
  const controller=new AbortController();requests.add(controller);
  const watchdog=setTimeout(()=>controller.abort(),8000);
  try{return await Fetch(url,{mode:'cors',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',...opts,signal:controller.signal})}
  finally{clearTimeout(watchdog);requests.delete(controller)}
 }
 function fail(){
  if(closed)return;
  try{socket.onerror?.()}finally{socket.close()}
 }
 function schedule(delay=pollMs){clearTimeout(timer);if(!closed&&!paused)timer=setTimeout(poll,delay)}
 async function poll(){
  if(closed||paused||polling)return;
  polling=true;
  try{
   const res=await request(readURL.href);if(closed)return;
   if(!res.ok)throw Error('HTTP '+res.status);
   const d=await res.json();if(closed||paused)return;
   if(!d||!Object.hasOwn(d,'message'))throw Error('Resposta inválida');
   if(socket.readyState!==1){socket.readyState=1;socket.onopen?.()}
   if(paused||closed)return;
   const m=d.message;
   if(m&&m.src===other&&['OFFER','ANSWER'].includes(m.type)&&m.payload&&typeof m.payload.iv==='string'&&typeof m.payload.data==='string'&&m.payload.data.length<=50000){
    const stamp=m.type+':'+m.payload.iv+':'+m.payload.data;
    if(stamp!==last){last=stamp;socket.onmessage?.({data:JSON.stringify(m)})}
   }
  }catch{if(!closed&&!paused)fail()}
  finally{polling=false;schedule()}
 }
 async function publish(){
  if(sending||closed||!queued)return;
  sending=true;const d=queued;queued=null;
  try{
   const res=await request(endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({room,role,src,type:d.type,payload:d.payload})});
   if(!res.ok)throw Error('HTTP '+res.status);
  }catch{if(!closed)fail()}
  finally{sending=false;if(queued&&!closed)publish()}
 }
 socket.send=value=>{if(closed||socket.readyState!==1)throw Error('Sinalização fechada');const d=JSON.parse(value);if(d.type==='HEARTBEAT')return;if(!['OFFER','ANSWER'].includes(d.type)||d.dst!==other)return;queued=d;publish()};
 socket.pause=()=>{paused=true;clearTimeout(timer)};
 socket.resume=()=>{if(closed)return;paused=false;last='';schedule(0)};
 socket.close=()=>{if(closed)return;closed=true;socket.readyState=3;clearTimeout(timer);queued=null;for(const c of requests)c.abort();requests.clear();socket.onclose?.()};
 queueMicrotask(poll);return socket;
}
export function connectSaved({secret,role,onReady,onFast=()=>{},onLost,onStatus,Socket=null,Peer=RTCPeerConnection,Fetch=globalThis.fetch,endpoint=SIGNAL_URL,pollMs=1100}){
 let stopped=false,ws=null,auth=null,registered=false,attempt=null,retry=0,heart=0,tick=0,serial=Promise.resolve();
 const tablet=role==='tablet',seen=new Set();
 function report(t){if(!stopped)onStatus(t)}
 function transmit(type,payload){if(registered&&ws?.readyState===1){try{ws.send(JSON.stringify({type,dst:auth.other,payload}));return true}catch{}}return false}
 function retire(notify=true){
  const a=attempt;attempt=null;if(!a)return;
  try{a.pc.close()}catch{}
  if(a.live&&notify&&!stopped){ws?.resume?.();onLost()}
 }
 function create(session){
  retire();const pc=new Peer({iceServers:[]}),a={pc,session,since:Date.now(),last:0,live:false,offer:null,answer:null,disconnectedAt:0,accepting:false};attempt=a;
  const attach=c=>{
   if(c.label==='prancha-fast'){
    // Canal não ordenado, sem retransmissão: o próximo ponto não espera um pacote perdido.
    const open=()=>{if(!stopped&&attempt===a)onFast(pc,c)};
    c.addEventListener('open',open);if(c.readyState==='open')open();return;
   }
   if(c.label!=='prancha'){c.close();return}
   a.channel=c;const open=()=>{if(stopped||attempt!==a||a.live)return;a.live=true;a.disconnectedAt=0;ws?.pause?.();onReady(pc,c)};
   c.addEventListener('open',open);
   c.addEventListener('close',()=>{if(attempt===a){retire();report('Reconectando…')}});
   if(c.readyState==='open')open();
  };
  pc.onconnectionstatechange=()=>{if(attempt!==a)return;const state=pc.connectionState;
   if(state==='failed'||state==='closed'){retire();report('Ligação direta interrompida. Confira se os aparelhos estão no mesmo Wi-Fi…')}
   else if(state==='disconnected')a.disconnectedAt=Date.now();
   else if(state==='connected')a.disconnectedAt=0;
  };
  if(tablet){attach(pc.createDataChannel('prancha'));try{attach(pc.createDataChannel('prancha-fast',{ordered:false,maxRetransmits:0}))}catch{}}
  else pc.ondatachannel=e=>attach(e.channel);
  return a;
 }
 async function sendOffer(){
  if(!registered||stopped||!tablet||attempt?.live)return;
  let a=attempt;
  if(a&&Date.now()-a.since<18000){
   if(a.offer&&Date.now()-a.last>=4000){transmit('OFFER',a.offer);a.last=Date.now()}
   return;
  }
  a=create(random());
  try{
   await a.pc.setLocalDescription(await a.pc.createOffer());await gather(a.pc);
   if(stopped||attempt!==a)return;
   a.offer=await seal(auth.key,'OFFER',a.session,a.pc.localDescription.toJSON());
   if(stopped||attempt!==a)return;transmit('OFFER',a.offer);a.last=Date.now();
  }catch{if(attempt===a)retire()}
 }
 async function receive(m){
  if(stopped||!registered||m.src!==auth.other||!['OFFER','ANSWER'].includes(m.type))return;
  try{
   const d=await unseal(auth.key,m.type,m.payload);if(stopped)return;
   if(tablet&&m.type==='ANSWER'){
    const a=attempt;if(!a||a.session!==d.session||a.live||a.accepting||a.pc.signalingState!=='have-local-offer')return;
    report('Celular encontrado. Estabelecendo conexão direta…');a.accepting=true;try{await a.pc.setRemoteDescription(d.desc)}finally{a.accepting=false}
   }else if(!tablet&&m.type==='OFFER'){
    if(attempt?.live)return;
    if(attempt?.session===d.session){if(attempt.answer)transmit('ANSWER',attempt.answer);return}
    if(seen.has(d.session))return;seen.add(d.session);if(seen.size>100)seen.delete(seen.values().next().value);
    const a=create(d.session);report('Tablet encontrado. Estabelecendo conexão direta…');
    try{
     await a.pc.setRemoteDescription(d.desc);await a.pc.setLocalDescription(await a.pc.createAnswer());await gather(a.pc);
     if(stopped||attempt!==a)return;
     a.answer=await seal(auth.key,'ANSWER',a.session,a.pc.localDescription.toJSON());
     if(!stopped&&attempt===a)transmit('ANSWER',a.answer);
    }catch{if(attempt===a)retire()}
   }
  }catch{} // Uma mensagem inválida nunca é aplicada ao WebRTC.
 }
 function check(){
  if(stopped)return;
  if(attempt?.disconnectedAt&&Date.now()-attempt.disconnectedAt>4500){retire();report('Reconectando…')}
  if(!tablet&&attempt&&!attempt.live&&Date.now()-attempt.since>23000)retire(false);
  if(tablet&&registered)sendOffer().catch(()=>{});
 }
 function openSocket(){
  if(stopped||!auth||ws)return;
  report(attempt?.live?'Conectado.':'Procurando o aparelho salvo…');
  const query=new URLSearchParams({key:'peerjs',id:auth.id,token:auth.token,version:'1.5.5'});
  let socket;
  try{socket=Socket?new Socket('wss://0.peerjs.com/peerjs?'+query):createHttpSocket({endpoint,room:auth.room,role,src:auth.id,other:auth.other,Fetch,pollMs})}catch{retry=setTimeout(openSocket,2500);return}
  ws=socket;registered=false;
  const watchdog=setTimeout(()=>{if(ws===socket&&!registered)socket.close()},12000);
  const registeredNow=()=>{if(stopped||ws!==socket||registered)return;registered=true;clearTimeout(watchdog);report(attempt?.live?'Conectado.':'Aguardando o outro aparelho…');check()};
  // PeerServer envia OPEN apenas ao primeiro registro; ao retomar o mesmo id/token
  // pode aceitar o WebSocket sem repetir OPEN.
  socket.onopen=registeredNow;
  socket.onmessage=e=>{
   if(stopped||ws!==socket)return;
   let m;try{m=JSON.parse(e.data)}catch{return}
   if(m.type==='OPEN'){registeredNow();return}
   if(['ID-TAKEN','ERROR','INVALID-KEY'].includes(m.type)){socket.close();return}
   serial=serial.then(()=>receive(m)).catch(()=>{});
  };
  socket.onerror=()=>{try{socket.close()}catch{}};
  socket.onclose=()=>{clearTimeout(watchdog);if(ws!==socket)return;ws=null;registered=false;clearInterval(heart);if(!stopped){if(!attempt?.live)report('Serviço de conexão HTTPS não respondeu. Tentando novamente…');retry=setTimeout(openSocket,2500)}};
  heart=setInterval(()=>{if(socket.readyState===1)try{socket.send(JSON.stringify({type:'HEARTBEAT'}))}catch{}},5000);
 }
 function wake(){if(stopped)return;if(!ws&&auth){clearTimeout(retry);openSocket()}check()}
 credentials(secret,role).then(a=>{if(stopped)return;auth=a;openSocket();tick=setInterval(check,900)}).catch(()=>report('Não foi possível preparar a reconexão. Verifique a internet.'));
 return {wake,stop(){stopped=true;clearTimeout(retry);clearInterval(heart);clearInterval(tick);retire(false);if(ws){const old=ws;ws=null;try{old.close()}catch{}}}};
}

// O PIN fixo serve apenas para achar o outro aparelho numa janela temporária.
// A sessão de controle usa um novo segredo aleatório após a comparação da
// identidade DTLS nos dois aparelhos (não usa o PIN como senha ou autorização).
export const PIN_CODE='1234567';
export const PIN_RENDEZVOUS='b5b32a6a353c6d0f919dc55ad57a7f11';
const symbols=['🌴','🐱','⭐','⚽','🍎','🚲','🌻','🐢','🎈','🏠','🐟','🎵','🍉','🦋','🚀','🍀','🐶','🌈','☀️','🍓','🐘','🎸','🍋','🌙','🚗','🐬','🎯','🍇','🥁','🐝','🦉','🍍'];
function fingerprint(desc){
 const m=desc?.sdp?.match(/^a=fingerprint:sha-256\s+((?:[a-f\d]{2}:){31}[a-f\d]{2})\s*$/im);
 if(!m)throw Error('A conexão ainda não foi verificada.');
 return m[1].replaceAll(':','').toUpperCase();
}
export async function pinSymbols(peer,role){
 if(!['tablet','phone'].includes(role))throw Error('Aparelho inválido');
 const local=fingerprint(peer.localDescription),remote=fingerprint(peer.remoteDescription);
 if(local===remote)throw Error('Aparelhos precisam ter identidades diferentes.');
 const pair=role==='tablet'?local+':'+remote:remote+':'+local;
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes('bu-mesa-pin-dtls-v1:'+pair)));
 return Array.from(digest.slice(0,4),x=>symbols[x&31]).join(' ');
}
export function openPinHandshake({peer,channel,role,onSymbols,onSave,onPaired,onStatus=()=>{}}){
 let stopped=false,verified=false,secret='',completed=false,task=0;
 const tablet=role==='tablet';
 const send=(type,value)=>{if(stopped||channel.readyState!=='open')return false;try{channel.send(JSON.stringify({type,secret:value}));return true}catch{return false}};
 const finish=()=>{if(stopped||completed||!secret)return;completed=true;clearTimeout(task);onPaired(secret)};
 const expectation=pinSymbols(peer,role).then(s=>{if(!stopped){verified=true;onSymbols(s)}return true}).catch(()=>{if(!stopped)onStatus('Não foi possível verificar o aparelho. Reinicie o pareamento.');return false});
 function fallback(){clearTimeout(task);task=setTimeout(finish,3000)}
 function receive(e){(async()=>{
  if(stopped||completed||typeof e.data!=='string'||e.data.length>300)return;
  let d;try{d=JSON.parse(e.data)}catch{return}
  if(!d||!validPair(d.secret)||d.secret===PIN_RENDEZVOUS||!await expectation||stopped||completed)return;
  if(!tablet&&d.type==='pin-offer'&&!secret){
   secret=d.secret;onSave(secret);send('pin-ack',secret);onStatus('Autorizado. Salvando conexão…');fallback();
  }else if(tablet&&d.type==='pin-ack'&&secret===d.secret){
   send('pin-done',secret);clearTimeout(task);task=setTimeout(finish,350);
  }else if(!tablet&&d.type==='pin-done'&&secret===d.secret)finish();
 })().catch(()=>{})}
 channel.addEventListener('message',receive);
 return {approve(){
   // Somente a autorização local no tablet libera a chave privada.
   if(!tablet||!verified||stopped||completed||secret)return false;
   const next=random();if(next===PIN_RENDEZVOUS||!send('pin-offer',next))return false;
   secret=next;onSave(secret);onStatus('Autorizado. Salvando conexão…');return true;
  },stop(){stopped=true;clearTimeout(task);channel.removeEventListener('message',receive)}
 };
}

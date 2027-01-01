/* HTTPS: toda sinalização vai ao relay e para após WebRTC conectar.
   Rede e WebRTC simulados; cifragem Web Crypto e código do protocolo reais. */
const assert=require('node:assert/strict'),fs=require('node:fs');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const secret='0123456789abcdef0123456789abcdef';
const peers=new Map(),sockets=new Map();let next=0,traffic=[];
class Channel extends EventTarget{
 constructor(label,opts={}){super();this.label=label;this.opts=opts;this.readyState='connecting'}
 open(){this.readyState='open';this.dispatchEvent(new Event('open'))}
 close(){if(this.readyState==='closed')return;this.readyState='closed';this.dispatchEvent(new Event('close'));this.other?.close()}
}
class FakePeer{
 constructor(){this.id=++next;peers.set(this.id,this);this.iceGatheringState='complete';this.connectionState='new';this.signalingState='stable';this.channels=[]}
 createDataChannel(label,opts){const c=new Channel(label,opts);this.channels.push(c);return c}
 async createOffer(){return {type:'offer',sdp:'v=0\r\no='+this.id}}
 async createAnswer(){return {type:'answer',sdp:'v=0\r\no='+this.id}}
 async setLocalDescription(d){this.localDescription={...d,toJSON:()=>d};this.signalingState=d.type==='offer'?'have-local-offer':'stable'}
 async setRemoteDescription(d){
  const other=peers.get(Number(d.sdp.split('o=')[1]));assert(other);this.other=other;other.other=this;
  if(d.type==='offer'){this.signalingState='have-remote-offer';return}
  this.signalingState='stable';this.connectionState=other.connectionState='connected';
  for(const c of this.channels){const ch=new Channel(c.label,c.opts);other.channels.push(ch);ch.other=c;c.other=ch;other.ondatachannel({channel:ch})}
  queueMicrotask(()=>{for(const c of this.channels){c.open();c.other.open()}this.onconnectionstatechange?.();other.onconnectionstatechange?.()});
 }
 close(){if(this.connectionState==='closed')return;this.connectionState='closed';for(const c of this.channels)c.close();this.onconnectionstatechange?.()}
}

const mailbox=new Map();let reads=0,writes=0,offered=[];
async function Fetch(input,opts={}){
 const url=new URL(input);if(opts.signal?.aborted)throw Error('aborted');
 if(opts.method==='POST'){
   const d=JSON.parse(opts.body);writes++;offered.push(d);
   assert.match(d.room,/^[a-f0-9]{64}$/);assert(['OFFER','ANSWER'].includes(d.type));
   mailbox.set(d.room+':'+d.role,{src:d.src,type:d.type,payload:d.payload});
   return new Response(JSON.stringify({ok:true}));
 }
 reads++;
 const other=url.searchParams.get('role')==='tablet'?'phone':'tablet';
 return new Response(JSON.stringify({message:mailbox.get(url.searchParams.get('room')+':'+other)||null}));
}
async function until(predicate){for(let i=0;i<120;i++){if(predicate())return;await delay(100)}throw Error('Tempo de teste excedido')}
(async()=>{
 const mod=await import('../prancha-sinal.js');
 let t=0,p=0,lost=0,tablet,phone;
 const config=role=>({secret,role,Fetch,Peer:FakePeer,pollMs:35,onReady(){role==='tablet'?t++:p++},onLost(){lost++},onStatus(){}});
 try{
  phone=mod.connectSaved(config('phone'));await delay(90);tablet=mod.connectSaved(config('tablet'));await until(()=>t===1&&p===1);
  assert(writes>=2);assert(offered.some(x=>x.type==='OFFER'));assert(offered.some(x=>x.type==='ANSWER'));assert(!JSON.stringify(offered).includes('v=0'));
  await delay(100);const quiet=reads;await delay(550);assert.equal(reads,quiet,'O relay deve parar de ser consultado enquanto a conexão está ativa');
  phone.stop();await until(()=>lost>=1);phone=mod.connectSaved(config('phone'));await until(()=>t===2&&p===2);
 }finally{phone?.stop();tablet?.stop()}
 // Verifica explicitamente tratamento de serviço HTTP indisponível.
 let failed=false;
 const socket=mod.createHttpSocket({room:'0'.repeat(64),role:'tablet',src:'bu-'+'0'.repeat(40),other:'bu-'+'1'.repeat(40),Fetch:async()=>new Response('{}',{status:503}),pollMs:30});
 socket.onclose=()=>failed=true;await until(()=>failed);
 assert.match(fs.readFileSync('prancha-remota.js','utf8'),/function promotePin[\s\S]*onConnected\(\)/);
 console.log('OK: sinalização HTTPS cifrada, descoberta e reconexão, pausa após canal direto e tratamento de falha.');
})().catch(e=>{console.error(e);process.exitCode=1});

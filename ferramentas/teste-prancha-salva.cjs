/* Teste determinístico: sinalização simulada + autenticação real Web Crypto.
 * Não depende de internet, câmera, aparelho ou serviço externo. */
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
class FakeSocket{
 constructor(url){this.id=new URL(url).searchParams.get('id');this.readyState=0;sockets.set(this.id,this);setTimeout(()=>{if(this.readyState===3)return;this.readyState=1;this.onopen?.();this.onmessage?.({data:JSON.stringify({type:'OPEN'})})},5)}
 send(value){const m=JSON.parse(value);traffic.push(m);const target=sockets.get(m.dst);if(target?.readyState===1)setTimeout(()=>target.onmessage?.({data:JSON.stringify({...m,src:this.id})}),5)}
 close(){if(this.readyState===3)return;this.readyState=3;if(sockets.get(this.id)===this)sockets.delete(this.id);this.onclose?.()}
}
async function until(predicate){for(let i=0;i<120;i++){if(predicate())return;await delay(100)}throw Error('Tempo de teste excedido')}
(async()=>{
 const mod=await import('../prancha-sinal.js');
 const a=await mod.credentials(secret,'tablet'),b=await mod.credentials(secret,'phone');
 assert.equal(a.other,b.id);assert.equal(b.other,a.id);assert.notEqual(a.token,b.token);
 const sealed=await mod.seal(a.key,'OFFER',secret,{type:'offer',sdp:'v=0\r\nconfidencial'});
 assert(!JSON.stringify(sealed).includes('confidencial'));assert.equal((await mod.unseal(b.key,'OFFER',sealed)).session,secret);
 await assert.rejects(()=>mod.unseal(b.key,'ANSWER',sealed));
 const wrong=await mod.credentials('a'.repeat(32),'phone');await assert.rejects(()=>mod.unseal(wrong.key,'OFFER',sealed));
 let t=0,p=0,lost=0,fast=0;let phone,tablet;
 const config=role=>({secret,role,Socket:FakeSocket,Peer:FakePeer,onReady(){role==='tablet'?t++:p++},onFast(peer,c){assert.equal(c.label,'prancha-fast');assert.deepEqual(c.opts,{ordered:false,maxRetransmits:0});fast++},onLost(){lost++},onStatus(){}});
 try{
  phone=mod.connectSaved(config('phone'));await delay(30);tablet=mod.connectSaved(config('tablet'));
  await until(()=>t===1&&p===1);
  assert(traffic.some(x=>x.type==='OFFER'));assert(traffic.some(x=>x.type==='ANSWER'));assert(!JSON.stringify(traffic).includes('v=0'));
  phone.stop();await until(()=>lost>=1);phone=mod.connectSaved(config('phone'));await until(()=>t===2&&p===2);
  // Reabrir o tablet também refaz a conexão usando o mesmo segredo.
  tablet.stop();tablet=mod.connectSaved(config('tablet'));await until(()=>t===3&&p===3);
  assert.equal(sockets.size,2);assert.equal(fast,6);
 }finally{phone?.stop();tablet?.stop()}
 const manifest=JSON.parse(fs.readFileSync('mesa/manifest.webmanifest','utf8'));assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');assert.equal(manifest.display,'standalone');
 for(const icon of manifest.icons)assert(fs.existsSync('mesa/'+icon.src));
 const js=fs.readFileSync('prancha-remota.js','utf8');assert.match(js,/requestAnimationFrame/);assert.match(js,/bufferedAmount>2048/);assert.match(js,/prancha-pressure/);assert.match(js,/savedPair\(\)/);
 console.log('OK: pareamento persistente, reabertura de ambos os aparelhos, SDP cifrado/autenticado e manifesto independente (rede/WebRTC simulados).');
})().catch(e=>{console.error(e);process.exitCode=1});

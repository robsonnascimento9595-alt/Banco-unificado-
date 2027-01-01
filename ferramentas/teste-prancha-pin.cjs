/* Pareamento por PIN fixo: os símbolos verificam o DTLS e a autorização
   dá origem a um segredo privado novo. Canal/sinalização simulados, Web Crypto real. */
const assert=require('node:assert/strict'),fs=require('node:fs');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const fingerprint=x=>Array.from({length:32},(_,i)=>(x+i).toString(16).padStart(2,'0')).join(':').toUpperCase();
const desc=x=>({sdp:'v=0\r\na=fingerprint:sha-256 '+fingerprint(x)+'\r\na=setup:actpass\r\n'});
const tabletPeer={localDescription:desc(1),remoteDescription:desc(70)},phonePeer={localDescription:desc(70),remoteDescription:desc(1)};
class Channel extends EventTarget{
 constructor(){super();this.readyState='open';this.sent=[]}
 send(data){this.sent.push(JSON.parse(data));queueMicrotask(()=>this.other.dispatchEvent(new MessageEvent('message',{data})))}
}
async function wait(f){for(let i=0;i<100;i++){if(f())return;await delay(10)}throw Error('Sem resposta')}
(async()=>{
 const mod=await import('../prancha-sinal.js');
 assert.equal(mod.PIN_CODE,'1234567');
 const ta=await mod.pinSymbols(tabletPeer,'tablet'),ph=await mod.pinSymbols(phonePeer,'phone');assert.equal(ta,ph);assert.equal(ta.split(' ').length,4);
 assert.notEqual(ta,await mod.pinSymbols({localDescription:desc(1),remoteDescription:desc(100)},'tablet'));
 await assert.rejects(()=>mod.pinSymbols({localDescription:desc(1),remoteDescription:desc(1)},'tablet'));
 const a=new Channel(),b=new Channel();a.other=b;b.other=a;
 let ts=[],ps=[],verified=[],done=[];
 const opts=(role,peer,channel,arr)=>({role,peer,channel,onSymbols:s=>verified.push(s),onSave:s=>arr.push(s),onPaired:s=>done.push(s)});
 const t=mod.openPinHandshake(opts('tablet',tabletPeer,a,ts)),p=mod.openPinHandshake(opts('phone',phonePeer,b,ps));
 try{
  assert.equal(t.approve(),false);await wait(()=>verified.length===2);
  assert.equal(verified[0],verified[1]);assert.equal(p.approve(),false);
  assert.deepEqual(ts,[]);assert.deepEqual(ps,[]);assert.deepEqual(a.sent,[]);
  // Um comando do controle não faz parte do protocolo de descoberta.
  b.send(JSON.stringify({type:'control',secret:'a'.repeat(32)}));await delay(15);
  assert.deepEqual(ts,[]);assert.deepEqual(ps,[]);
  assert.equal(t.approve(),true);assert.equal(t.approve(),false);
  await wait(()=>done.length===2);
  assert.equal(ts.length,1);assert.equal(ts[0],ps[0]);assert.notEqual(ts[0],mod.PIN_RENDEZVOUS);assert(mod.validPair(ts[0]));
  assert.deepEqual(a.sent.map(x=>x.type),['pin-offer','pin-done']);assert.equal(b.sent.at(-1).type,'pin-ack');
  assert.equal(done[0],done[1]);
 }finally{t.stop();p.stop()}
 const src=fs.readFileSync('prancha-remota.js','utf8');
 assert.match(src,/PIN_CODE='1234567'/);assert.match(src,/inputmode="numeric"/);
 assert.match(src,/function promotePin/);assert.match(src,/onPaired\(secret\)\{promotePin/);assert.match(src,/120000/);
 assert.match(src,/onSave\(secret\).*savePair\(secret\)/);
 assert.match(src,/function openPair[\s\S]*if\(!phone\)\{if\(show\)await startPin\(true\)/);
 console.log('OK: PIN 1234567, símbolos DTLS iguais, nenhuma ação antes da autorização, chave privada nova, confirmação e descoberta temporária.');
})().catch(e=>{console.error(e);process.exitCode=1});

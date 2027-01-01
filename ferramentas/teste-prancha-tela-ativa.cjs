/* Testa o ciclo real da proteção de tela com o Wake Lock do navegador simulado. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('prancha-remota.js','utf8');
const block=src.slice(src.indexOf('let screenLock='),src.indexOf('// END TELA ATIVA'));
class Lock extends EventTarget{
 constructor(){super();this.released=false;this.releaseCount=0}
 async release(){this.releaseCount++;this.released=true;this.dispatchEvent(new Event('release'))}
}
function setup(){
 let requests=[],timers=new Map(),next=0;
 const env={connected:false,document:{hidden:false},navigator:{wakeLock:{request(type){assert.equal(type,'screen');return new Promise((resolve,reject)=>requests.push({resolve,reject}))}}},refreshStatus(){},setTimeout:f=>{timers.set(++next,f);return next},clearTimeout:k=>timers.delete(k)};
 vm.createContext(env);vm.runInContext(block+'\nthis.api={screenKeep,screenStop,screenVisibility,status:()=>screenStatus,lock:()=>screenLock};',env);
 return {env,requests,timers,api:env.api,runRetry(){const f=timers.values().next().value;if(f){timers.clear();f()}}};
}
const micro=()=>new Promise(r=>setImmediate(r));
(async()=>{
 const h=setup(),{env,api,requests,timers}=h;
 await api.screenKeep(true);assert.equal(requests.length,0);
 env.connected=true;const a=api.screenKeep(true);await api.screenKeep(true);assert.equal(requests.length,1);
 const lock=new Lock();requests[0].resolve(lock);await a;assert.equal(api.status(),'active');assert.equal(api.lock(),lock);
 await api.screenKeep(true);assert.equal(requests.length,1);
 env.document.hidden=true;api.screenVisibility();assert.equal(lock.releaseCount,1);assert.equal(api.status(),'idle');assert.equal(timers.size,0);
 env.document.hidden=false;api.screenVisibility();assert.equal(requests.length,2);
 const second=new Lock();requests[1].resolve(second);await micro();assert.equal(api.status(),'active');
 // O sistema pode revogar a permissão inclusive por economia de energia.
 await second.release();assert.equal(api.status(),'blocked');assert.equal(timers.size,1);h.runRetry();assert.equal(requests.length,3);
 requests[2].reject(new Error('battery'));await micro();assert.equal(api.status(),'blocked');assert.equal(timers.size,1);
 env.connected=false;api.screenStop();assert.equal(timers.size,0);assert.equal(api.status(),'idle');
 // Uma resposta que chega depois de ocultar a página não mantém a tela ligada.
 env.connected=true;const pending=api.screenKeep(true);env.document.hidden=true;api.screenVisibility();
 const late=new Lock();requests[3].resolve(late);await pending;assert.equal(late.releaseCount,1);assert.equal(api.lock(),null);
 // Reconectar durante uma solicitação antiga não deixa um lock órfão.
 env.document.hidden=false;const p=api.screenKeep(true);env.connected=false;api.screenStop();env.connected=true;await api.screenKeep(true);
 const obsolete=new Lock();requests[4].resolve(obsolete);await p;assert.equal(obsolete.releaseCount,1);assert.equal(requests.length,6);
 const live=new Lock();requests[5].resolve(live);await micro();assert.equal(api.status(),'active');env.connected=false;api.screenStop();assert.equal(live.releaseCount,1);
 env.connected=true;delete env.navigator.wakeLock;await api.screenKeep(true);assert.equal(api.status(),'unsupported');assert.equal(timers.size,0);
 assert.match(src,/onConnected\(\)\{if\(connected\)return;connected=true;screenKeep\(true\)/);
 assert.match(src,/function clearLink\(\)\{screenStop\(\)/);
 assert.match(src,/visibilitychange',\(\)=>\{screenVisibility\(\)/);
 console.log('OK: tela ativa, recuperação da permissão, liberação ao ocultar/desconectar, corridas assíncronas e navegador sem suporte.');
})().catch(e=>{console.error(e);process.exitCode=1});

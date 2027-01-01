/* Regressão do transporte rápido: pacote fora de ordem, perda e recuperação final. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('prancha-remota.js','utf8');
const section=source.split('// BEGIN TRANSPORTE V5')[1].split('// END TRANSPORTE V5')[0].replace(/^ \(testado sem navegador\)\./,'');
let events=[],rendered=[];
const sandbox={btoa,atob,pos:d=>d&&Number.isFinite(d.x)&&Number.isFinite(d.y)?[d.x,d.y]:null,showCursor(){},
 remote:{cancel(){events.push('cancel')},step(type,...p){events.push(type);if(type==='start')rendered=[p.slice(0,2)];if(type==='end')rendered.push(p.slice(0,2))},
 steps(p){events.push('move');rendered.push(...p)},replace(p){events.push('replace');rendered=p.slice()}}};
vm.createContext(sandbox);vm.runInContext(section+'\nthis.api={resetIncoming,encodePath,decodePath,collectSample,startStroke,liveStroke,endStroke};',sandbox);
const {resetIncoming,encodePath,decodePath,collectSample,startStroke,liveStroke,endStroke}=sandbox.api;
const pts=Array.from({length:50},(_,i)=>({x:i/50,y:i/100}));
const start=(stroke)=>startStroke({stroke,...pts[0],settings:{tool:'pen',smooth:0}});
const move=(stroke,from,to)=>liveStroke({stroke,from,points:pts.slice(from,to+1)});
const end=(stroke)=>endStroke({stroke,total:49,path:encodePath(pts),compact:false,...pts.at(-1)});
const checkPath=()=>{assert(rendered.length>=50);for(let i=0;i<50;i++){assert(Math.abs(rendered[i][0]-pts[i].x)<.00002,'x '+i);assert(Math.abs(rendered[i][1]-pts[i].y)<.00002,'y '+i)}};
// A prévia avança mesmo quando um grupo se perde. O final recupera a trajetória toda.
start(1);move(1,1,10);move(1,25,40);move(1,11,24);assert.equal(rendered.at(-1)[0],pts[40].x);end(1);assert(events.includes('replace'));checkPath();
const length=rendered.length;move(1,41,49);assert.equal(rendered.length,length);
// Pacote rápido chega antes do start confiável.
resetIncoming();events=[];move(2,1,12);start(2);assert.equal(rendered.length,13);move(2,10,25);move(2,24,49);end(2);assert(!events.includes('replace'));checkPath();
// O fim confiável chega antes dos pacotes rápidos restantes: completa os pontos ausentes.
resetIncoming();events=[];start(3);move(3,1,15);end(3);checkPath();
assert(!events.includes('replace'));
// Limite de memória/pacote para rabisco muito longo.
const g={total:0,path:[pts[0]],recent:[],compact:false};
for(let i=1;i<=10000;i++)collectSample(g,{x:(i%997)/997,y:(i%127)/127});
assert(g.compact&&g.path.length<=2400&&g.recent.length<=16);assert(encodePath(g.path).length<=12800);
assert.equal(decodePath('a'.repeat(12801)),null);
assert.match(source,/maxRetransmits:0/);assert.match(source,/function publishRecent/);
console.log('OK: transmissão imediata, fora de ordem, recuperação do traço e limites de pacote.');

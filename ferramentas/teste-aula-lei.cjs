const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const path=require('node:path');
const root=path.join(__dirname,'..');
const voice=fs.readFileSync(path.join(root,'teste-voz-professor.html'),'utf8');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const cf=JSON.parse(fs.readFileSync(path.join(root,'dados/lei-seca.json'))).normas.find(x=>x.id==='cf');
const raw=cf.prova.find(a=>a.id==='art-40').texto;
const start=index.indexOf('const LEI_TEMAS_CURADOS=');
const end=index.indexOf('function leiTemaAtributo',start);
const calls=[],events=[],statuses=[];
const c=vm.createContext({law:null,session:null,embedded:true,window:{parent:{postMessage:e=>events.push(e)}},location:{origin:'local'},sendLesson:(s,p)=>calls.push(p),status:(...a)=>statuses.push(a),console});
vm.runInContext(index.slice(start,end),c);
vm.runInContext(voice.slice(voice.indexOf('function lawGroupDeviceRefs'),voice.indexOf('function announceOrderedStep')),c);
vm.runInContext(voice.slice(voice.indexOf('function normalizeFlow'),voice.indexOf('function flowAudio')),c);
vm.runInContext('function intelligentLawMethod(){return ""};const personalReviewRules="",mnemonicRules="";',c); // Prompt dependencies not relevant to state tests.
c.raw=raw;
c.law={key:'lei:cf/art-40/prova',norma:'CF',artigo:'Art. 40',kind:'lei',texto:raw.join('\n'),orderedLaw:true,explainOnStart:true,themeBlocks:vm.runInContext('leiTemasPlano({id:"cf"},{id:"art-40",texto:raw}).map(b=>({title:b.title,indices:Array.from({length:b.end-b.start},(_,i)=>b.start+i)}))',c)};
c.session={};
vm.runInContext('prepareFlow(session)',c);
let f=c.session.flow,o=f.ordered;
assert.equal(o.parts.length>=8,true);assert.deepEqual(Array.from(o.blocks.flatMap(b=>b.indices)),raw.map((_,i)=>i));
assert.ok(o.blocks.every(b=>b.indices.length<=5));
console.log('Art. 40: grupos',JSON.stringify(o.blocks.map(b=>b.indices)));
const response=(t)=>{f.turnText=t;f.turnRaw=t;f.hasAudio=true;f.closed=true;vm.runInContext('orderedDrained(session,session.flow)',c)};
const fullText=()=>o.blocks[o.index].indices.map(i=>o.deviceRefs[i].label+'. Regra essencial.').join(' ');
response(fullText());assert.equal(o.index,1);
assert.equal(o.blocks[1].indices[0],5);
response('Parágrafo dois. A regra trata dos proventos. Concluí a explicação deste artigo.');
assert.equal(o.index,1);assert.equal(f.complete,false);
assert.deepEqual(Array.from(o.pending),Array.from(o.blocks[1].indices.slice(1)));
assert.ok(calls.at(-1).includes('Parágrafo 3'));assert.ok(!calls.at(-1).includes('"referenciaFalavel":"Parágrafo 2"'));
response(o.pending.map(i=>o.deviceRefs[i].label.replace(/-([A-Z])$/,' letra $1')+'. Regra essencial.').join(' '));
assert.equal(o.index,2);assert.equal(f.complete,false);
while(o.index<o.parts.length){const before=o.index;response(fullText());assert.equal(o.index,before+1);}
assert.equal(f.complete,false);assert.equal(events.length,0);
response('Resumo, novidades e foco FCC. Concluí a explicação deste artigo.');assert.equal(f.complete,true);assert.equal(events.at(-1).status,'concluido');
console.log('OK: fala terminando no §2 não conclui artigo; lacunas são retomadas; conclusão só após último inciso.');
// Permanent transcript failure must never turn into completion.
c.session={};vm.runInContext('prepareFlow(session)',c);f=c.session.flow;o=f.ordered;
for(let j=0;j<3;j++)response('Concluí a explicação deste artigo.');
assert.equal(o.index,0);assert.equal(f.complete,false);assert.equal(f.paused,true);
console.log('OK: tentativas limitadas, lacuna permanece pendente.');
// Resume begins exactly at the selected source device.
c.law.resumeLaw={index:8,text:raw[8]};c.session={};vm.runInContext('prepareFlow(session)',c);
o=c.session.flow.ordered;assert.equal(o.blocks[o.index].indices[0],8);
console.log('OK: retomada no §4º-A sem voltar ao início.');

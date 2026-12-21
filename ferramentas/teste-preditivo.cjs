/* Teste estrutural offline. A aprovação abaixo é exclusivamente uma fixture, NÃO um parecer. */
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),h=readFileSync(path.join(root,'index.html'),'utf8');
for(const m of h.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
 if(!/\bsrc=|type=["']application\/json/.test(m[1])&&m[2].trim())new vm.Script(m[2]);
}
const w={window:{},QB:{},TEXTOS:{},ic:()=>'',srow:(_r,s)=>s.qs.length+' questões',buAutoralHistory:()=>({}),buRotularRecorte:s=>s,esc:s=>String(s)};
vm.createContext(w);vm.runInContext(readFileSync(path.join(root,'dados/simulados/dpe-am-2027-01.js'),'utf8'),w);
const source=(start,end)=>h.slice(h.indexOf(start),h.indexOf(end,h.indexOf(start)));
vm.runInContext(source("const BU_PREDITIVOS=","function buAutoralSet(")+source("function getSet(r,semRotulo","function getSetOriginal(")+source("function retomaTipo(","function save()"),w);
const run=s=>vm.runInContext(s,w);
const d=w.window.BU_PREDITIVO_DPE_2027_01;
assert.equal(d.questoes.length,60);assert.equal(new Set(d.questoes.map(q=>q.id)).size,60);
assert.deepEqual(d.questoes.reduce((a,q)=>(a[q.grupo]=(a[q.grupo]||0)+1,a),{}),{basicas:20,especificas:40});
assert.equal(run("buPreditivoValidado()"),false);
run("buPreditivoRegistrar()");
assert.equal(Object.keys(w.QB).length,0);
assert.equal(run("getSet(BU_PREDITIVO_ID)"),null);
assert.match(run("buPreditivoCard()"),/Aguardando auditoria do Claude/);
assert.doesNotMatch(run("buPreditivoCard()"),/data-go=/);
// Aprovação incompleta (fixture isolada) também deve permanecer bloqueada.
d.status='validado';d.auditoria={revisor:'Claude',parecer:'FIXTURE',data:'2026-12-20'};
assert.equal(run("buPreditivoValidado()"),false);
// Exercita o caminho de aprovação no ambiente de teste, sem gravar qualquer arquivo.
for(const q of d.questoes){
 q.status_legislativo='atualizada';
 q.revisao_cruzada={status:'aprovada',revisor:'Claude',parecer:'FIXTURE LOCAL'};
 q.x=q.o.map((o,i)=>q.x[i]||'Comentário de teste');
 q.err=q.o.map((o,i)=>i===q.a?'':o);
}
assert.equal(run("buPreditivoValidado()"),true);
run("buPreditivoRegistrar()");
assert.equal(Object.keys(w.QB).length,60);
assert.equal(Object.keys(w.TEXTOS).length,2);
assert.equal(run("getSet(BU_PREDITIVO_ID).qs.length"),60);
assert.equal(run("getSet(BU_PREDITIVO_ID).dur"),10800);
assert.equal(run("getSet(BU_PREDITIVO_ID+'/basicas').qs.length"),20);
assert.equal(run("getSet(BU_PREDITIVO_ID+'/especificas').qs.length"),40);
assert.equal(run("retomaTipo(BU_PREDITIVO_ID)"),'simulado');
assert.equal(run("getSet(BU_PREDITIVO_ID+'-erros').qs.length"),0);
assert.match(run("buPreditivoCard()"),/60 questões/);
assert.equal(d.questoes[0].txt,'dpe27-preditivo01-t1');
assert.equal(d.questoes[11].txt,'dpe27-preditivo01-t2');
console.log('OK: scripts compilam; 60 IDs e 20/40 conferidos; bloqueio e rota de simulado validados em fixture isolada.');

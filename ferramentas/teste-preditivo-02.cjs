/* Teste estrutural offline do Caderno 02. A aprovação abaixo é só uma fixture, NÃO um parecer. */
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),h=readFileSync(path.join(root,'index.html'),'utf8');
const w={window:{},QB:{},TEXTOS:{},ic:()=>'',srow:(r,s)=>'<row '+r+'>'+s.qs.length+' questões',buAutoralHistory:()=>({}),buRotularRecorte:s=>s,esc:s=>String(s)};
vm.createContext(w);
for(const f of ['dpe-am-2027-01.js','dpe-am-2027-02.js'])vm.runInContext(readFileSync(path.join(root,'dados/simulados',f),'utf8'),w);
const source=(start,end)=>h.slice(h.indexOf(start),h.indexOf(end,h.indexOf(start)));
vm.runInContext(source("const BU_PREDITIVOS=","function buAutoralSet(")+source("function getSet(r,semRotulo","function getSetOriginal(")+source("function retomaTipo(","function save()"),w);
const run=s=>vm.runInContext(s,w);
const d=w.window.BU_PREDITIVO_DPE_2027_02,cfg=run("buPredCfg('preditivo-dpe-am-2027-02')");
assert.equal(d.questoes.length,60);assert.equal(new Set(d.questoes.map(q=>q.id)).size,60);
assert.deepEqual(d.questoes.reduce((a,q)=>(a[q.grupo]=(a[q.grupo]||0)+1,a),{}),{basicas:20,especificas:40});
const mat=d.questoes.reduce((a,q)=>(a[q.m]=(a[q.m]||0)+1,a),{});assert.deepEqual(mat,JSON.parse(JSON.stringify(cfg.esperadas)));
const gab=d.questoes.reduce((a,q)=>(a[q.a]=(a[q.a]||0)+1,a),{});assert.deepEqual(gab,{0:12,1:12,2:12,3:12,4:12});
for(const q of d.questoes){
 assert.equal(q.autoria,'Claude');assert.equal(q.err[q.a],'');
 q.err.forEach((v,k)=>{if(k!==q.a)assert.ok(v&&q.o[k].includes(v),q.id+' err '+k)});
 assert.ok(q.x.every(Boolean),q.id+' x');
}
// Pendente: bloqueado, sem rota e com aviso de revisão do ChatGPT.
assert.equal(run("buPreditivoValidado(undefined,buPredCfg('preditivo-dpe-am-2027-02'))"),false);
run("buPreditivoRegistrar()");assert.ok(Object.values(w.QB).every(q=>q.preditivo!=='preditivo-dpe-am-2027-02'));
assert.equal(run("getSet('preditivo-dpe-am-2027-02')"),null);
assert.match(run("buPreditivoCard()"),/Caderno 02[\s\S]*revisão cruzada do ChatGPT/);
assert.equal(run("buPredDe('preditivo-dpe-am-2027-02-erros')"),'preditivo-dpe-am-2027-02');
// Fixture de aprovação (só em memória): libera o 02 e mantém o 01 trancado.
d.status='validado';d.auditoria={revisor:'ChatGPT',parecer:'FIXTURE',data:'2026-12-20'};
for(const q of d.questoes)q.revisao_cruzada={status:'aprovada',revisor:'ChatGPT',parecer:'FIXTURE'};
assert.equal(run("buPreditivoValidado(undefined,buPredCfg('preditivo-dpe-am-2027-02'))"),true);
run("buPreditivoRegistrar()");assert.equal(Object.values(w.QB).filter(q=>q.preditivo==='preditivo-dpe-am-2027-02').length,60);
assert.equal(run("getSet('preditivo-dpe-am-2027-02').qs.length"),60);
assert.equal(run("getSet('preditivo-dpe-am-2027-02/basicas').qs.length"),20);
assert.equal(run("getSet('preditivo-dpe-am-2027-02').predId"),'preditivo-dpe-am-2027-02');
assert.equal(run("getSet(BU_PREDITIVO_ID).qs.length"),60);
assert.equal(run("retomaTipo('preditivo-dpe-am-2027-02')"),'simulado');
console.log('OK: Caderno 02 — 60 questões, matriz 12/4/4/13/17/10, gabarito 12 por letra, err/x completos, bloqueio e liberação conferidos.');

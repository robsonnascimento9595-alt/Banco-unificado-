/* Teste estrutural offline do Caderno 02, incluindo o parecer real e fixture de revogação em memória. */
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
// Aprovação real: documento existente e metadados de todas as questões.
assert.equal(d.status,'validado');assert.equal(d.auditoria.revisor,'ChatGPT');
assert.ok(d.auditoria.data&&readFileSync(path.join(root,d.auditoria.parecer),'utf8').includes('Caderno 02 aprovado'));
assert.ok(d.questoes.every(q=>q.revisao_cruzada?.status==='aprovada'&&q.revisao_cruzada?.revisor==='ChatGPT'&&q.revisao_cruzada?.parecer));
assert.equal(run("buPreditivoValidado(undefined,buPredCfg('preditivo-dpe-am-2027-02'))"),true);
// Fixture negativa: faltar revisão de uma única questão deve bloquear o Caderno 02.
const prev=d.questoes[0].revisao_cruzada;
d.questoes[0].revisao_cruzada={status:'pendente',revisor:null,parecer:null};
assert.equal(run("buPreditivoValidado(undefined,buPredCfg('preditivo-dpe-am-2027-02'))"),false);
run("buPreditivoRegistrar()");assert.ok(Object.values(w.QB).every(q=>q.preditivo!=='preditivo-dpe-am-2027-02'));
assert.equal(run("getSet('preditivo-dpe-am-2027-02')"),null);
assert.match(run("buPreditivoCard()"),/Caderno 02[\s\S]*revisão cruzada do ChatGPT/);
assert.equal(run("buPredDe('preditivo-dpe-am-2027-02-erros')"),'preditivo-dpe-am-2027-02');
// Restaurar estado aprovado de fato (não forjar parecer).
d.questoes[0].revisao_cruzada=prev;
assert.equal(run("buPreditivoValidado(undefined,buPredCfg('preditivo-dpe-am-2027-02'))"),true);
run("buPreditivoRegistrar()");assert.equal(Object.values(w.QB).filter(q=>q.preditivo==='preditivo-dpe-am-2027-02').length,60);
assert.equal(run("getSet('preditivo-dpe-am-2027-02').qs.length"),60);
assert.equal(run("getSet('preditivo-dpe-am-2027-02/basicas').qs.length"),20);
assert.equal(run("getSet('preditivo-dpe-am-2027-02').predId"),'preditivo-dpe-am-2027-02');
assert.equal(run("getSet(BU_PREDITIVO_ID).qs.length"),60);
assert.equal(run("retomaTipo('preditivo-dpe-am-2027-02')"),'simulado');
assert.equal(run("getSet('preditivo-dpe-am-2027-02/especificas').qs.length"),40);
assert.equal(run("getSet('preditivo-dpe-am-2027-02').dur"),10800);
assert.equal(run("getSet('preditivo-dpe-am-2027-02-erros').qs.length"),0);
assert.equal(Object.values(w.QB).filter(q=>q.preditivo==='preditivo-dpe-am-2027-01').length,60);
const c=readFileSync(path.join(root,'auditoria/simulados/dpe-am-2027-02/DPE_AM_2027_Simulado_Preditivo_02.md'),'utf8');
const g=readFileSync(path.join(root,'auditoria/simulados/dpe-am-2027-02/DPE_AM_2027_Gabarito_Comentado_02.md'),'utf8');
let longest=0;
for(const q of d.questoes){
 const label=String(q.num).padStart(2,'0'),lengths=q.o.map(o=>o.length),second=Math.max(...lengths.filter((_,i)=>i!==q.a));
 if(lengths[q.a]>=second)longest++;
 assert.ok(lengths[q.a]<second*1.08,'Correta ≥8% mais longa Q'+label);
 assert.ok(c.includes('**'+label+'.** '+q.e),'Enunciado MD '+label);
 q.o.forEach((o,i)=>assert.ok(c.includes('('+'ABCDE'[i]+') '+o),'Alternativa MD '+label));
 assert.ok(g.includes('**'+label+'. '+'ABCDE'[q.a]+' —'),'Gabarito MD '+label);
 q.x.forEach(x=>assert.ok(g.includes(x),'Comentário MD '+label));
 assert.ok(q.s&&q.fundamentacao_legal&&q.data_ultima_revisao&&q.historico_revisoes.length>=2&&Array.isArray(q.fontes_de_revisao),'Campos '+label);
}
assert.ok(longest<=12,'Correta mais longa em '+longest+' questões');
console.log('OK: qualidade, Markdown sincronizado, correta mais longa (empates incluídos) '+longest+'/60.');
console.log('OK: Caderno 02 — 60 questões, matriz 12/4/4/13/17/10, gabarito 12 por letra, err/x completos, bloqueio e liberação conferidos.');

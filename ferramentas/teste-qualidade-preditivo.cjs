/* Checagem estrutural e de estilo; não certifica conteúdo nem parecer. */
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict'), path=require('node:path');
const root=path.join(__dirname,'..'), w={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'dados/simulados/dpe-am-2027-01.js'),'utf8'),w);
const d=w.window.BU_PREDITIVO_DPE_2027_01, qs=d.questoes;
assert.equal(qs.length,60);
assert.equal(new Set(qs.map(q=>q.id)).size,60);
const counts=[0,0,0,0,0];
let longest=0, strict=0;
const c=fs.readFileSync(path.join(root,'auditoria/simulados/dpe-am-2027-01/DPE_AM_2027_Simulado_Preditivo_01.md'),'utf8');
const g=fs.readFileSync(path.join(root,'auditoria/simulados/dpe-am-2027-01/DPE_AM_2027_Gabarito_Comentado_01.md'),'utf8');
for(const q of qs){
 assert.equal(q.o.length,5); assert.equal(new Set(q.o).size,5);
 assert.equal(q.x.length,5); assert.ok(q.x.every(x=>x.trim()));
 assert.equal(q.err.length,5); assert.equal(q.err[q.a],'');
 q.err.forEach((e,i)=>{if(i!==q.a)assert.ok(e && ((e==='*' && q.num===60)||q.o[i].includes(e)), 'err inválido Q'+q.num+' '+i)});
 assert.ok(q.s&&q.fundamentacao_legal&&q.data_ultima_revisao&&Array.isArray(q.fontes_de_revisao)&&q.historico_revisoes.length);
 assert.ok(['atualizada','nao_se_aplica'].includes(q.status_legislativo));
 counts[q.a]++; const ls=q.o.map(o=>o.length);
 if(ls[q.a]===Math.max(...ls))longest++;
 if(ls.every((l,i)=>i===q.a||ls[q.a]>l))strict++;
 const label=String(q.num).padStart(2,'0');
 assert.ok(c.includes('**'+label+'.** '+q.e),'Enunciado MD Q'+q.num);
 q.o.forEach((o,i)=>assert.ok(c.includes('('+ 'ABCDE'[i] +') '+o),'Alternativa MD Q'+q.num));
 assert.ok(g.includes('**'+label+'. '+ 'ABCDE'[q.a]+' —'));
 q.x.forEach(x=>assert.ok(g.includes(x),'Comentário MD Q'+q.num));
}
assert.deepEqual(counts,[12,12,12,12,12]);assert.ok(longest<=12,'Correta mais longa em '+longest+' questões');
console.log('OK: 60 questões, 300 comentários, 240 destaques, 12 por letra, Markdown sincronizados; correta mais longa (empates incluídos): '+longest+'/60; estrita: '+strict+'/60.');

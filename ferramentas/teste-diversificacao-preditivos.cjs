// Teste estrutural de regressão para os cadernos 03–08.
// Não equivale a auditoria de conteúdo nem autoriza a liberação.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),ctx={window:{}},qs=[];
const parecer=fs.readFileSync(path.join(root,'auditoria/simulados/PARECER-CLAUDE-FINAL-03-08.md'),'utf8');
for(let i=3;i<=8;i++){
 const n=String(i).padStart(2,'0');
 vm.runInNewContext(fs.readFileSync(path.join(root,'dados/simulados/dpe-am-2027-'+n+'.js'),'utf8'),ctx);
 const d=ctx.window['BU_PREDITIVO_DPE_2027_'+n],segment=parecer.split('**Caderno '+n+'**')[1].split(/\n\n/)[0];
 const expected=Array.from(segment.matchAll(/\b\d{2} ([A-E])\b/g),m=>m[1]).join('');
 assert.equal(expected.length,60);
 assert.equal(d.questoes.map(q=>'ABCDE'[q.a]).join(''),expected,'gabarito alterado no caderno '+n);
 assert.equal(d.questoes.length,60);
 assert.equal(d.status,'validado');
 assert.equal(d.auditoria.versao_final_pendente,false);
 assert.equal(d.auditoria.conferencia_final.status,'aprovada');
 if(i>=5)assert.equal(d.questoes[59].m,'Direito Administrativo');
 for(const q of d.questoes){
  assert.equal(q.revisao_cruzada.status,'aprovada');
  assert.equal(q.revisao_cruzada.revisor,'Claude');
  assert.ok(q.revisao_cruzada.parecer_anterior.endsWith('PARECER-CLAUDE-FINAL-03-08.md'));
  assert.ok(q.x.every(x=>x.trim()));
  qs.push(q);
 }
}
const norm=s=>s.trim().toLowerCase().replace(/[.,;:]+$/,'').replace(/\s+/g,' ');
const options=qs.map(q=>new Set(q.o.map(norm)));
for(let i=0;i<qs.length;i++)for(let j=i+1;j<qs.length;j++){
 const matches=[...options[i]].filter(o=>options[j].has(o)).length;
 assert.ok(matches<4,qs[i].id+' / '+qs[j].id+' compartilham '+matches+' alternativas');
}
console.log('OK: 360 gabaritos iguais ao parecer, 4 disciplinas corrigidas e nenhuma dupla com quatro alternativas em comum; revisão independente final documentada.');

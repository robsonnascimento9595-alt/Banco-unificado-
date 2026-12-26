/* Teste de estrutura, liberação documentada e barreira de regressão; não certifica conteúdo. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),ctx={window:{},TEXTOS:{},QB:{},ic:()=>' ',esc:s=>s,srow:(r,s)=>'<b>DISPONÍVEL '+s.title+'</b>'};
const ini=html.indexOf('const BU_PREDITIVOS=['),fim=html.indexOf('const BU_GRUPOS_DPE=',ini);
assert.ok(ini>=0&&fim>ini); vm.runInNewContext(html.slice(ini,fim),ctx);
const seen=new Set(),sigs=new Set(),letters='ABCDE';
const final='auditoria/simulados/PARECER-CHATGPT-LIBERACAO-03-08.md',claude='auditoria/simulados/PARECER-CLAUDE-REVALIDACAO-03-08.md';
const finalText=fs.readFileSync(path.join(root,final),'utf8');
const esperadasFinal={"dpe27-preditivo04-055":"C","dpe27-preditivo05-042":"D","dpe27-preditivo05-045":"D","dpe27-preditivo05-057":"D","dpe27-preditivo06-045":"E","dpe27-preditivo07-040":"A","dpe27-preditivo08-041":"B"};
let confirmadas=0;
for(let n=1;n<=8;n++){
 const s=String(n).padStart(2,'0'),p='dpe-am-2027-'+s,k='BU_PREDITIVO_DPE_2027_'+s;
 vm.runInNewContext(fs.readFileSync(path.join(root,'dados/simulados/'+p+'.js'),'utf8'),ctx);
 const d=ctx.window[k],cfg=ctx.buPredCfg(d.id);assert.ok(cfg);assert.equal(d.questoes.length,60);assert.equal(d.dur,10800);
 const counts=[0,0,0,0,0],mat={};let max=0;for(const [i,q] of d.questoes.entries()){
 assert.ok(!seen.has(q.id));seen.add(q.id);assert.equal(q.num,i+1);assert.equal(q.grupo,i<20?'basicas':'especificas');
 assert.equal(q.o.length,5);assert.equal(new Set(q.o).size,5);assert.equal(q.x.length,5);assert.equal(q.err.length,5);
 assert.ok(q.x.every(v=>v.trim()));assert.equal(q.err[q.a],'');q.err.forEach((v,j)=>{if(j!==q.a)assert.ok(v&&(v==='*'||q.o[j].includes(v)));});
 assert.ok(q.fundamentacao_legal);if(q.txt)assert.ok(d.textos[q.txt]?.t);
 mat[q.m]=(mat[q.m]||0)+1;counts[q.a]++;
 const sig=q.e+'|'+[...q.o].sort().join('|');assert.ok(!sigs.has(sig));sigs.add(sig);
 if(n>=3){assert.equal(q.revisao_cruzada.status,'aprovada');assert.equal(q.revisao_cruzada.revisor,'Claude');assert.equal(q.revisao_cruzada.parecer,claude);if(esperadasFinal[q.id]){const rev=q.revisao_cruzada.conferencia_final;assert.equal(rev.status,'aprovada');assert.equal(rev.revisor,'ChatGPT');assert.equal(rev.parecer,final);assert.equal(rev.resposta_independente,esperadasFinal[q.id]);assert.equal(letters[q.a],rev.resposta_independente);assert.ok(finalText.includes(q.id));confirmadas++;}else assert.equal(q.revisao_cruzada.conferencia_final,undefined);assert.equal(q.origem,'autoral');assert.equal(q.autoria,'ChatGPT');assert.equal(q.corte_legislativo,'2026-10-30');assert.ok(['atualizada','nao_se_aplica'].includes(q.status_legislativo));
 const lens=q.o.map(o=>o.length);if(lens[q.a]===Math.max(...lens))max++;assert.ok(lens[q.a]<=1.08*Math.max(...lens.filter((_,j)=>j!==q.a)));
 const dir=path.join(root,'auditoria/simulados',p),c=fs.readFileSync(path.join(dir,'DPE_AM_2027_Simulado_Preditivo_'+s+'.md'),'utf8'),g=fs.readFileSync(path.join(dir,'DPE_AM_2027_Gabarito_Comentado_'+s+'.md'),'utf8');
 assert.ok(c.includes('**'+String(q.num).padStart(2,'0')+'.** '+q.e)); q.o.forEach((o,j)=>assert.ok(c.includes('('+letters[j]+') '+o)));assert.ok(g.includes('**'+String(q.num).padStart(2,'0')+'. '+letters[q.a]+' —'));q.x.forEach(x=>assert.ok(g.includes(x)));
 assert.ok(!c.includes('Correta:'));
 }}
 assert.deepEqual(JSON.parse(JSON.stringify(mat)),JSON.parse(JSON.stringify(cfg.esperadas)));
 if(n<=2){assert.ok(ctx.buPreditivoValidado(d,cfg));}else{assert.deepEqual(counts,[12,12,12,12,12]);assert.ok(max<=12);assert.equal(d.status,'validado');assert.equal(d.auditoria.revisor,'Claude');assert.equal(d.auditoria.parecer,claude);assert.equal(d.auditoria.versao_final_pendente,false);assert.equal(d.auditoria.conferencia_final.parecer,final);assert.equal(d.auditoria.conferencia_final.revisor,'ChatGPT');assert.equal(d.auditoria.conferencia_final.status,'aprovada');assert.ok(!cfg.pendente);assert.ok(html.includes('<script src="dados/simulados/'+p+'.js'));assert.equal(ctx.buPreditivoValidado(d,cfg),true);
 // Uma questão sem revisão, ou a retirada do parecer final, deve impedir o acesso.
 const rev=d.questoes[0].revisao_cruzada;d.questoes[0].revisao_cruzada={status:'pendente'};assert.equal(ctx.buPreditivoValidado(d,cfg),false);assert.equal(ctx.buPreditivoSet(cfg.id),null);d.questoes[0].revisao_cruzada=rev;
 const fin=d.auditoria.conferencia_final;delete d.auditoria.conferencia_final;assert.equal(ctx.buPreditivoValidado(d,cfg),false);d.auditoria.conferencia_final=fin;
 if(fin.questoes.length){const q=d.questoes.find(q=>q.id===fin.questoes[0]);const conf=q.revisao_cruzada.conferencia_final;delete q.revisao_cruzada.conferencia_final;assert.equal(ctx.buPreditivoValidado(d,cfg),false);q.revisao_cruzada.conferencia_final=conf;}
 assert.equal(ctx.buPreditivoValidado(d,cfg),true);}
}
assert.equal(confirmadas,7);ctx.buPreditivoRegistrar();assert.equal(Object.keys(ctx.QB).length,480);const cards=ctx.buPreditivoCard();for(let n=1;n<=8;n++){const s=String(n).padStart(2,'0'),id='preditivo-dpe-am-2027-'+s;assert.ok(cards.includes('Caderno '+s));const set=ctx.buPreditivoSet(id);assert.equal(set.qs.length,60);assert.equal(set.dur,10800);assert.equal(set.qs.filter(q=>ctx.QB[q].grupo==='basicas').length,20);assert.equal(set.qs.filter(q=>ctx.QB[q].grupo==='especificas').length,40);}assert.equal((cards.match(/DISPONÍVEL/g)||[]).length,8);assert.equal((cards.match(/Aguardando auditoria do Claude/g)||[]).length,0);
console.log('OK: 480 IDs distintos, 8 cadernos liberados, 7 conferências finais verificadas, bloqueio em regressão e Markdown/matrizes/gabaritos sincronizados.');

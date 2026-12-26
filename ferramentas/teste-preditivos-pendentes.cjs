/* Teste de estrutura e barreira de liberação; não certifica conteúdo. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),ctx={window:{},TEXTOS:{},QB:{},ic:()=>' ',esc:s=>s,srow:()=>'<b>DISPONÍVEL</b>'};
const ini=html.indexOf('const BU_PREDITIVOS=['),fim=html.indexOf('const BU_GRUPOS_DPE=',ini);
assert.ok(ini>=0&&fim>ini); vm.runInNewContext(html.slice(ini,fim),ctx);
const seen=new Set(),sigs=new Set(),letters='ABCDE';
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
 if(n>=3){assert.equal(q.revisao_cruzada.status,'pendente');assert.equal(q.revisao_cruzada.revisor,null);assert.equal(q.origem,'autoral');assert.equal(q.autoria,'ChatGPT');assert.equal(q.corte_legislativo,'2026-10-30');
 const lens=q.o.map(o=>o.length);if(lens[q.a]===Math.max(...lens))max++;assert.ok(lens[q.a]<=1.08*Math.max(...lens.filter((_,j)=>j!==q.a)));
 const dir=path.join(root,'auditoria/simulados',p),c=fs.readFileSync(path.join(dir,'DPE_AM_2027_Simulado_Preditivo_'+s+'.md'),'utf8'),g=fs.readFileSync(path.join(dir,'DPE_AM_2027_Gabarito_Comentado_'+s+'.md'),'utf8');
 assert.ok(c.includes('**'+String(q.num).padStart(2,'0')+'.** '+q.e)); q.o.forEach((o,j)=>assert.ok(c.includes('('+letters[j]+') '+o)));assert.ok(g.includes('**'+String(q.num).padStart(2,'0')+'. '+letters[q.a]+' —'));q.x.forEach(x=>assert.ok(g.includes(x)));
 assert.ok(!c.includes('Correta:'));
 }}
 assert.deepEqual(JSON.parse(JSON.stringify(mat)),JSON.parse(JSON.stringify(cfg.esperadas)));
 if(n<=2){assert.ok(ctx.buPreditivoValidado(d,cfg));}else{assert.deepEqual(counts,[12,12,12,12,12]);assert.ok(max<=12);assert.equal(d.status,'pendente_auditoria');assert.equal(d.auditoria.revisor,null);assert.ok(cfg.pendente);assert.equal(ctx.buPreditivoValidado(d,cfg),false);assert.ok(!html.includes('<script src="dados/simulados/'+p+'.js'));delete ctx.window[k];}
}
ctx.buPreditivoRegistrar();assert.equal(Object.keys(ctx.QB).length,120);const cards=ctx.buPreditivoCard();for(let n=3;n<=8;n++)assert.ok(cards.includes('Caderno '+String(n).padStart(2,'0')));assert.equal((cards.match(/Aguardando auditoria do Claude/g)||[]).length,6);
console.log('OK: 480 IDs distintos, 120 validadas preservadas, 360 novas bloqueadas, 6 cadernos cegos e respectivos gabaritos sincronizados; matrizes e distribuição conferidas.');

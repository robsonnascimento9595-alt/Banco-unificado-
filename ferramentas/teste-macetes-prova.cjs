/* Teste sem rede: não altera o banco, nem usa dados do aluno. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),M=require('../macetes-prova.js');
const q={id:'swot',m:'Administração Pública',t:'Planejamento',e:'Diagnóstico do ambiente externo pela SWOT',o:['A','Oportunidades e ameaças','C','D','E'],a:1,status_legislativo:'nao_se_aplica'};
assert.equal(M.html(q,false),'');
assert.equal(M.html({...q,status_legislativo:'pendente_revisao'},true),'');
assert.equal(M.html({...q,anulada:true},true),'');
assert.equal(M.html({...q,a:null},true),'');
const s=M.html(q,true,'Fundamento <script>teste</script>');
assert.doesNotMatch(s,/Atenção na prova:|Por que está correta\?/);
assert.equal((s.match(/class="bu-macete-prova"/g)||[]).length,1);
assert.match(M.html(q,true,'x'.repeat(330)),/<details class="bu-macete-fund">/);
assert.match(s,/OA — O AR vem de fora/);assert.match(s,/FF — Ficam Fechadas dentro de casa/);assert.match(s,/bu-macete-separador/);assert.match(s,/&lt;script&gt;/);assert.doesNotMatch(s,/<script>/);
const interno={...q,e:'SWOT: identifique o ambiente interno',o:['A','Forças e fraquezas','C','D','E']};
assert.ok(M.html(interno,true).indexOf('Ambiente interno')<M.html(interno,true).indexOf('Ambiente externo'));
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.match(index,/macetes-prova\.js\?v=4/);
assert.match(index,/shown&&k===q\.a\?\(window\.BUMacetesProva\?\.html/);
assert.match(index,/border-top:1px dashed/);
assert.match(index,/<details class="bu-comentarios-extra"><summary>Ver explicação completa/);
assert.doesNotMatch(index,/<b>Resumo da correção:<\/b>/);
const worker=fs.readFileSync(path.join(root,'lei-offline.js'),'utf8');assert.match(worker,/'macetes-prova\.js'/);assert.match(worker,/'macetes-prova\.js\?v=4'/);
for(const m of index.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(/src=|type=["']application\/json/i.test(m[1]))continue;new vm.Script(m[2]);}
const bank=JSON.parse(fs.readFileSync(path.join(root,'dados/banco.json'),'utf8'));
const all=[...bank.questoes];
for(const f of fs.readdirSync(path.join(root,'dados/simulados')).filter(f=>f.endsWith('.js'))){
 const context={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'dados/simulados',f),'utf8'),context);
 for(const value of Object.values(context.window))if(Array.isArray(value?.questoes))all.push(...value.questoes);
}
const cf={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'dados/cf-autoral.js'),'utf8'),cf);
const cfdata=cf.window.BU_CF_AUTORAL_DATA;
for(const item of cfdata.questions||[]){const b=cfdata.blocks[item.b];all.push({...item,m:b?.disciplina||'Direito Constitucional',t:b?.name});}
const hersey={...q,m:'Gestão de Pessoas',t:'Geral',e:'De acordo com Hersey e Blanchard, seguidores com níveis muito baixos de maturidade exigem qual estilo?',o:['Delegar','Dar ordens','Participar','Persuadir','Aconselhar']};
assert.equal(M.objective(hersey,false),null);
assert.equal(M.objectiveHTML(hersey,false),'');
assert.match(M.objectiveHTML(hersey,true),/O que a banca quer.*Associar a maturidade/);
assert.match(M.html(hersey,true,'Maturidade muito baixa exige maior direção.'),/Por quê\?.*Macete:.*Menos maturidade/);
assert.equal(M.objectiveHTML({...hersey,status_legislativo:'pendente_revisao'},true),'');
assert.equal(M.objectiveHTML({...hersey,anulada:true},true),'');
assert.doesNotMatch(M.objectiveHTML({...hersey,objetivo:'Aplicar <script>teste</script> ao caso.'},true),/<script>/);
assert.match(index,/shown\?\(window\.BUMacetesProva\?\.objectiveHTML\(q,true\)/);
assert.ok(index.indexOf('objectiveHTML(q,true)')>index.indexOf('stemHTML(q)}</div><canvas id="ink"'));
assert.match(s,/<details class="bu-macete-comparacoes">/);
const casePhoto=all.find(item=>item.id==='dpe27-preditivo08-048');
assert.ok(casePhoto);
assert.match(M.objective(casePhoto,true).text,/responsabilidade civil.*direito de regresso/);
const coverage={editorial:0,conceito:0,comando:0,assunto:0,geral:0,oculta:0};
const count={associacao:0,estrategia:0,oculta:0},official={associacao:0,estrategia:0,oculta:0};
for(const [i,item] of all.entries()){
 const old=JSON.stringify(item),result=M.get(item,true);
 const kind=result?.kind||'oculta';count[kind]++;if(i<bank.questoes.length)official[kind]++;
 assert.equal(M.html(item,false),'');
 assert.equal(M.objectiveHTML(item,false),'','intenção não pode aparecer antes da correção');
 const goal=M.objective(item,true);
 coverage[goal?.kind||'oculta']++;
 if(result){assert.ok(goal?.text, 'sem objetivo '+item.id);assert.ok(goal.text.length<=160,'objetivo longo '+item.id);assert.match(M.objectiveHTML(item,true),/O que a banca quer/);}
 else assert.equal(M.objectiveHTML(item,true),'');
 if(result?.kind==='associacao')assert.ok(M.html(item,true).includes('bu-macete-prova'));
 if(result?.kind==='estrategia'){assert.equal(M.html(item,true),'');assert.match(M.html(item,true,'Fundamento específico.'),/Fundamento específico/);}
 assert.equal(JSON.stringify(item),old,'não pode modificar a questão');
}
console.log(JSON.stringify({regras:M.rules.length,oficiais:official,total:count,objetivos:coverage},null,2));
assert.equal(coverage.geral,0,'objetivos genéricos precisam de revisão editorial');
console.log('OK: ocultação, HTML seguro, separadores, ordenação SWOT, sintaxe do app e imutabilidade das questões.');

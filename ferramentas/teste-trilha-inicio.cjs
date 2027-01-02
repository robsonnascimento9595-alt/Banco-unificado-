// Regressão da trilha de teoria com catálogo real, registros antigos e rotas preservadas.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const between=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i+1);assert(i>=0&&j>i,a);return html.slice(i,j)};
const initial={gpodc:{round:3,artigosLidos:{x:true}},gpess:{lido:true,primeiraPassagem:true},gorc:{lido:true},gproc:{lido:true},cf1:{lido:true}};
const watches={'principal:planejamento':1,'principal:modelos':'leitura','principal:governanca':1,'principal:qualidade':1,'principal:materiais-patrimonio':1,'principal:licitacoes':1};
const log=[{q:'q1',ok:0},{q:'q1',ok:1},{q:'q2',ok:0},{q:'unknown',ok:1}];
const data=new Map([['bu3-trilha-dpe-v1',initial],['bu3-vtrilhaDone',watches],['bu3-log',log],['bu3-st-unrelated',{sent:{q:2}}]]);
const ctx=vm.createContext({P:'bu3-',LS:{get:(k,d)=>data.has(k)?structuredClone(data.get(k)):d,set:(k,v)=>(data.set(k,structuredClone(v)),true)},window:{},esc:String,ic:()=>'',buAutoralLink:()=>'',buEscadaDetalhe:()=>'',buTreinoAlvoHTML:()=>'',buTrilhaLabel:b=>b[1],buAutoralTotal:()=>0,buEditalSeletor:()=>'',buPredDistribuicao:()=>'',buEscadaStatus:()=>'',buEscadaNum:n=>n,buEscadaInfo:()=>({cota:1}),buEscadaMeta:()=>({n:5}),buPilotStats:()=>({complete:false}),score:()=>({n:2,done:0,st:{}}),
 QB:{q1:{id:'q1',m:'Administração Pública',prova:'p',a:0},q2:{id:'q2',m:'Administração Pública',prova:'p',a:1}},QL:[],PROVAS:{p:{banca:'FCC'}},DPE_AM_IDS:{legislacao:[],institucionais:[]},BU_TREINO_BLOCOS:[],simOk:q=>!!q,noEscopo:()=>true,
 buGuideStep:()=>null,document:{querySelectorAll:()=>[]},buTrilhaSet:r=>({qs:r.includes('gpodc')?['q1','q2']:r.includes('gmod')?['q1']:[]})});
vm.runInContext([
 between('const DPE_DEPENDENCIA_EXTERNA =','function questaoDpeAm('),
 between('const BU_TRILHA=[','/* Prioridade DPE-AM:'),
 between('const BU_PRIORIDADE_DPE=','/* Mapa oficial da prova:'),
 between('const BU_EDITAL_GRUPOS=','const BU_EDITAL_LEIS='),
 between('function buPrioridadeDetalhe(','const buTrilhaBlocos='),
 'const DPE_AM_EDITAL="https://example.invalid/edital";',
 between('const BU_CICLO_SEMANAS=[','function buCicloLeiRota'),
 between('function buGuideFind(','// Only the current cycle task'),
 between('function buEscadaSteps(','function buEscadaHTML('),
 between('let buHomeStatusCache=','function buCicloRegistrarPassagem('),
 between('function buTheorySetManual(','/* Leitura orientada'),
 between('function buCicloFila(','function buCicloResumo('),
 between('function buTheoryCycles(','function buCicloHomeHTML('),
 'function vidStudyDone(){return LS.get(P+"vtrilhaDone",{})}'
].join('\n'),ctx);
const evaluate=code=>vm.runInContext(code,ctx),cycles=()=>evaluate('buTheoryCycles(buCicloFila())'),markup=()=>evaluate('buTheoryCyclesHTML(buCicloFila())');
assert.equal(cycles().length,6);
assert.deepEqual(Array.from(cycles(),c=>c.g.id),['gest','inst','port','jur','cf','adm']);
assert.equal(cycles().reduce((n,c)=>n+c.total,0),50);
assert.equal(cycles()[0].total,7);assert.equal(cycles()[0].done,6);assert.equal(cycles()[0].pct,86);assert.equal(cycles()[0].next.b[0],'gmat');
assert.equal(evaluate('buTheoryRead(buGuideFind("adlic1").b,{})'),false,'vídeo compartilhado não conclui lei');
assert.equal(evaluate('buTheoryRead(buGuideFind("gmat").b,{})'),false,'vídeo parcial não conclui patrimônio');
assert.equal(evaluate('buTheoryRead(buGuideFind("gpodc").b,{lido:false})'),false,'desfazer explícito tem prioridade');
assert.equal(evaluate('buTheoryRead(buGuideFind("gpess").b,{},{"principal:lideranca":"leitura","principal:desempenho":"leitura","principal:cultura":"leitura"})'),true);
const first=markup();assert.match(first,/data-theory-cycle="gest" open/);assert.equal((first.match(/data-theory-cycle="[^"]+" open/g)||[]).length,1);
assert.match(first,/data-go="ciclo-q-gest"[^>]*>\[Q 2\]/);
assert.match(first,/data-theory-step="gmat" open/);assert.match(first,/2\/2 questões FCC distintas · 1 acertos \(50%\)/);
assert.deepEqual(data.get('bu3-trilha-dpe-v1'),initial,'renderização sem gravação');
assert(evaluate('buTheorySetManual("gmat",true)'));
assert.equal(cycles()[0].pct,100);const after=markup();assert.match(after,/theory-complete"[^>]+data-theory-cycle="gest">/);assert.match(after,/data-theory-cycle="inst" open/);
assert(evaluate('buTheorySetManual("gmat",false)'));assert.match(markup(),/data-theory-cycle="gest" open/);
assert(evaluate('buTheorySetManual("gpodc",true)'));assert.equal(data.get('bu3-trilha-dpe-v1').gpodc.round,3);assert.deepEqual(data.get('bu3-trilha-dpe-v1').gpodc.artigosLidos,{x:true});
assert.deepEqual(data.get('bu3-vtrilhaDone'),watches);assert.deepEqual(data.get('bu3-log'),log);assert.deepEqual(data.get('bu3-st-unrelated'),{sent:{q:2}});
assert.match(html,/buOledTrailHTML\(oledRows,buOledFilter\)/);
const oled=filter=>evaluate('buOledTrailHTML(buCicloFila(),'+JSON.stringify(filter)+',undefined,undefined,["q1"])');
const all=oled('all');assert.match(all,/Banco Unificado/);assert.match(all,/data-theory-cycle="gest" open/);assert.equal((all.match(/data-theory-cycle="[^"]+" open/g)||[]).length,1);
assert.match(all,/data-go="ciclo-q-gest"[^>]*>\[Q 2\]/);
assert.match(all,/Teoria: 86% · Questões: 2\/2 \(50% acerto\)/);assert.match(all,/FCC: 50%/);assert.match(all,/Revisar hoje/);
assert.match(all,/Materiais e patrimônio.*?high">Alta/);assert.match(all,/Processos e estrutura.*?high">Alta/);assert.match(all,/Pessoas, cultura e liderança.*?high">Alta/);
assert.match(all,/data-theory-step="gmat"[\s\S]*?unknown"[^>]*>—/);
assert.match(all,/bu-oled-cycle-number">Ciclo 1/);assert.match(all,/bu-oled-cycle-number">Ciclo 6/);
assert.match(all,/Resumo da prova · DPE-AM/);assert.match(all,/Estimativa FCC/);assert.match(all,/Peso/);assert.match(all,/Est. FCC/);
assert.equal(evaluate('buOledIncidence(buTheoryCycles(buCicloFila())[0]).total'),2);
assert.equal(evaluate('buOledIncidence(buTheoryCycles(buCicloFila())[0]).byTopic.get("gpodc").estimate'),8.25);
assert.equal(evaluate('buOledIncidence(buTheoryCycles(buCicloFila())[0]).byTopic.get("gmat").estimate'),null);
assert.match(oled('review'),/data-theory-step="gpodc"/);assert.doesNotMatch(oled('review'),/data-theory-step="gmat"/);assert.match(oled('wrong'),/trilha-erros-gpodc/);
assert.match(oled('confirm'),/data-theory-step="gmat"/);assert.doesNotMatch(oled('confirm'),/data-theory-step="gpodc"/);
assert.match(evaluate('buOledFooter(buCicloFila())'),/Próxima sessão: Materiais e patrimônio/);
assert.deepEqual(data.get('bu3-log'),log);assert.deepEqual(data.get('bu3-vtrilhaDone'),watches);
assert.match(html,/buTheoryCyclesHTML\(buCicloFila\(\),'plan'\)/);
assert.match(between('function buHubMaterialPage','function buMaterialPage('),/Math.round\(100\*read\/total\)/);
console.log('OK: seis ciclos por matéria, 50 tópicos, 86% → 100%, avanço e retorno, vídeos parciais e lei, leitura, deduplicação e preservação do histórico.');

// Acervo real: a mesma seleção usada no botão e na rota, incluindo os cadernos Skydive e de revisão.
const real=vm.createContext({window:{},bank:JSON.parse(fs.readFileSync(path.join(root,'dados/banco.json'),'utf8')),
 P:'bu3-',LS:{get:(k,d)=>d},esc:String,ic:()=>''});
for(const file of ['cf-autoral.js',...fs.readdirSync(path.join(root,'dados/simulados')).filter(f=>f.endsWith('.js')).map(f=>'simulados/'+f)]){
 vm.runInContext(fs.readFileSync(path.join(root,'dados',file),'utf8'),real);
}
vm.runInContext([
 between('const norm=','const pad2='),
 between('const PROVAS={},QL=[],QB={}','const estudoSoLidos='),
 between('const fpOf=','/* atualizações do GitHub'),
 between('function buAutoralRegister(){','const BU_GRUPOS_DPE='),
 between('function gab(q){','const BU_GAB_ADAPTADO='),
 html.match(/const DPE_AM_IDS = \{[\s\S]*?\n\};/)[0],
 between('const BU_TRILHA=[','/* Prioridade DPE-AM:'),
 between('const buTrilhaBlocos=','/* Escada: cotas'),
 between('const BU_CYCLE_SUBJECTS=','function buTheoryCyclesHTML('),
 'bank.provas.filter(isReal).forEach(p=>PROVAS[p.id]=p);bank.questoes.forEach(addQ);buAutoralRegister();buPreditivoRegistrar();buTreinoBlocosRegistrar();'
].join('\n'),real);
const integrated=vm.runInContext(`(()=>{
 const coverage={},all=new Set();
 for(const g of BU_TRILHA){
   const rows=g.blocos.map(b=>({x:{set:buTrilhaSet('trilha-q-'+b[0])}}));
   const set=buCycleQuestionsSet('ciclo-q-'+g.id),ids=set.qs,btn=buCycleQuestionsButton({g,rows});
   if(!btn.includes('[Q '+ids.length+']')||!btn.includes('data-go="ciclo-q-'+g.id+'"'))throw Error('Contador '+g.id);
   if(ids.length!==new Set(ids).size)throw Error('Duplicadas '+g.id);
   for(const id of rows.flatMap(o=>o.x.set.qs))if(!ids.includes(id))throw Error('Perda em '+g.id+': '+id);
   const author=ids.filter(id=>QB[id].origem==='autoral');
   if(!author.length||author.length===ids.length)throw Error('Origem ausente '+g.id);
   for(const id of ids){
     const q=QB[id];all.add(id);
     if(!simOk(q)||q.anulada||q.origem==='autoral'&&q.revisao_cruzada?.status!=='aprovada')throw Error('Questão bloqueada '+id);
   }
   coverage[g.id]={total:ids.length,autorais:author.length};
 }
 for(const id of buPreditivoSet('preditivo-skydive-02').qs)if(!all.has(id))throw Error('Skydive ausente: '+id);
 for(const q of Object.values(QB)){
   if(q.origem==='autoral'&&q.revisao_cruzada?.status!=='aprovada'&&all.has(q.id))throw Error('Autoral ainda pendente '+q.id);
 }
 // Um novo registro aprovado deve entrar automaticamente no ciclo, nunca duplicar IDs.
 const q=Object.values(QB).find(q=>q.autoria==='Skydive'&&q.m==='Língua Portuguesa');
 const before=buCycleQuestionsSet('ciclo-q-port').qs.length;
 QB[q.id+'-novoteste']={...q,id:q.id+'-novoteste'};
 if(buCycleQuestionsSet('ciclo-q-port').qs.length!==before+1)throw Error('Novas questões não incorporadas');
 QB[q.id+'-novoteste'].status_legislativo='pendente_revisao';
 if(buCycleQuestionsSet('ciclo-q-port').qs.length!==before)throw Error('Bloqueio não respeitado');
 return coverage;
})()`,real);
console.log('OK: bateria integral do acervo real por ciclo, incluindo Skydive 02 e exclusão de pendências:',JSON.stringify(integrated));


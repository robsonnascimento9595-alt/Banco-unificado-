// Regressão da trilha de teoria com catálogo real, registros antigos e rotas preservadas.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const between=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i+1);assert(i>=0&&j>i,a);return html.slice(i,j)};
const initial={gpodc:{round:3,artigosLidos:{x:true}},gpess:{lido:true,primeiraPassagem:true},gorc:{lido:true},gproc:{lido:true},cf1:{lido:true}};
const watches={'principal:planejamento':1,'principal:modelos':'leitura','principal:governanca':1,'principal:qualidade':1,'principal:materiais-patrimonio':1,'principal:licitacoes':1};
const log=[{q:'q1',ok:0},{q:'q1',ok:1},{q:'q2',ok:0},{q:'unknown',ok:1}];
const data=new Map([['bu3-trilha-dpe-v1',initial],['bu3-vtrilhaDone',watches],['bu3-log',log],['bu3-st-unrelated',{sent:{q:2}}]]);
const ctx=vm.createContext({P:'bu3-',LS:{get:(k,d)=>data.has(k)?structuredClone(data.get(k)):d,set:(k,v)=>(data.set(k,structuredClone(v)),true)},window:{},esc:String,ic:()=>'',buAutoralLink:()=>'',buEscadaDetalhe:()=>'',buTreinoAlvoHTML:()=>'',buTrilhaLabel:b=>b[1],buAutoralTotal:()=>0,buEditalSeletor:()=>'',buPredDistribuicao:()=>'',buEscadaStatus:()=>'',buEscadaNum:n=>n,buEscadaInfo:()=>({cota:1}),buEscadaMeta:()=>({n:5}),buPilotStats:()=>({complete:false}),score:()=>({n:2,done:0,st:{}}),
 buGuideStep:()=>null,document:{querySelectorAll:()=>[]},buTrilhaSet:r=>({qs:r.includes('gpodc')?['q1','q2']:r.includes('gmod')?['q1']:[]})});
vm.runInContext([
 between('const BU_TRILHA=[','/* Prioridade DPE-AM:'),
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
assert.match(all,/Teoria: 86% · Questões: 2\/2 \(50% acerto\)/);assert.match(all,/FCC: 50%/);assert.match(all,/Revisar hoje/);
assert.match(all,/Materiais e patrimônio.*?high">Alta/);assert.match(all,/Processos e estrutura.*?medium">Média/);assert.match(all,/Pessoas, cultura e liderança.*?low">Baixa/);
assert.match(all,/data-theory-step="gmat"[\s\S]*?unknown"[^>]*>—/);
assert.match(oled('review'),/data-theory-step="gpodc"/);assert.doesNotMatch(oled('review'),/data-theory-step="gmat"/);assert.match(oled('wrong'),/trilha-erros-gpodc/);
assert.match(oled('confirm'),/data-theory-step="gmat"/);assert.doesNotMatch(oled('confirm'),/data-theory-step="gpodc"/);
assert.match(evaluate('buOledFooter(buCicloFila())'),/Próxima sessão: Materiais e patrimônio/);
assert.deepEqual(data.get('bu3-log'),log);assert.deepEqual(data.get('bu3-vtrilhaDone'),watches);
assert.match(html,/buTheoryCyclesHTML\(buCicloFila\(\),'plan'\)/);
assert.match(between('function buHubMaterialPage','function buMaterialPage('),/Math.round\(100\*read\/total\)/);
console.log('OK: seis ciclos por matéria, 50 tópicos, 86% → 100%, avanço e retorno, vídeos parciais e lei, leitura, deduplicação e preservação do histórico.');

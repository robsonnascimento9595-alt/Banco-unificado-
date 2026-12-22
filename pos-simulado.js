/* Aulas pós-simulado: o plano é calculado no aparelho, nunca a partir de um histórico publicado. */
'use strict';
window.BUPosSimInit = ({LS,P,QL,PROVAS,SK,simOk,canCorrect,escopoQuestao,noEscopo,buPreditivoSet,esc,pageWrap}) => {
const ID='preditivo-dpe-am-2027-02', PREFIX='pos-simulado', TRAIN='pos-q-', PROGRESS='bu3-pos-simulado-aula-v1';
// O roteiro editorial vale para qualquer aluno que resolva este caderno. As respostas são locais.
const MATS=[
 ['gest','Administração','Noções de Administração'],
 ['inst','Legislação da Defensoria','Legislação da Defensoria'],
 ['jur','Conhecimentos Jurídicos e Institucionais','Conhecimentos Jurídicos e Institucionais'],
 ['adm','Direito Administrativo','Direito Administrativo'],
 ['cf','Direito Constitucional','Direito Constitucional'],
 ['port','Língua Portuguesa','Língua Portuguesa']
];
// [números no caderno, bloco, índice do tema, exemplo didático novo, termos para localizar questões]
const MAP={
 gest:[
 [[51,52],'gpodc',1,'Imagine a DPE planejando abrir atendimento em novos municípios. Direção define o rumo (estratégico); chefias organizam os setores (tático); equipes montam a escala da semana (operacional). PODC: planejar, organizar, dirigir e controlar.','planejamento|estrategico|tatico|operacional|funcoes administrativas'],
 [[54],'gmod',0,'Três retratos: cargo dado a amigo = patrimonialismo; seleção por mérito e procedimentos = burocracia; acompanhamento de tempo de atendimento e resultados para o cidadão = gerencialismo. Modelos podem coexistir.','patrimonialismo|burocracia|burocratico|gerencial|modelos de administracao publica'],
 [[56,55],'gpess',0,'Na pirâmide de Maslow, suba os degraus: fisiológicas → segurança → sociais → estima → autorrealização. Reconhecimento pertence à estima, não ao topo. Compare com liderança democrática: envolve a equipe.','maslow|herzberg|motivacao|lideranca'],
 [[53],'gpess',2,'Um assistente recebe feedback de chefia, colegas, subordinados, usuários e autoavaliação: múltiplas perspectivas = 360 graus. Uma ficha com notas por fator é escala gráfica.','avaliacao de desempenho|360 graus|escalas graficas|efeito halo'],
 [[57],'gqual',1,'Governança define direção e acompanha: avaliar, direcionar e monitorar. Mecanismos: liderança, estratégia e controle. Gestão executa o plano e administra recursos; não confunda ações com mecanismos.','governanca|accountability|lideranca estrategia e controle'],
 [[58],'gorc',0,'PPA indica o rumo plurianual, LDO fornece diretrizes e prioridades para o orçamento, LOA estima receitas e fixa despesas. Pense: plano, ponte, orçamento anual.','ppa|ldo|loa|orcamento publico'],
 [[59],'adlic2',0,'Antes de contratar computadores, descreva a necessidade, estude alternativas e riscos e estime quantidades e valores. Não comece pela escolha do fornecedor.','planejamento das contratacoes|estudo tecnico preliminar|termo de referencia'],
 [[60],'gmat',0,'Exemplo: 10 tablets de R$ 1.000 custam R$ 10 mil; 100 canetas de R$ 2 custam R$ 200. A curva ABC olha a parcela acumulada do valor de consumo, não apenas quantas unidades existem.','curva abc|classificacao abc|materiais|estoques']
 ],
 inst:[
 [[13],'instlc80b',4,'Separe a ferramenta de trabalho da proteção do cargo. Intimação pessoal e prazo em dobro são prerrogativas; inamovibilidade é garantia. Procure quem recebe o prazo, e não confunda com prazo comum.','lc 80|defensoria|prerrogativas'],
 [[14],'instlc01',1,'Monte o caminho Conselho Superior → lista tríplice → Defensor Público-Geral → nomeação do Corregedor-Geral. No caderno, o mandato é de dois anos, permitida uma recondução; revise o artigo 19 na edição de prova.','corregedoria|corregedor|lc estadual 01|conselho superior'],
 [[15],'inst4077',0,'Imagine uma grade classe × padrão: permanecer na classe e passar ao padrão seguinte é progressão horizontal. Não confunda nomes de movimentações; releia as definições da carreira.','4.077|progressao|carreira|padrao'],
 [[16],'inst1762',1,'Separe nomeação, posse e exercício. No artigo 41 da edição de prova, a contagem da posse parte da publicação do provimento (30 dias, prorrogáveis por igual período).','1.762|posse|provimento|estagio probatorio']
 ],
 jur:[
 [[17],'instce',0,'Faça duas colunas: princípios da instituição (unidade, indivisibilidade, independência funcional) e garantias dos membros. Na Constituição estadual, a estabilidade integra o rol de garantias da questão; indivisibilidade não.','constituicao do amazonas|defensoria|inamovibilidade|garantias'],
 [[18],'instlc80a',0,'Quem busca assistência jurídica? A missão não se reduz à defesa individual perante o juiz. Compare objetivos e funções da LC 80: dignidade, redução das desigualdades, ampla defesa, atuação judicial e extrajudicial. A lei prevê também pessoas jurídicas nas condições legais.','lc 80|objetivos da defensoria|acesso a justica'],
 [[19,20],'jigual',1,'Uma regra que exclui expressamente certo grupo é direta. Uma regra em aparência neutra, como altura sem necessidade para o cargo, pode excluir desproporcionalmente um grupo: indireta. Ações afirmativas buscam igualdade material.','discriminacao|igualdade|racismo|acoes afirmativas|antidiscriminatorio']
 ],
 adm:[
 [[21],null,0,'Uma licença, fiscalização sanitária ou multa administrativa restringem atividades em benefício coletivo: poder de polícia. Poder regulamentar edita normas para executar a lei; hierárquico organiza e coordena; disciplinar apura e pune infrações no vínculo especial.','poderes administrativos|poder de policia|poder regulamentar'],
 [[22,23,24],'adatos',2,'Imagine um ato ilegal: anulação examina legalidade; revogação recai sobre ato válido por conveniência e oportunidade; convalidação corrige defeito sanável quando presentes os requisitos. Revise também atributos, como presunção de legitimidade.','atos administrativos|convalidacao|anulacao|atributos|decadencia'],
 [[25],'adorg',1,'Autarquia: direito público, criada por lei. Empresa pública: direito privado, criação autorizada, capital inteiramente público. Sociedade de economia mista: direito privado, forma de S.A. e controle estatal. Troque só uma característica e veja se muda a entidade.','organizacao administrativa|empresa publica|autarquia|economia mista'],
 [[26],'adserv',0,'Generalidade = atendimento sem discriminar usuários; atualidade = técnicas, equipamentos e instalações modernos e conservados; continuidade = prestação sem interrupções indevidas. A FCC pode trocar os nomes mantendo a descrição.','servico adequado|servicos publicos|atualidade|generalidade|concessao'],
 [[27],'adppp',1,'Ao examinar uma PPP, pergunte primeiro valor, duração e objeto. Pela Lei 11.079, o valor inferior a R$ 10 milhões, duração menor que cinco anos e objeto único de mão de obra/equipamentos/obra são vedações do art. 2º, §4º.','parcerias publico-privadas|parceria publico privada|ppp'],
 [[28,29,30],'adlic1',5,'Escolher modalidade não é escolher critério de julgamento. Agente de contratação conduz o procedimento na forma legal; dispensa e inexigibilidade são contratação direta (não modalidades).','licitacoes e contratos|modalidade|agente de contratacao|contratacao direta'],
 [[31],'adlic4',2,'Contrato contínuo: distinga vigência inicial de até cinco anos e prorrogações sucessivas até o limite decenal, atendidas as condições dos arts. 106 e 107. Não generalize para todos os contratos.','contratos|vigencia|prorrogacao|fornecimento continuo'],
 [[32],null,0,'Na Lei 9.784/1999, em regra, prazo recursal de dez dias e tramitação por no máximo três instâncias administrativas (arts. 56–59); não confunda prazo, instâncias e reconsideração. A regra admite disposição legal diversa.','recurso administrativo|processo administrativo|instancias administrativas'],
 [[33],null,0,'Em improbidade, não confunda ilegalidade em geral com ato tipificado. Leia a Lei 8.429 na redação de prova e identifique a conduta dolosa exigida pelo tipo; diferencie enriquecimento ilícito, prejuízo ao erário e atos contra princípios.','improbidade administrativa|improbidade']
 ],
 cf:[
 [[34],'cf1',0,'Fundamentos são bases da República; objetivos são metas de transformação. Soberania não é objetivo; reduzir desigualdades é objetivo.','principios fundamentais|fundamentos|objetivos fundamentais'],
 [[35,36],'cf5',6,'Separe proteção do domicílio, remédios constitucionais e a legitimidade de quem pode propor cada ação. Para ação popular, o gatilho é cidadão; não é qualquer pessoa indistintamente.','inviolabilidade do domicilio|remedios constitucionais|acao popular'],
 [[37],'cf6',0,'Direitos sociais têm dimensão prestacional e direitos dos trabalhadores possuem regras específicas. Compare a redação dos arts. 6º e 7º antes de marcar.','direitos sociais|direitos dos trabalhadores'],
 [[38],'cf12',0,'STF e STJ não são a mesma coisa. A Constituição reserva o STF a brasileiros natos, não todo tribunal superior. Memorize por comparação: oficial das Forças Armadas é cargo privativo de nato; não confunda com qualquer militar.','nacionalidade|brasileiro nato|naturalizado'],
 [[39],'cf14',0,'Compare condições de elegibilidade e idades mínimas por cargo. Não use a idade eleitoral de um cargo para outro.','direitos politicos|elegibilidade|idade minima'],
 [[40],'cf18',2,'Proteger o ambiente é tarefa comum dos entes; legislar concorrentemente sobre proteção ambiental é outra categoria. Pense: fazer versus legislar.','organizacao do estado|competencia comum|competencia concorrente'],
 [[41,42],'cf37',2,'Concurso e estabilidade não são a mesma regra: indivíduo entra pelo concurso e adquire estabilidade nas condições constitucionais. A perda do cargo está sujeita a hipóteses e procedimentos próprios.','administracao publica na cf|concurso publico|estabilidade|servidores publicos'],
 [[43,44],'cf59',0,'PEC: pergunte se pode tramitar e qual rito. Limitações circunstanciais: intervenção federal, estado de defesa e estado de sítio. Calamidade pública não é o mesmo instituto. Diferencie iniciativa de PEC da iniciativa popular de lei.','processo legislativo|emenda constitucional|pec|iniciativa popular'],
 [[45],'cf76',1,'Um ministro pode receber delegação apenas de atribuições listadas no parágrafo único do art. 84: VI, XII e XXV (primeira parte). Sancionar leis não integra essa lista; conceder indulto e comutar penas integra.','poder executivo|atribuicoes do presidente|delegacao'],
 [[46],'cf92',0,'Compare garantias dos magistrados (vitaliciedade, inamovibilidade, irredutibilidade de subsídio, nas condições constitucionais) e vedações.','poder judiciario|magistrados|garantias'],
 [[47],'instcf',0,'Separe princípios institucionais da Defensoria: unidade, indivisibilidade e independência funcional. Inamovibilidade e irredutibilidade são garantias de membros, não princípios institucionais.','funcoes essenciais a justica|defensoria publica'],
 [[48],'cf145',1,'Imunidade limita constitucionalmente a tributação; isenção decorre de lei. Quando art. 150, VI diz impostos, não troque por taxas. Compare a imunidade de livros, jornais, periódicos e papel destinado à impressão.','sistema tributario nacional|imunidade|impostos'],
 [[49],'cf163',1,'A LOA contém orçamento fiscal, de investimento das empresas controladas pela União nos termos do art. 165, §5º, e da seguridade social. Orçamento monetário não integra esse trio.','financas publicas|orcamento|loa'],
 [[50],'cf170',0,'Livre iniciativa e valorização do trabalho são fundamentos da ordem econômica; compare princípios e limites à atuação do Estado.','ordem economica|livre iniciativa']
 ],
 port:[
 [[1,2,12],'ptint',1,'Pergunte: o texto afirmou isso ou eu acrescentei? Separe sentido literal e figurado. “A cidade não dorme” sugere atividade contínua, não que cada morador esteja acordado.','interpretacao de texto|semantica e figuras'],
 [[3,9,11],'ptsint',2,'Regra | gatilho | exemplo: número do antecedente: documentos → os; palavra negativa atrai pronome: não os encontrou; regência: depender de → de que. Substitua pelo substantivo para testar a referência.','pronomes|regencia|sintaxe'],
 [[4],'ptpont',0,'Em “Ana, a chefe do setor, chegou”, o trecho entre vírgulas explica Ana: aposto. Compare vocativo (“Ana, venha aqui”) e não separe sujeito e verbo.','pontuacao|aposto'],
 [[5,6],'ptver',1,'Ativa: a equipe arquivava os processos. Passiva: os processos eram arquivados. Mantenha tempo e modo; “se tivesse estudado, teria aprendido” indica hipótese passada não realizada.','verbos e vozes verbais|voz passiva|modo verbal|tempos verbais'],
 [[7],'ptcoes',1,'“Estudei porque queria passar” indica causa; “embora estivesse cansado, estudei” indica concessão. Troque porque por uma vez que, não por embora. Gatilho: qual relação o conector cria?','coesao e conectivos|conjuncao|conectivo|subordinacao'],
 [[8],'ptsint',1,'Existem documentos (verbo pessoal); há documentos (haver existencial impessoal). Localize o sujeito antes de escolher singular ou plural.','concordancia|sintaxe'],
 [[10],'ptpont',1,'Crase é fusão de a preposição + a artigo. Enviar a + a Defensoria = à Defensoria. Teste masculino: ao setor. Se não houver os dois elementos, não marque crase automaticamente.','crase|regencia|reescrita e correcao']
 ]
};
const state=()=>LS.get(P+'st-'+ID,{});
const data=()=>window.BU_PREDITIVO_DPE_2027_02?.questoes||[];
const ready=()=>!!state().fin&&data().length===60&&!!buPreditivoSet(ID);
function classify(q,st){
 const marked=st.sent?.[q.id],c=st.confSent?.[q.id]||null,why=st.why?.[q.id]||null;
 if(!Number.isInteger(marked))return 'branco';
 if(marked!==q.a)return 'erro';
 if(c==='chute')return 'chute';
 if(c==='duvida')return 'duvida';
 if(c==='certeza')return 'seguro';
 return 'verificar';
}
const flags=new Set(['erro','chute','duvida','branco']);
function subjectRows(key,st=state()){
 const m=MATS.find(x=>x[0]===key);return m?data().filter(q=>q.m===m[1]).map(q=>({q,flag:classify(q,st),why:st.why?.[q.id],conf:st.confSent?.[q.id]})):[];
}
const count=(a,k)=>a.filter(x=>x.flag===k).length;
function selected(key,st=state()){
 const rows=subjectRows(key,st),priority=rows.filter(x=>flags.has(x.flag)),fallback=rows.filter(x=>x.flag==='verificar');
 const wanted=priority.length?priority:fallback;
 const rank=g=>Math.max(...wanted.filter(r=>g[0].includes(r.q.num)).map(r=>r.flag==='erro'&&r.why==='Não sabia o conteúdo'?5:r.flag==='erro'||r.flag==='branco'?4:r.flag==='chute'?3:r.flag==='duvida'?2:1));
 return MAP[key].filter(g=>g[0].some(n=>wanted.some(r=>r.q.num===n))).sort((a,b)=>rank(b)-rank(a));
}
function card(){return ready()?'<section class="card" id="bu-pos-simulado-card"><h3>Minha aula pós-simulado</h3><p>Transforme erros, chutes e dúvidas do Caderno 02 em aulas por matéria, com lousa e fixação.</p><button class="btn gold" data-go="'+PREFIX+'">Abrir meu diagnóstico e aulas</button></section>':'';}
function norm2(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
function practiceSet(r){
 const key=r.slice(TRAIN.length);if(!ready()||!MAP[key])return null;
 const groups=selected(key), all=QL.filter(q=>q.origem!=='autoral'&&PROVAS[q.prova]?.banca==='FCC'&&simOk(q)&&canCorrect(q)&&!q.anulada&&(typeof escopoQuestao==='function'?escopoQuestao(q)==='dpe':noEscopo(q)));
 const existing=LS.get(SK(r),null);
 const picks=[],used=new Set(),history=new Set(LS.get(P+'log',[]).map(x=>x.q));
 const matches=(q,g)=>{
  const topic=norm2(q.t),en=norm2(q.e);
  // Match meaningful topic terms; keep law-specific/subject-specific terms from the editorial map.
  const m=norm2(q.m);const okMat=key==='gest'?/administracao publica|nocoes de administracao|administracao geral/.test(m)||g[1]==='adlic2'&&m==='direito administrativo':key==='inst'||key==='jur'?/legislacao|institucional|direitos humanos|direito constitucional/.test(m):key==='adm'?m==='direito administrativo':key==='cf'?m==='direito constitucional':/portugues/.test(m);
  if(!okMat)return 0;
  const combined=topic+' '+en;
  const has=r=>r.test(combined);
  if(key==='inst'){
   if(g[0].includes(13)&&!has(/(?:lei complementar|lc)[^0-9]{0,20}80\b|lc 80|defensoria publica/))return 0;
   if(g[0].includes(14)&&!has(/lc estadual 01|lei organica da defensoria publica do amazonas|defensoria publica do estado do amazonas/))return 0;
   if(g[0].includes(15)&&!has(/4[. ]?077/))return 0;
   if(g[0].includes(16)&&!has(/1[. ]?762|estatuto dos funcionarios publicos civis do estado do amazonas/))return 0;
  }
  if(key==='jur'){
   if(g[0].includes(17)&&!has(/constituicao do (?:estado do )?amazonas|defensoria publica estadual|defensoria publica do estado/))return 0;
   if(g[0].includes(18)&&!has(/lc 80|lei complementar[^0-9]{0,20}80\b|objetivos da defensoria/))return 0;
   if(g[0].includes(20)&&!has(/discriminacao|racismo|acao afirmativa|acoes afirmativas/))return 0;
  }
  if(key==='cf'&&g[0].includes(47)&&!has(/defensoria/))return 0;
  const terms=g[4].split('|');return terms.reduce((s,t)=>s+(topic===t?8:topic.includes(t)?5:en.includes(t)?2:0),0);
 };
 for(const g of groups){const pool=all.map(q=>({q,s:matches(q,g)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s||Number(history.has(a.q.id))-Number(history.has(b.q.id))||a.q.id.localeCompare(b.q.id));for(const {q} of pool.filter(x=>!used.has(x.q.id)).slice(0,3)){picks.push(q.id);used.add(q.id);}}
 let qs=existing?.qs?.length?existing.qs.filter(id=>all.some(q=>q.id===id)):picks;
 return {title:'Fixação pós-simulado · '+MATS.find(x=>x[0]===key)[2],kind:'mat',dur:Math.max(600,qs.length*180),qs};
}
let session=null;
function dispose(){if(session){session.controller?.abort();session=null;window.BUProfessor?.close();}}
function flagText(flag){return {erro:'Erro',chute:'Acerto por chute',duvida:'Acerto com dúvida',branco:'Em branco',seguro:'Acerto com certeza',verificar:'Acerto sem confiança registrada'}[flag];}
// Catálogo único em dados/videos.json. Só baixa os metadados ao abrir a seleção.
let videoCatalog=null;
async function getVideoCatalog(signal){
 if(videoCatalog)return videoCatalog;
 const response=await fetch('dados/videos.json?conferencia=videos2',{cache:'no-cache',signal});
 if(!response.ok)throw Error('Catálogo indisponível');
 const d=await response.json();
 if(d.versao<2||!Array.isArray(d.videos))throw Error('Catálogo ainda não atualizado');
 videoCatalog=d.videos.filter(v=>/^[A-Za-z0-9_-]{11}$/.test(v.id||'')&&Array.isArray(v.pos_caderno02));
 return videoCatalog;
}
function videoMatches(videos,groups,rows,eligible){
 const targets=groups.flatMap(g=>rows.filter(x=>g[0].includes(x.q.num)&&(eligible.length?flags.has(x.flag):x.flag==='verificar'))).map(x=>x.q);
 const matched=[];for(const v of videos){
  const hits=targets.filter(q=>v.pos_caderno02.includes(q.num));
  if(hits.length)matched.push({v,hits,rank:targets.indexOf(hits[0])});
 }
 return {matched:matched.sort((a,b)=>Number(!!a.v.revisao_geral)-Number(!!b.v.revisao_geral)||a.rank-b.rank),targets};
}
function videosHTML(videos,groups,rows,eligible){
 const {matched,targets}=videoMatches(videos,groups,rows,eligible);
 const missing=targets.filter(q=>!matched.some(x=>!x.v.revisao_geral&&x.hits.includes(q)));
 const cards=matched.map(({v,hits})=>{
   const time=Number.isInteger(v.inicio_segundos)&&v.inicio_segundos>0?'&amp;t='+v.inicio_segundos+'s':'';
   const label=v.revisao_geral?'Revisão geral da matéria':'Assunto relacionado: '+hits.map(q=>'Q'+q.num+' · '+q.t).join(' / ');
   return '<div class="bu-pos-video" style="padding:12px 0;border-top:1px solid var(--line, #d9c8b5)"><b>'+esc(v.titulo)+'</b><p class="mut" style="margin:4px 0">'+esc(v.canal)+' · '+esc(label)+'</p>'+(v.revisao_legislativa==='pendente'?'<p class="mut"><b>⚠ Conferência legislativa pendente.</b></p>':'')+(v.obs?'<p>'+esc(v.obs)+'</p>':'')+'<a class="btn ghost" style="display:inline-block;text-decoration:none" href="https://www.youtube.com/watch?v='+esc(v.id)+time+'" target="_blank" rel="noopener noreferrer">▶ Assistir no YouTube</a></div>';
 }).join('');
 return '<p class="mut">Links selecionados pelo tema; títulos e descrições conferidos, não o vídeo integral. Nenhum vídeo é iniciado automaticamente.</p>'+cards+(missing.length?'<p class="mut"><b>Sem videoaula específica localizada:</b> '+missing.map(q=>'Q'+q.num+' · '+esc(q.t)).join(' / ')+'. Use a aula da professora e a fonte legal do caderno.</p>':'')+(!matched.length&&!missing.length?'<p class="mut">Sem assunto prioritário nesta aula.</p>':'');
}
function page(r){
 if(!ready()){pageWrap('simulados','Minha aula pós-simulado','<div class="card"><p>Conclua o Caderno 02 para que suas próprias respostas definam a aula.</p><button class="btn" data-go="simulados">Voltar aos simulados</button></div>');return;}
 const key=r.split('/')[1],st=state(),all=MATS.flatMap(m=>subjectRows(m[0],st));
 if(!key||!MAP[key]){
  pageWrap('simulados','Minha aula pós-simulado','<button class="btn ghost" data-go="simulados">‹ Simulados</button><section class="card"><b>Caderno 02 · diagnóstico pessoal</b><p>'+count(all,'erro')+' erros · '+count(all,'chute')+' acertos por chute · '+count(all,'duvida')+' com dúvida · '+count(all,'verificar')+' sem confiança registrada</p><p class="mut">A nota não é o domínio. Estude as aulas prioritárias; os acertos sem confiança precisam de verificação. Os dados permanecem no seu aparelho.</p></section>'+MATS.map(([id,,name])=>{
    const rows=subjectRows(id,st),groups=selected(id,st),priority=rows.filter(x=>flags.has(x.flag)).length;
    return '<section class="card"><h3>'+esc(name)+'</h3><p>'+count(rows,'erro')+' erros · '+count(rows,'chute')+' chutes certos · '+count(rows,'duvida')+' acertos com dúvida · '+count(rows,'verificar')+' a verificar</p><p class="mut">'+(priority?priority+' respostas prioritárias':groups.length?'Verificação dos acertos sem confiança':'Sem fragilidade sinalizada neste caderno')+'</p><button class="btn '+(groups.length?'gold':'ghost')+'" data-go="'+PREFIX+'/'+id+'">'+(groups.length?'Estudar minha aula':'Consultar matéria')+'</button></section>';
  }).join(''));return;
 }
 const m=MATS.find(x=>x[0]===key),rows=subjectRows(key,st),groups=selected(key,st),qid='pos-simulado-02-'+key,groupSig=groups.map(g=>g[0].join('.')).join('|')+';'+rows.filter(x=>flags.has(x.flag)||x.flag==='verificar').map(x=>x.q.num+':'+x.flag+':'+(x.why||'')).join('|');
 const progress=()=>{const p=LS.get(PROGRESS,{})[key];return p?.signature===groupSig?Math.min(groups.length,Math.max(0,p.next||0)):0;};
 const put=next=>{const p=LS.get(PROGRESS,{});p[key]={signature:groupSig,next,updatedAt:Date.now()};return LS.set(PROGRESS,p);};
 const eligible=rows.filter(x=>flags.has(x.flag)),verify=rows.filter(x=>x.flag==='verificar');
 const thanks=eligible.length?'Respostas prioritárias':'Verificação dos acertos sem confiança';
 const practice=practiceSet(TRAIN+key);
 pageWrap('simulados',m[2],'<button class="btn ghost" data-go="'+PREFIX+'">‹ Minhas aulas</button><section class="card" id="bu-pos-lesson"><h3>Aula dinâmica · '+esc(m[2])+'</h3><p>'+esc(thanks)+' · '+groups.length+' temas agrupados</p><p class="mut" id="bu-pos-status" role="status">'+(groups.length?progress()+'/'+groups.length+' temas concluídos':'Nenhum tema prioritário neste caderno.')+'</p><div class="row"><button id="bu-pos-start" class="btn gold" '+(!groups.length?'disabled':'')+'>'+(progress()&&progress()<groups.length?'▶ Continuar aula':'▶ Iniciar aula')+'</button><button id="bu-pos-restart" class="btn ghost" '+(!groups.length?'disabled':'')+'>⏮ Início</button></div><div class="row"><button id="bu-pos-board" class="sm" '+(!groups.length?'disabled':'')+'>▤ Lousa da aula</button><button id="bu-pos-notes" class="sm" '+(!groups.length?'disabled':'')+'>Anotações</button></div><div id="bu-pos-outline"></div><div id="bu-basic-board-host"></div><div id="bu-basic-board-slot"></div><p class="mut">Conclua a aula e teste o que aprendeu em questões diferentes do acervo FCC. A cobertura depende das questões liberadas; pode faltar um tema.</p><button class="btn ghost" '+(practice?.qs.length?'data-go="'+TRAIN+key+'"':'disabled')+'>'+(practice?.qs.length?'Resolver '+practice.qs.length+' questões de fixação':'Sem questões FCC correspondentes liberadas')+'</button></section>'+ (groups.length?'<section class="card" id="bu-pos-videos"><h3>Videoaulas dos seus assuntos</h3><p class="mut">Complementos gratuitos no YouTube selecionados pelas suas dificuldades.</p><button class="btn ghost" id="bu-pos-video-load">▶ Ver videoaulas</button><div id="bu-pos-video-list" aria-live="polite"></div></section>':'')+'<section class="card"><h3>Seu diagnóstico por assunto</h3>'+[...eligible,...verify].map(x=>'<p><b>Q'+x.q.num+' · '+esc(x.q.t)+'</b><br><span class="mut">'+esc(flagText(x.flag))+(x.why?' · '+esc(x.why):'')+'</span></p>').join('')+(eligible.length+verify.length?'':'<p>Nenhuma dificuldade sinalizada.</p>')+'<p class="mut">O caderno é autoral, não uma prova FCC oficial. A confiança não informada não equivale a domínio.</p></section>');
 if(!groups.length)return;
 const root=document.getElementById('bu-pos-lesson'),start=document.getElementById('bu-pos-start'),restart=document.getElementById('bu-pos-restart'),board=document.getElementById('bu-pos-board'),notes=document.getElementById('bu-pos-notes'),slot=document.getElementById('bu-basic-board-slot'),status=document.getElementById('bu-pos-status'),outline=document.getElementById('bu-pos-outline');
 const sess={root,controller:new AbortController(),active:false,loading:false,next:progress(),themes:null};session=sess;
 const alive=()=>session===sess&&root.isConnected&&location.hash==='#'+PREFIX+'/'+key;
 const videoButton=document.getElementById('bu-pos-video-load'),videoList=document.getElementById('bu-pos-video-list');
 if(videoButton&&videoList)videoButton.onclick=async()=>{
   videoButton.disabled=true;videoList.textContent='Buscando videoaulas…';
   try{const videos=await getVideoCatalog(sess.controller.signal);if(!alive())return;videoList.innerHTML=videosHTML(videos,groups,rows,eligible);videoButton.hidden=true;}
   catch(e){if(alive()){videoList.textContent='Não foi possível carregar os links. Confira a conexão e tente novamente.';videoButton.disabled=false;}}
 };
 const controls=[start,restart,board,notes];
 const show=(next,active=false)=>{status.textContent=next===groups.length?'Aula concluída. Agora teste a aprendizagem.':active?'Tema '+(next+1)+' de '+groups.length+' · '+sess.themes[next].title:next+'/'+groups.length+' temas concluídos';start.textContent=next===groups.length?'▶ Revisar aula':next?'▶ Continuar aula':'▶ Iniciar aula';};
 const load=async()=>{
  if(sess.themes)return sess.themes;
  const modules=new Map(),ids=[...new Set(groups.map(g=>g[1]).filter(Boolean))];
  await Promise.all(ids.map(async id=>{const url='dados/aulas-tematicas/'+id+'.json?rev=1';let cache=null,d;try{cache=typeof caches!=='undefined'?await caches.open('bu-pos-temas-v1'):null;}catch(_){}
    try{const res=await fetch(url,{signal:sess.controller.signal,cache:'no-cache'});if(!res.ok)throw Error('Aula indisponível');d=await res.json();if(d.id!==id||!Array.isArray(d.themes))throw Error('Aula inválida');try{await cache?.put(url,new Response(JSON.stringify(d),{headers:{'Content-Type':'application/json'}}));}catch(_){}}catch(e){const saved=await cache?.match(url);if(!saved)throw e;d=await saved.json();}modules.set(id,d);
  }));
  sess.themes=groups.map(g=>{
    const targets=rows.filter(x=>g[0].includes(x.q.num)&& (eligible.length?flags.has(x.flag):x.flag==='verificar'));
    const q=targets[0]?.q,base=g[1]?modules.get(g[1])?.themes[g[2]]:null;
    const title=targets.map(x=>String(x.q.t)).filter((t,i,a)=>a.indexOf(t)===i).join(' · ')||base?.title||'Revisão do assunto';
    const specific=targets.map(x=>{const a=x.q.a,pick=st.sent?.[x.q.id];return 'Q'+x.q.num+' (‘'+x.q.t+'’): '+flagText(x.flag)+(x.why?', motivo '+x.why:'')+'. Resposta correta: '+x.q.o[a]+'. Fundamentação: '+x.q.fundamentacao_legal+'. '+(x.flag==='erro'&&Number.isInteger(pick)?'Explicação da alternativa marcada: '+x.q.x[pick]:'Explique por que a correta é adequada.');}).join('\n');
    const focus=(base?.focus||'Explique a distinção conceitual, a regra e suas condições.')+'\nExemplo aplicado: '+g[3]+'\nParta de uma pergunta introdutória, compare conceitos, faça o aluno prever a resposta, explique com palavras próprias e feche com uma regra de ouro. Evite ler artigos ou gabaritos mecanicamente.\n'+specific;
    const trap=base?.trap||'Atenção à troca de conceitos, requisitos, exceções e competências.';
    const cards=[...(base?.cards||[]).slice(0,3),['Exemplo prático','Pense antes de responder',g[3],norm2(g[3]).split(/\W+/).filter(x=>x.length>5).slice(0,10).join('|')],['Diagnóstico','O que precisa fixar',targets.map(x=>'Q'+x.q.num+' · '+x.q.t+' — '+flagText(x.flag)).join('\n'),'diagnostico|fixar|questao']];
    return {title,ref:q?.fundamentacao_legal||base?.ref||'Roteiro conceitual',focus,trap,cards,devices:base?.devices||[],evidence:'Caderno 02 autoral validado; sem estimativa de incidência FCC. '+targets.map(x=>'Q'+x.q.num+': '+flagText(x.flag)).join('; '),text:focus+'\nAtenção: '+trap};
  });return sess.themes;
 };
 const launch=async mode=>{
  if(sess.loading)return;sess.loading=true;controls.forEach(el=>el.disabled=true);status.textContent='Carregando os temas desta matéria…';
  try{const themes=await load();if(!alive())return;
   outline.innerHTML='<details><summary>Roteiro e consulta escrita</summary>'+themes.map(t=>'<details><summary>'+esc(t.title)+'</summary><p style="white-space:pre-line">'+esc(t.focus)+'</p><p><b>Armadilha:</b> '+esc(t.trap)+'</p></details>').join('')+'</details>';
   const wants=mode==='start'||mode==='restart',voice=wants&&navigator.onLine!==false&&location.hostname==='robsonnascimento9595-alt.github.io'&&location.protocol==='https:'&&!!window.BUProfessor?.lesson;
   if(!voice&&sess.active){window.BUProfessor?.showLessonBoard?.(mode==='notes');show(sess.next,true);return;}
   const next=mode==='restart'||(wants&&progress()===groups.length)?0:Math.min(groups.length-1,progress());
   if(voice){window.BUProfessor.close();if(!put(next))throw Error('Não foi possível salvar a posição.');sess.next=next;sess.active=true;}
   show(voice?next:progress(),voice);
   if(window.BUProfessor?.lesson){window.BUProfessor.lesson('Aula pós-simulado · '+m[2]+'. Explicação própria, com perguntas orientadoras, exemplos do cotidiano, quadros comparativos, macetes e síntese. Aborde só as dificuldades registradas e contextualize os conceitos. Não invente incidência FCC. Redação de prova: 30/10/2026.',{id:qid,subject:m[2],topic:'Aula pós-simulado · '+m[2],blockThemes:themes,blockStart:Math.min(groups.length-1,next)},voice);if(!voice)window.BUProfessor.showLessonBoard?.(mode==='notes');}
   if(wants&&!voice)status.textContent='Voz indisponível neste momento. Consulta escrita e lousa disponíveis.';
  }catch(e){if(alive()){sess.active=false;status.textContent='Não foi possível carregar a aula. '+(e.message||'Confira a conexão.');}}
  finally{sess.loading=false;if(alive())controls.forEach(el=>el.disabled=false);}
 };
 slot.addEventListener('bu-block-lesson-progress',e=>{const d=e.detail;if(!alive()||!sess.active||d.id!==qid||d.next!==sess.next+1||d.next>groups.length)return;if(!put(d.next)){sess.active=false;status.textContent='Não foi possível salvar a posição.';window.BUProfessor.close();return;}sess.next=d.next;show(d.next,true);if(d.next===groups.length)sess.active=false;});
 slot.addEventListener('bu-block-lesson-closed',()=>{sess.active=false;});
 start.onclick=()=>launch('start');restart.onclick=()=>launch('restart');board.onclick=()=>launch('board');notes.onclick=()=>launch('notes');
}
return {card,page,practiceSet,dispose,ready};
};

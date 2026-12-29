/* Caderno digital das videoaulas de PODC — professor Rafael Barbosa.
   Como completar um trecho (Claude, ChatGPT ou outra IA):
   - `i` e `f` são os segundos inicial e final. São os mesmos recortes de BU_VIDEO_TEORIA (index.html),
     aproximados pelas legendas. Mudou lá, mude aqui: ferramentas/teste-caderno-video.cjs confere.
   - `st:'pendente'` = nada da aula foi conferido. Só troque por 'conferido' com print, anotação do aluno
     ou transcrição em mãos, e registre a origem em `fonte`. Não invente fala, exemplo nem minutagem.
   - `b` = conteúdo do professor. `theo` = complemento do Theo, sempre separado.
   - Bloco: {id, html} ou {id, esquema:{titulo, itens, exemplos, cor}}. `seta:1` liga ao bloco seguinte.
     `r:1` leva o MESMO bloco para a Revisão rápida (não existe segundo texto).
   - `id` nunca muda. Mudar o texto de um bloco descarta só os grifos e traços daquele bloco. */
window.BU_CADERNOS_VIDEO={versao:1,aulas:{
"DP01U65Gntk":{titulo:"PODC — Parte 1",assunto:"planejamento",secoes:[
 {id:"p1-formal",t:"Organizações formais e informais",i:828,f:994,st:"pendente"},
 {id:"p1-eficiencia",t:"Administração, eficiência e eficácia",i:994,f:1539,st:"pendente",p:"alta",theo:[
  {id:"p1-ef-t1",r:1,html:"<ul><li><b>Eficiência</b>: usar bem os recursos (meios, custo).</li><li><b>Eficácia</b>: atingir a meta (resultado).</li></ul>"},
  {id:"p1-ef-t2",html:"<p><b>Pegadinha FCC:</b> dá para ser eficaz sem ser eficiente. A meta foi batida, mas com desperdício.</p>"}]},
 {id:"p1-niveis",t:"Níveis, habilidades e estrutura da organização",i:1539,f:2418,st:"pendente"},
 {id:"p1-podc",t:"PODC e as palavras-chave de cada função",i:3709,f:4105,st:"pendente",p:"alta",theo:[
  {id:"p1-podc-t1",r:1,html:"<ul><li><b>Planejar</b>: definir objetivos, prever, programar.</li><li><b>Organizar</b>: dividir o trabalho, alocar recursos, estruturar.</li><li><b>Dirigir</b>: liderar, motivar, comunicar.</li><li><b>Controlar</b>: medir, comparar com o padrão, corrigir.</li></ul>"},
  {id:"p1-podc-t2",html:"<p><b>Pegadinha FCC:</b> cinco funções, com <b>comandar</b> e <b>coordenar</b>, são de Fayol. Não é erro da questão.</p>"}]},
 {id:"p1-plan",t:"Planejamento e suas etapas",i:4105,f:4420,st:"pendente",p:"media",theo:[
  {id:"p1-plan-t1",r:1,html:"<p><b>Pegadinha FCC:</b> o planejamento <b>reduz</b> a incerteza. Se a alternativa disser que <b>elimina</b> os riscos, está errada.</p>"}]},
 {id:"p1-org",t:"Organização como entidade e como função",i:6773,f:7265,st:"pendente"}
]},
"9KrLsj8eM-A":{titulo:"PODC — Parte 2 e Planejamento — Parte 1",assunto:"planejamento",secoes:[
 {id:"p2-direcao",t:"Direção e relações interpessoais",i:749,f:910,st:"pendente"},
 {id:"p2-controle",t:"As etapas do controle",i:2096,f:2427,st:"pendente",p:"alta",theo:[
  {id:"p2-ctrl-t1",r:1,html:"<ol><li>Estabelecer <b>padrões</b>.</li><li><b>Medir</b> o desempenho.</li><li><b>Comparar</b> com o padrão.</li><li><b>Corrigir</b>.</li></ol>"},
  {id:"p2-ctrl-t2",html:"<p><b>Pegadinha FCC:</b> controle não acontece só no fim. Pode ser prévio, concomitante ou posterior.</p>"}]},
 {id:"p2-filosofias",t:"Filosofias do planejamento",i:3709,f:4211,st:"pendente"},
 {id:"p2-principios",t:"Princípios e etapas do planejamento",i:4289,f:4610,st:"pendente"},
 {id:"p2-niveis",t:"Planejamento estratégico, tático e operacional",i:4610,f:5721,p:"alta",st:"conferido",
  fonte:"Anotações da lousa enviadas pelo aluno, do momento 1:23:02 da aula. O restante do trecho, as cores e o desenho exato das setas ainda não foram conferidos.",
  visto:4982,
  b:[
   {id:"p2-niv-est",r:1,seta:1,esquema:{titulo:"ESTRATÉGICO",cor:"a",itens:["Institucional","Direção","Orientação interna e externa","Abrange a organização como um todo","Relação com o ambiente externo"]}},
   {id:"p2-niv-tat",r:1,seta:1,esquema:{titulo:"TÁTICO",cor:"b",itens:["Intermediário","Departamental","Funcional","Gerência","Orientação interna","Abrange cada uma das unidades ou áreas funcionais"],exemplos:["RH","Finanças","Marketing"]}},
   {id:"p2-niv-ope",r:1,esquema:{titulo:"OPERACIONAL",cor:"c",itens:["Operações","Supervisional","Micro-orientado","Abrange tarefas, atividades, métodos e procedimentos"]}}],
  theo:[
   {id:"p2-niv-t1",r:1,html:"<ul><li><b>Estratégico</b>: organização inteira.</li><li><b>Tático</b>: departamentos.</li><li><b>Operacional</b>: tarefas.</li></ul>"},
   {id:"p2-niv-t2",html:"<p><b>Pegadinha FCC:</b> “desdobra a estratégia em planos por setor” é <b>tático</b>. “Cronogramas, procedimentos e rotinas” é <b>operacional</b>.</p>"}]}
]},
"lUP66GyFVqQ":{titulo:"Planejamento — Parte 2",assunto:"planejamento",secoes:[
 {id:"p3-macro",t:"Macroambiente e análise PESTEL",i:480,f:757,st:"pendente"},
 {id:"p3-ambientes",t:"Ambiente interno, micro e macroambiente",i:3316,f:3730,st:"pendente"},
 {id:"p3-porter5",t:"As cinco forças de Porter",i:3730,f:4168,st:"pendente"},
 {id:"p3-porter3",t:"Estratégias competitivas de Porter",i:4168,f:4528,st:"pendente"},
 {id:"p3-swot",t:"Diagnóstico e matriz SWOT",i:4705,f:5149,st:"pendente",p:"alta",theo:[
  {id:"p3-swot-t1",r:1,html:"<ul><li><b>Dentro</b> da organização: forças e fraquezas.</li><li><b>Fora</b> dela: oportunidades e ameaças.</li></ul>"},
  {id:"p3-swot-t2",html:"<p><b>Pegadinha FCC:</b> servidores mal treinados são <b>fraqueza</b> (interna). Lei nova que corta verba é <b>ameaça</b> (externa).</p>"}]},
 {id:"p3-bcg",t:"Matriz BCG e ciclo de vida",i:5149,f:6074,st:"pendente"}
]},
"xCNjpGu0iPk":{titulo:"Planejamento — Parte 3",assunto:"planejamento",secoes:[
 {id:"p4-gut",t:"Priorização de problemas com a matriz GUT",i:262,f:864,st:"pendente",p:"media",theo:[
  {id:"p4-gut-t1",r:1,html:"<p>Nota de 1 a 5 para <b>G</b>ravidade, <b>U</b>rgência e <b>T</b>endência. Multiplique: o maior resultado vem primeiro.</p>"},
  {id:"p4-gut-t2",html:"<p><b>Pegadinha FCC:</b> GUT <b>prioriza problemas</b>. SWOT faz <b>diagnóstico</b> interno e externo.</p>"}]},
 {id:"p4-5w2h",t:"Plano de ação com 5W2H",i:1673,f:2016,st:"pendente",p:"media"},
 {id:"p4-mapa",t:"Mapa estratégico, missão, visão e valores",i:2935,f:3220,st:"pendente",p:"alta",theo:[
  {id:"p4-mapa-t1",r:1,html:"<ul><li><b>Missão</b>: por que existimos (presente).</li><li><b>Visão</b>: o que queremos ser (futuro).</li><li><b>Valores</b>: em que acreditamos.</li></ul>"}]},
 {id:"p4-bsc",t:"Balanced Scorecard e perspectivas no setor público",i:3220,f:4288,st:"pendente",p:"alta",theo:[
  {id:"p4-bsc-t1",r:1,html:"<p>Quatro perspectivas: <b>financeira</b>, <b>clientes</b>, <b>processos internos</b>, <b>aprendizado e crescimento</b>.</p>"}]}
]}
}};


/* Resumos didáticos originais, por tema dos recortes já existentes.
   Não são transcrição nem confirmação da fala do professor. Mantêm os
   blocos e marcas anteriores intactos; cada novo bloco tem ID próprio. */
(function(){
 const resumo={
  "p1-formal":["alta","<p><b>Formal:</b> estrutura planejada, cargos, hierarquia e divisão de responsabilidades. <b>Informal:</b> relações espontâneas entre pessoas, afinidades e lideranças não oficiais.</p><p><b>Exemplo:</b> chefia designada é formal; servidor que naturalmente influencia os colegas é informal. As duas coexistem.</p>"],
  "p1-eficiencia":["alta","<p><b>Recursos → resultado → impacto.</b> Eficiência avalia a relação entre meios e resultados; eficácia avalia o alcance da meta; efetividade avalia o efeito produzido na realidade.</p><p>Um mutirão que atende as 100 pessoas previstas é eficaz; se economiza recursos, eficiente; se resolve a necessidade da população, efetivo.</p>"],
  "p1-niveis":["alta","<p><b>Institucional:</b> visão global e decisões estratégicas. <b>Intermediário:</b> coordenação das áreas e tradução das diretrizes. <b>Operacional:</b> execução das tarefas.</p><p>Habilidade <b>conceitual</b> ganha peso na cúpula; <b>técnica</b>, na operação; <b>humana</b> é necessária em todos os níveis.</p>"],
  "p1-podc":["alta","<p>Identifique a <b>ação que o gestor realmente fez</b>, e não a finalidade declarada. Pergunte: decidiu o que alcançar? Planejamento. Distribuiu pessoas ou recursos? Organização. Orientou a equipe? Direção. Comparou resultado com padrão? Controle.</p><p><b>Treino mental:</b> “para aumentar a produtividade, o gestor redistribuiu servidores”. A ação é redistribuir: organização.</p>"],
  "p1-plan":["alta","<p>Planejar é escolher antecipadamente objetivos e caminhos. Uma sequência didática: definir objetivos → diagnosticar situação → avaliar alternativas → escolher ações → acompanhar e revisar.</p><p><b>Objetivo</b> é o resultado desejado; <b>meta</b> é o objetivo mensurável e com prazo. Planejamento é processo; plano é seu produto.</p>"],
  "p1-org":["alta","<p>Organização como <b>entidade</b> é o conjunto de pessoas e recursos destinado a uma finalidade. Como <b>função</b> do PODC, é a estruturação do trabalho: dividir tarefas, alocar recursos e definir autoridade.</p><p>Separar setores ou delegar atribuições é organizar; orientar, motivar e liderar é dirigir.</p>"],
  "p2-direcao":["alta","<p>Direção transforma o plano em ação por meio das pessoas: liderança, comunicação, motivação e orientação. O foco não é desenhar a estrutura, mas conduzir quem executa o trabalho.</p><p><b>Exemplo:</b> explicar a meta e engajar a equipe é direção; designar formalmente os responsáveis é organização.</p>"],
  "p2-controle":["alta","<p>O controle identifica desvios e permite agir sobre eles. Comparar o desempenho real com a meta é controle, mesmo se o gestor ainda não tiver tomado medida corretiva.</p><p>Antes da atividade: preventivo. Durante: concomitante. Depois: posterior. O resultado alimenta o novo planejamento.</p>"],
  "p2-filosofias":["media","<p>Uma classificação doutrinária distingue planejamento de <b>satisfação</b> (resultado suficiente), de <b>otimização</b> (melhor resultado possível) e de <b>adaptação</b> (ajuste às mudanças do ambiente).</p><p>Não confunda essas orientações com os níveis estratégico, tático e operacional.</p>"],
  "p2-principios":["media","<p>Planejamento deve contribuir para os objetivos, orientar as demais funções, integrar as áreas e permitir ajustes. Não é uma atividade isolada da execução.</p><p>Uma boa decisão parte do cenário atual, compara alternativas e seleciona uma ação viável. Monitorar depois permite corrigir o plano.</p>"],
  "p2-niveis":["alta","<p><b>Macete:</b> toda a instituição = estratégico; setor = tático; tarefa = operacional. O alcance da decisão é mais decisivo do que uma palavra solta sobre prazo.</p><p>A direção estabelece a meta de ampliar atendimento; a área de TI prepara os sistemas; a equipe instala computadores em datas determinadas.</p>"],
  "p3-macro":["media","<p>PESTEL examina fatores do <b>macroambiente</b>: políticos, econômicos, sociais, tecnológicos, ecológicos/ambientais e legais. São externos à organização e influenciam suas decisões.</p><p>Nova legislação ou mudança demográfica pode representar oportunidade ou ameaça, conforme o impacto.</p>"],
  "p3-ambientes":["alta","<p><b>Interno:</b> recursos, processos, capacidades e fragilidades. <b>Microambiente:</b> atores externos próximos, como usuários, fornecedores e concorrentes. <b>Macroambiente:</b> fatores amplos, como economia e legislação.</p><p>Microambiente não é sinônimo de ambiente interno.</p>"],
  "p3-porter5":["media","<p>As cinco forças avaliam a estrutura competitiva de um setor: rivalidade entre concorrentes, ameaça de novos entrantes, ameaça de substitutos, poder de compradores e poder de fornecedores.</p><p>É análise do ambiente competitivo externo; SWOT é diagnóstico interno e externo.</p>"],
  "p3-porter3":["media","<p>Três estratégias genéricas: <b>liderança em custos</b> (menor custo), <b>diferenciação</b> (valor percebido distinto), <b>enfoque</b> (segmento específico, por custo ou diferenciação).</p><p>Não confunda a escolha de posicionamento com as cinco forças, que analisam a competição.</p>"],
  "p3-swot":["alta","<p>Use duas perguntas: o fator está dentro ou fora da organização? Ele favorece ou prejudica o objetivo? Interno favorável = força; interno desfavorável = fraqueza; externo favorável = oportunidade; externo desfavorável = ameaça.</p><p>SWOT faz o diagnóstico; não é execução do plano de ação.</p>"],
  "p3-bcg":["media","<p>A matriz BCG usa <b>crescimento do mercado</b> e <b>participação relativa</b>. Estrela: altos ambos; vaca leiteira: participação alta, crescimento baixo; interrogação: participação baixa, crescimento alto; cão/abacaxi: baixos ambos.</p><p>Ciclo de vida: introdução, crescimento, maturidade e declínio. É uma ideia relacionada, mas a BCG não se define por idade do produto.</p>"],
  "p4-gut":["alta","<p>GUT ajuda a ordenar problemas, não a desenhar soluções. Gravidade é o impacto; urgência é o prazo para agir; tendência é o que acontece se não agir.</p><p>Exemplo: 5 × 5 × 4 = 100, acima de 3 × 3 × 3 = 27. A primeira situação tem prioridade.</p>"],
  "p4-5w2h":["media","<p>5W2H transforma a decisão em ação: <b>o quê, por quê, onde, quando, quem, como e quanto custa</b>.</p><p>Exemplo: revisar cadastros (o quê), para remover inconsistências (por quê), no setor (onde), até sexta (quando), pela equipe (quem), com checklist (como), dentro do orçamento (quanto).</p>"],
  "p4-mapa":["alta","<p>O mapa estratégico conecta objetivos por relações de causa e efeito. A missão indica a razão de existir, a visão a situação futura desejada e os valores orientam comportamentos.</p><p>“Ser reconhecida até 2030” indica visão; “prestar assistência jurídica” indica missão.</p>"],
  "p4-bsc":["alta","<p>O BSC traduz a estratégia em objetivos, indicadores, metas e iniciativas nas quatro perspectivas. O mapa mostra como elas se relacionam; o indicador permite monitorar a evolução.</p><p>No setor público, resultados para cidadãos e sociedade podem ocupar o topo do mapa; recursos financeiros são meios, não a finalidade exclusiva.</p>"]
 };
 const data=window.BU_CADERNOS_VIDEO;data.versao=2;
 for(const aula of Object.values(data.aulas))for(const s of aula.secoes){
  const [p,html]=resumo[s.id];
  if(!s.p)s.p=p;
  s.resumo=[{id:s.id+'-resumo-v2',r:1,html}];
 }
})();

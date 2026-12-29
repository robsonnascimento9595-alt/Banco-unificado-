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
 {id:"p1-formal",t:"Organizações formais modernas: o que cai",i:828,f:977,st:"pendente"},
 {id:"p1-eficiencia",t:"Administração, eficiência e eficácia",i:977,f:1539,st:"pendente",p:"alta",theo:[
  {id:"p1-ef-t1",r:1,html:"<ul><li><b>Eficiência</b>: usar bem os recursos (meios, custo).</li><li><b>Eficácia</b>: atingir a meta (resultado).</li></ul>"},
  {id:"p1-ef-t2",html:"<p><b>Pegadinha FCC:</b> dá para ser eficaz sem ser eficiente. A meta foi batida, mas com desperdício.</p>"}]},
 {id:"p1-niveis",t:"Níveis, habilidades e organização formal x informal",i:1539,f:2418,st:"pendente"},
 {id:"p1-divisao",t:"Divisão do trabalho, departamentalização e integração",i:2765,f:3196,st:"pendente"},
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
 {id:"p3-macro",t:"Macroambiente e análise PESTEL",i:474,f:801,st:"pendente"},
 {id:"p3-ambientes",t:"Ambiente interno, micro e macroambiente",i:3311,f:3730,st:"pendente"},
 {id:"p3-porter5",t:"As cinco forças de Porter",i:3730,f:4168,st:"pendente"},
 {id:"p3-porter3",t:"Estratégias competitivas de Porter",i:4168,f:4566,st:"pendente"},
 {id:"p3-swot",t:"Diagnóstico e matriz SWOT",i:4617,f:5149,st:"pendente",p:"alta",theo:[
  {id:"p3-swot-t1",r:1,html:"<ul><li><b>Dentro</b> da organização: forças e fraquezas.</li><li><b>Fora</b> dela: oportunidades e ameaças.</li></ul>"},
  {id:"p3-swot-t2",html:"<p><b>Pegadinha FCC:</b> servidores mal treinados são <b>fraqueza</b> (interna). Lei nova que corta verba é <b>ameaça</b> (externa).</p>"}]},
 {id:"p3-bcg",t:"Matriz BCG e ciclo de vida",i:5149,f:6077,st:"pendente"}
]},
"xCNjpGu0iPk":{titulo:"Planejamento — Parte 3",assunto:"planejamento",secoes:[
 {id:"p4-gut",t:"Priorização de problemas com a matriz GUT",i:264,f:928,st:"pendente",p:"media",theo:[
  {id:"p4-gut-t1",r:1,html:"<p>Nota de 1 a 5 para <b>G</b>ravidade, <b>U</b>rgência e <b>T</b>endência. Multiplique: o maior resultado vem primeiro.</p>"},
  {id:"p4-gut-t2",html:"<p><b>Pegadinha FCC:</b> GUT <b>prioriza problemas</b>. SWOT faz <b>diagnóstico</b> interno e externo.</p>"}]},
 {id:"p4-5w2h",t:"Plano de ação com 5W2H",i:1673,f:2016,st:"pendente",p:"media"},
 {id:"p4-mapa",t:"Mapa estratégico, missão, visão e valores",i:2927,f:3220,st:"pendente",p:"alta",theo:[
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
  "p1-divisao":["alta","<p><b>Dividir o trabalho</b> gera especialização: cada pessoa faz uma parte, com mais produtividade. O risco é a pessoa perder a visão do todo.</p><p><b>Diferenciar</b> é separar em áreas (RH, finanças, marketing). <b>Integrar</b> é coordenar essas áreas para o mesmo objetivo. Departamentalizar é dividir na <b>horizontal</b>, agrupando pessoas, recursos e atividades. Tudo isso é organização <b>formal</b>.</p>"],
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

/* Piloto: SOMENTE 9KrLsj8eM-A. Leitura das legendas automáticas da aula inteira
   (2h02min) em 29/12/2026; os mapas são paráfrases didáticas, não transcrição
   ou cópia da lousa. Inclui esclarecimentos conceituais feitos nas questões.
   Os blocos anteriores, seus IDs e marcas continuam disponíveis. */
(function(){
 const a=window.BU_CADERNOS_VIDEO.aulas["9KrLsj8eM-A"];
 a.pilotoLousa=true;
 const card=(id,t,itens,tom="azul",r=1,nota="")=>({id,r,html:'<div class="bu-lousa-card" data-tom="'+tom+'"><h4>'+t+'</h4><ul>'+itens.map(x=>'<li>'+x+'</li>').join('')+'</ul>'+(nota?'<p class="bu-lousa-destaque">'+nota+'</p>':'')+'</div>'});
 const fluxo=(id,t,passos)=>({id,r:1,html:'<div class="bu-lousa-card bu-lousa-flow" data-tom="azul"><h4>'+t+'</h4><ol>'+passos.map(x=>'<li>'+x+'</li>').join('')+'</ol></div>'});
 const complemento=(id,html,r=0)=>({id,r,html:'<div class="bu-lousa-extra">'+html+'</div>'});
 const sections=[
  {id:"p2-direcao",p:"alta",lousa:[
   card("p2-lousa-direcao","DIREÇÃO · 3ª função do PODC",["<b>Foco:</b> pessoas e relações interpessoais.","<b>Finalidade:</b> colocar o trabalho em execução, mobilizando a equipe em função dos objetivos.","<b>Meios:</b> liderança, motivação, comunicação, treinamento, orientação e condução de esforços.","Planejamento e organização preparam; direção põe o plano em funcionamento."],"azul"),
   card("p2-lousa-podc1","P · PLANEJAR",["<b>Ideias e futuro</b> → objetivos, metas, estratégias.","Diagnosticar organização e ambiente; decidir o caminho."],"preto"),
   card("p2-lousa-podc2","O · ORGANIZAR",["<b>Recursos e estrutura</b> → organizar a divisão do trabalho, repartir responsabilidades e autoridade, definir hierarquias.","Departamentos, organograma, cadeia de comando e amplitude administrativa."],"azul"),
   card("p2-lousa-podc3","D · DIRIGIR",["<b>Pessoas e execução</b> → atuar sobre o trabalho por liderança, motivação e orientação.","Mobilizar recursos já organizados."],"roxo"),
   card("p2-lousa-podc4","C · CONTROLAR",["<b>Resultados</b> → medir, comparar, corrigir.","Identificar desvio e realimentar o plano."],"preto"),
   card("p2-lousa-lideranca","ATENÇÃO À AÇÃO DO GESTOR",["Alocar pessoas ou atribuir responsabilidades: organização.","Mobilizar a equipe para executar tarefas: direção.","Analisar o ambiente para definir a estratégia: planejamento.","Julgar resultados frente ao objetivo: controle.","A liderança situacional ajusta a condução às circunstâncias."],"roxo",1,"Esclarecimentos da aula: 15:10–34:56; o professor distingue a ação realizada da palavra isolada.")
  ],complemento:[
   complemento("p2-lousa-direcao-theo","<p><b>Macete FCC:</b> considere o verbo principal, não a intenção. “Para melhorar o atendimento, distribuiu servidores entre guichês” = <b>organização</b>; “orientou os servidores sobre a meta” = <b>direção</b>.</p>",1),
   complemento("p2-lousa-direcao-ambiguo","<p><b>Cuidado:</b> delegar, treinar e mobilizar têm sobreposições conforme o contexto e a abordagem doutrinária. Distribuição formal de autoridade integra a organização; condução das pessoas durante a execução aponta para direção. Não use gatilhos de maneira automática.</p>")
  ]},
  {id:"p2-controle",p:"alta",lousa:[
   card("p2-lousa-controle-formas","TRÊS SENTIDOS DE CONTROLE",["<b>Restritivo:</b> conter desvios indesejáveis.","<b>Autorregulação:</b> mecanismo que mantém uma condição dentro do limite.","<b>Administrativo:</b> relacionar o desempenho ao que a organização pretende alcançar."],"preto",1,"Para o PODC, o terceiro sentido é o principal."),
   fluxo("p2-lousa-controle-etapas","PROCESSO DE CONTROLE · 4 ETAPAS",["<b>Fixar a referência:</b> padrões e indicadores.","<b>Observar:</b> mensurar o desempenho real.","<b>Confrontar:</b> comparar o realizado ao esperado.","<b>Intervir:</b> adotar a medida corretiva necessária."]),
   card("p2-lousa-controle-usos","FINALIDADES E APLICAÇÕES",["Assegurar resultados coerentes com os objetivos.","Proteger patrimônio e reduzir desperdícios.","Manter padrões de qualidade e avaliar desempenho.","Prevenir ou corrigir desvios e limitar excessos.","O controle é feito nos níveis estratégico, tático e operacional."],"azul"),
   card("p2-lousa-controle-indicadores","INDICADORES · INFORMAÇÃO, NÃO DECISÃO",["Medem a situação; evidenciam problemas e evolução.","Ajudam a estabelecer metas e embasam decisões.","Não escolhem nem executam uma solução por si mesmos.","Planejamento pode definir os indicadores; controle usa as referências e mede o resultado. A definição também é descrita como primeira etapa do controle."],"roxo",1,"Pontos aprofundados durante os exercícios: 40:27–56:27.")
  ],complemento:[
   complemento("p2-lousa-controle-theo","<p><b>Quadro FCC:</b> controle preventivo (antes) · concomitante (durante) · posterior (depois). As fases do processo não se confundem com o momento em que o controle ocorre.</p>",1),
   complemento("p2-lousa-controle-ex","<p><b>Exemplo:</b> meta de 100 atendimentos → medição de 80 → diferença de 20 → redistribuição de recursos como ação corretiva. A comparação identifica o desvio; o ajuste executado pode mobilizar outra função administrativa.</p>")
  ]},
  {id:"p2-filosofias",p:"alta",lousa:[
   card("p2-lousa-conservador","CONSERVADOR",["<b>Objetivo:</b> estabilidade e manutenção do estado atual.","Busca um desempenho satisfatório, sem alterações radicais.","Prioriza corrigir falhas internas e manter práticas existentes.","<b>Base:</b> retrospectiva; utiliza a experiência passada como referência."],"preto"),
   card("p2-lousa-otimizante","OTIMIZANTE",["<b>Objetivo:</b> inovação, adaptabilidade e melhores resultados.","Melhora práticas e aproveita recursos de modo mais produtivo.","Pode reduzir insumos para manter o desempenho ou maximizar desempenho com os meios disponíveis.","<b>Base:</b> incremental; aperfeiçoamento contínuo."],"azul"),
   card("p2-lousa-adaptativo","ADAPTATIVO",["<b>Objetivo:</b> preparar-se para o futuro e contingências.","Compatibiliza interesses de diferentes partes.","Ajusta-se às necessidades do ambiente e diminui a dependência exclusiva da experiência passada.","<b>Base:</b> aderente ao ambiente, com orientação prospectiva."],"roxo"),
   card("p2-lousa-filosofias-compara","NÃO CONFUNDA A NOMENCLATURA",["Conservador: preservar e reparar.","Otimizante: melhorar e inovar.","Adaptativo: preparar para contingências e conciliar interesses."],"preto",1,"A aula apresenta as filosofias de Ackoff usando a nomenclatura atribuída a Chiavenato; outros autores podem empregar termos diferentes.")
  ],complemento:[
   complemento("p2-lousa-filosofias-theo","<p><b>Pegadinha:</b> a palavra “adaptar” não torna automaticamente o planejamento adaptativo. Se o contexto é aperfeiçoamento de práticas e inovação para obter desempenho melhor, é <b>otimizante</b>. Se trata de contingências futuras e interesses de várias partes, é <b>adaptativo</b>.</p>",1),
   complemento("p2-lousa-filosofias-ex","<p><b>Exemplo:</b> corrigir um processo mantendo a estrutura (conservador); redesenhar a rotina para gastar menos (otimizante); preparar alternativas diante de mudanças futuras no atendimento (adaptativo).</p>")
  ]},
  {id:"p2-principios",p:"alta",lousa:[
   card("p2-lousa-principios-gerais","PRINCÍPIOS GERAIS",["<b>Contribuição:</b> servir aos objetivos organizacionais.","<b>Precedência:</b> orientar as demais funções administrativas.","<b>Influência e abrangência:</b> repercutir na organização.","<b>Desempenho:</b> buscar eficiência, eficácia e efetividade."],"preto"),
   card("p2-lousa-principios-especificos","PRINCÍPIOS ESPECÍFICOS",["<b>Participativo:</b> incorporar a colaboração dos envolvidos.","<b>Coordenado:</b> harmonizar as diferentes atividades.","<b>Integrado:</b> conectar os níveis organizacionais.","<b>Permanente:</b> processo contínuo, sujeito a revisões."],"azul",1,"Classificação apresentada na aula a partir de Djalma de P. R. de Oliveira."),
   fluxo("p2-lousa-planejamento-etapas","ETAPAS DO PLANEJAMENTO · SEQUÊNCIA APRESENTADA",["Estabelecer objetivos.","Diagnosticar a situação em relação aos objetivos.","Construir premissas sobre cenários futuros.","Considerar alternativas para chegar ao resultado.","Escolher a alternativa.","Implementar e avaliar a ação."]),
   card("p2-lousa-planejamento-premissas","PREMISSAS E CENÁRIOS",["Cenários são possibilidades futuras, não certezas.","Os passos e nomes podem variar entre autores.","Não confundir planejamento (processo) e plano (produto)."],"roxo",1,"Sequência atribuída pelo professor a Chiavenato; não é uma fórmula universal.")
  ],complemento:[
   complemento("p2-lousa-principios-theo","<p><b>Macete:</b> nos princípios específicos, pense em <b>PCIP</b>: participativo, coordenado, integrado e permanente. “Com participação dos colaboradores” indica o específico participativo.</p>",1),
   complemento("p2-lousa-principios-efeitos","<p>Eficiência = relação entre resultado e recursos; eficácia = cumprimento da meta; efetividade = impacto produzido. Essas dimensões são diferentes e podem coexistir.</p>")
  ]},
  {id:"p2-niveis",p:"alta",lousa:[
   card("p2-lousa-nivel-est","ESTRATÉGICO",["<b>Nível:</b> institucional ou cúpula.","<b>Quem:</b> direção / alta administração.","<b>Abrangência:</b> instituição inteira e sua relação com o ambiente externo.","<b>Orientação:</b> interna e externa; longo prazo.","<b>Forma:</b> global, sistêmica, transversal, abrangente e pouco detalhada.","<b>Risco:</b> maior incerteza e imprevisibilidade.","<b>Habilidade predominante:</b> conceitual (visão sistêmica, alternativas e decisões complexas)."],"preto",1,"Toda a organização → longo prazo → maior incerteza."),
   card("p2-lousa-nivel-tat","TÁTICO",["<b>Nível:</b> intermediário, departamental ou funcional.","<b>Quem:</b> gerências de áreas.","<b>Abrangência:</b> unidade ou departamento (RH, finanças, marketing, produção).","<b>Orientação:</b> interna; médio prazo.","<b>Forma:</b> mais detalhada que a estratégica, menos que a operacional.","<b>Risco:</b> intermediário.","<b>Habilidade:</b> humana/interpessoal; ponte entre cúpula e execução."],"azul",1,"Setor → médio prazo → traduz diretrizes."),
   card("p2-lousa-nivel-ope","OPERACIONAL",["<b>Nível:</b> operações e supervisão.","<b>Quem:</b> supervisores e responsáveis pela execução.","<b>Abrangência:</b> atividades, tarefas, métodos, procedimentos e rotina.","<b>Orientação:</b> interna e micro-orientada; curto prazo.","<b>Forma:</b> específica, analítica e detalhada.","<b>Risco:</b> menor incerteza; rotina mais previsível.","<b>Habilidade:</b> técnica; domínio de métodos, equipamentos e normas."],"roxo",1,"Tarefa → curto prazo → execução da rotina."),
   card("p2-lousa-nivel-comparar","RELAÇÃO ENTRE OS NÍVEIS",["Da cúpula à operação: diminui a amplitude e aumenta o detalhamento.","Da cúpula à operação: encurta-se o prazo e tende a cair a incerteza.","Os três níveis têm objetivos e meios para alcançá-los; não é exclusividade da cúpula.","Todas as funções do PODC podem existir em todos os níveis."],"azul"),
   card("p2-lousa-nivel-alertas","ANÁLISE DE QUESTÕES",["Estratégico não equivale a previsão certa: longo prazo e ambiente externo aumentam a incerteza.","Tática como meio de ação não é sinônimo do nível tático.","Na explicação da aula: projeção aproveita dados anteriores; predição pode apoiar-se na experiência e no juízo. A terminologia depende da referência."],"preto",1,"Esclarecimentos da aula: 1:35:21–1:46:11.")
  ],complemento:[
   complemento("p2-lousa-niveis-theo","<p><b>Regra de ouro FCC:</b> procure primeiro o <b>alcance do planejamento</b>. Instituição inteira = estratégico; departamento = tático; tarefa = operacional. Prazo e nível de detalhe confirmam a resposta.</p>",1),
   complemento("p2-lousa-niveis-ex","<p><b>Exemplo da Defensoria:</b> expandir o acesso à justiça no interior → estratégico. A área de tecnologia estabelece um plano para apoiar a expansão → tático. A equipe define a agenda de instalação dos equipamentos → operacional.</p>"),
   complemento("p2-lousa-niveis-hab","<p><b>Precisão doutrinária:</b> habilidades humanas são úteis nos três níveis; a comparação é de ênfase, não de exclusividade.</p>")
  ]},
  {id:"p2-identidade",t:"Missão, visão e valores",i:6400,f:6937,p:"alta",st:"pendente",lousa:[
   card("p2-lousa-missao","MISSÃO",["<b>Por que existe?</b> delimita o propósito e o campo de atuação.","Expressa a contribuição da organização à sociedade e orienta sua atividade cotidiana.","Relaciona-se com a razão de ser, não com um destino futuro."],"preto",1,"Pergunta: para que existimos?"),
   card("p2-lousa-visao","VISÃO",["<b>Aonde quer chegar?</b> representa o futuro desejado.","Deve ser inspiradora, alcançar o que se pretende construir e permanecer viável.","É diferente de mera descrição do presente."],"azul",1,"Pergunta: o que queremos nos tornar?"),
   card("p2-lousa-valores","VALORES",["<b>Como agir?</b> princípios, convicções e padrões que guiam o comportamento.","Orientam decisões e a maneira de cumprir a missão.","São definidos no nível estratégico."],"roxo",1,"Pergunta: no que acreditamos?"),
   card("p2-lousa-identidade-ex","APLICAÇÃO AO SETOR PÚBLICO",["A aula usa a Justiça Eleitoral para explicar finalidade institucional, futuro desejado e princípios.","Uma instituição pode ter como propósito garantir direitos, buscar reconhecimento pela qualidade e adotar ética e transparência como valores."],"azul")
  ],complemento:[
   complemento("p2-lousa-identidade-theo","<p><b>Macete FCC:</b> missão = propósito; visão = futuro; valores = princípios. Exemplo didático (não declaração oficial da DPE-AM): garantir assistência jurídica, tornar-se referência em atendimento, agir com ética e respeito.</p>",1)
  ]},
  {id:"p2-diagnostico",t:"Diagnóstico estratégico e ferramentas de análise",i:6937,f:7121,p:"alta",st:"pendente",lousa:[
   card("p2-lousa-diagnostico-interno","AMBIENTE INTERNO",["O que a organização possui ou controla mais diretamente: recursos, capacidades e processos.","Na SWOT, observar forças e fraquezas."],"preto"),
   card("p2-lousa-diagnostico-micro","MICROAMBIENTE · EXTERNO PRÓXIMO",["Atores e relações do setor em que a organização atua.","Ferramenta: cinco forças de Porter (análise da competição/setor)."],"azul"),
   card("p2-lousa-diagnostico-macro","MACROAMBIENTE · EXTERNO AMPLO",["Mudanças e tendências que afetam várias organizações.","Ferramenta: PESTEL (política, economia, sociedade, tecnologia, ambiente e legislação)."],"roxo"),
   card("p2-lousa-diagnostico-swot","SWOT / FOFA",["Interno: forças e fraquezas.","Externo: oportunidades e ameaças.","Ferramenta combina as duas perspectivas para apoiar decisões estratégicas."],"azul",1,"Diagnóstico é coleta e análise de informações; não é ainda a execução do plano.")
  ],complemento:[
   complemento("p2-lousa-diagnostico-theo","<p><b>Regra FCC:</b> PESTEL = macroambiente; Porter = ambiente competitivo; SWOT = interno + externo. Interno é mais gerenciável; o externo não está sob controle direto da organização.</p>",1),
   complemento("p2-lousa-diagnostico-conclusao","<p><b>Conclusão:</b> planejamento estratégico reúne propósito, futuro, valores e diagnóstico para estabelecer objetivos e orientar ações. Controles posteriores verificam se os resultados se aproximaram dos objetivos.</p>",1)
  ]}
 ];
 for(const novo of sections){
  const existente=a.secoes.find(s=>s.id===novo.id);
  if(existente)Object.assign(existente,{p:novo.p,lousa:novo.lousa,lousaComplemento:novo.complemento});
  else {const {complemento,...s}=novo;a.secoes.push({...s,lousaComplemento:complemento});}
 }
 window.BU_CADERNOS_VIDEO.versao=3;
})();


/* Continuidade didática e revisão seletiva — complementos originais do Theo.
   Não altera minutagens, IDs existentes, textos grifados ou status de conferência. */
(function(){
 const d=window.BU_CADERNOS_VIDEO;
 const links=[
 ["DP01U65Gntk","p1-formal","Começo da trilha: compreender a organização, seus recursos e níveis antes de estudar as funções administrativas."],
 ["9KrLsj8eM-A","p2-direcao","Retomada da parte 1: planejamento define o rumo e organização estrutura os meios. Agora estudamos direção e controle, depois aprofundamos o planejamento."],
 ["lUP66GyFVqQ","p3-macro","Na parte anterior vimos missão, visão, valores e diagnóstico. Agora detalhamos as ferramentas que identificam fatores internos e externos."],
 ["xCNjpGu0iPk","p4-gut","Depois do diagnóstico, é preciso priorizar problemas, definir ações e acompanhar a estratégia por indicadores."]
 ];
 for(const [vid,id,html] of links){
  const s=d.aulas[vid].secoes.find(x=>x.id===id);
  const k=s.lousa?.length?"lousaComplemento":"theo";
  s[k]=[{id:id+"-ponte-v4",html:"<p><b>Conexão da apostila:</b> "+html+"</p>"},...(s[k]||[])];
 }
 const a=d.aulas["9KrLsj8eM-A"];
 const essenciais=new Set(["p2-lousa-direcao","p2-lousa-controle-etapas","p2-lousa-controle-indicadores","p2-lousa-filosofias-compara","p2-lousa-principios-gerais","p2-lousa-principios-especificos","p2-lousa-planejamento-etapas","p2-lousa-nivel-est","p2-lousa-nivel-tat","p2-lousa-nivel-ope","p2-lousa-missao","p2-lousa-visao","p2-lousa-valores","p2-lousa-diagnostico-swot"]);
 for(const s of a.secoes)for(const b of s.lousa||[])b.r=essenciais.has(b.id)?1:0;
 const add=(id,html)=>{const s=a.secoes.find(x=>x.id===id);s.lousaComplemento.push({id:id+"-treino-v4",r:1,html:"<div class='bu-lousa-extra'>"+html+"</div>"})};
 add("p2-controle","<p><b>Decisão em prova:</b> definir objetivos e meios é planejamento; estabelecer padrões de desempenho como etapa do processo de controle também é controle. Leia o objeto da pergunta e a classificação adotada. Corrigir desvios para assegurar metas é controle; redistribuir atribuições, quando a questão destaca a estrutura do trabalho, é organização.</p>");
 add("p2-niveis","<p><b>Memorize:</b> estratégico = longo prazo e instituição; tático = médio prazo e departamento; operacional = curto prazo e tarefas. Os prazos são relativos à organização, não números fixos.</p>");
 add("p2-diagnostico","<p><b>Próxima aula:</b> aprofundar PESTEL, Porter e SWOT; depois transformar o diagnóstico em prioridades e planos de ação com GUT, 5W2H e BSC.</p>");
 d.versao=4;
})();

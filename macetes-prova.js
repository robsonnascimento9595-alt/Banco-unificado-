/* Macetes didáticos independentes dos gabaritos. Não alterar questão nem revisão legislativa.
 * Cada bloco: [conceito, associação, explicação]. A seleção usa enunciado/assunto
 * e resposta correta, nunca as alternativas erradas. O HTML só é exibido na correção autorizada.
 */
(function(root){
'use strict';
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rule=(key,pattern,blocks,trap)=>({key,pattern,blocks,trap});
const R=[
rule('gut',/matriz gut|gravidade.{0,20}urgencia.{0,20}tendencia/,[
 ['Matriz GUT','GUT = Gravidade, Urgência, Tendência.','Qual problema pesa mais, precisa de ação antes e tende a piorar? Priorize esses três critérios.'],
 ['SWOT','OA = O AR vem de fora; FF = Ficam Fechadas dentro de casa.','Oportunidades e ameaças são externas; forças e fraquezas, internas. SWOT diagnostica ambientes.']],'GUT prioriza problemas; SWOT diagnostica o cenário.'),
rule('swot',/\bswot\b|\bfofa\b|analise (dos )?ambientes? interno e externo|oportunidades e (as )?ameacas|forcas e (as )?fraquezas/,[
 ['Ambiente externo','OA — O AR vem de fora.','🌬️ Imagine o vento entrando pela janela. Oportunidades e Ameaças: fatores externos que a organização monitora, mas não comanda sozinha.'],
 ['Ambiente interno','FF — Ficam Fechadas dentro de casa.','🏠 Forças e Fraquezas: recursos, cultura, competências e deficiências da própria organização.']],'Primeiro pergunte de onde vem o fator; depois se ele ajuda ou atrapalha.'),
rule('bsc',/balanced scorecard|\bbsc\b|mapa estrategico/,[
 ['BSC','Imagine um carro: dinheiro, passageiro, motor e motorista.','Financeira, clientes, processos internos, aprendizado e crescimento. São as quatro perspectivas clássicas.'],
 ['Mapa estratégico','O motorista aprende, o motor melhora, o passageiro fica satisfeito.','As perspectivas se conectam à estratégia; não são apenas metas financeiras.']],'A ordem causal e os indicadores dependem do mapa da organização.'),
rule('niveis',/planejamento.{0,40}(tatico|estrategico|operacional)|\bplanejamento\b.{0,100}(longo prazo|medio prazo|departamento)|nivel (tatico|estrategico|operacional)/,[
 ['Estratégico','ESTRATÉGICO = estrela no céu.','Olha de cima: a organização inteira, rumo e horizonte mais amplo.'],
 ['Tático','TÁTICO = técnico de um time.','Transforma a estratégia em planos de uma área/departamento; normalmente médio prazo.'],
 ['Operacional','OPERACIONAL = mão na operação.','Detalha as tarefas, rotinas e execução do dia a dia.']],'Foco e abrangência distinguem os níveis melhor que um prazo isolado.'),
rule('podc',/\bpodc\b|funcoes administrativas|processo organizacional|planejamento.{0,55}organizacao.{0,55}(direcao|supervisao)|funcoes (do administrador|gerenciais)/,[
 ['Planejamento','P = Pensar antes.','Definir metas, antecipar ações e escolher o caminho.'],
 ['Organização','O = Organizar a casa.','Dividir tarefas e distribuir recursos e responsabilidades.'],
 ['Direção','D = Dar direção à equipe.','Liderar, orientar, comunicar e motivar pessoas.'],
 ['Controle','C = Conferir.','Comparar o realizado com o previsto e corrigir desvios.']],'Pergunte QUAL AÇÃO foi realizada, não apenas qual era a intenção do gestor.'),
rule('pdca',/\bpdca\b|ciclo de deming/,[
 ['P / D','Planeje e Dê partida.','P = Plan (planejar); D = Do (executar).'],
 ['C / A','Confira e Ajuste.','C = Check (verificar); A = Act (agir corretivamente ou padronizar).']],'Check mede; Act age sobre o que foi medido.'),
rule('tres-es',/eficiencia|eficacia|efetividade/,[
 ['Eficiência','EFICIÊNCIA = fazer sem desperdiçar.','Relação entre recursos/meios e o produto obtido.'],
 ['Eficácia','EFICÁCIA = acertar o alvo.','Alcançar a meta, independentemente do custo.'],
 ['Efetividade','EFETIVIDADE = efeito na vida.','Impacto ou transformação concreta produzida na realidade.']],'Imagine bater a meta gastando muito: eficaz, mas não necessariamente eficiente.'),

rule('comunicacao',/comunicacao (descendente|ascendente|horizontal)|fluxo de comunicacao/,[
 ['Descendente','Chuva cai de cima para baixo.','Chefias transmitem instruções à equipe.'],
 ['Ascendente','Elevador sobe.','Equipe envia informações e feedback à chefia.'],
 ['Horizontal','Linha reta entre colegas.','Comunicação entre pessoas do mesmo nível.']],'Olhe de onde saiu e para onde foi a mensagem.'),
rule('indicadores',/indicador(es)? de desempenho|gestao por resultados|produtividade/,[
 ['Indicador','O indicador é o termômetro; a meta, a temperatura desejada.','Indicador mede; meta define o resultado esperado.'],
 ['Produtividade','Produção dividida pelos recursos.','Observe a relação entre o que se entrega e o que se usa.']],'Não confunda instrumento de medição, meta e resultado.'),
rule('controle-social',/controle social|transparencia (ativa|passiva)|participacao da sociedade civil/,[
 ['Controle social','SOCIAL = sociedade fiscaliza.','Conselhos, ouvidorias, audiências e demais instrumentos de participação.'],
 ['Transparência ativa x passiva','Ativa antecipa; passiva responde ao pedido.','Divulgação sem requerimento versus atendimento da solicitação.']],'Não confunda fiscalização do cidadão com controle interno do órgão.'),
rule('materiais',/classificacao de materiais|gestao de estoques|cadeia logistica|gestao de suprimentos|administracao de materiais/,[
 ['Classificação','Identificar, Codificar, Cadastrar, Catalogar.','Organize a identidade e o registro dos materiais; modelos podem variar.'],
 ['Suprimento','Abastecer é pôr combustível no estoque.','Pesquisa de fornecedores, aquisição e suprimentos.']],'Classificar materiais não é o mesmo que controlar quantidade em estoque.'),
rule('qualidade',/gestao da qualidade|sistema de gestao da qualidade|certificacao da qualidade|edwards deming/,[
 ['Qualidade','Padronizar para repetir o acerto; melhorar para não parar.','Processos consistentes e melhoria contínua para atender necessidades.'],
 ['Foco no cidadão','Qualidade é percebida por quem recebe.','Considere requisitos, confiabilidade e experiência do usuário.']],'Certificar não elimina automaticamente todos os defeitos.'),
rule('conflito',/gestao de conflitos|abordagem interacionista|transigencia/,[
 ['Interacionista','Um pouco de faísca evita a equipe parada.','Admite conflito funcional em nível adequado para mudança e inovação.'],
 ['Transigência','Cada parte cede um pedaço.','Compromisso com concessões mútuas.'],
 ['Colaboração','Juntos procuram uma saída que atenda a todos.','Busca integrar interesses, mais do que apenas ceder.']],'Identifique a teoria ou a técnica que o enunciado pede.'),
rule('lider-situacional',/hersey|blanchard|fiedler|fiediler|blake.*mouton|grid gerencial/,[
 ['Hersey e Blanchard','A dose de direção muda com o seguidor.','Observe o desenvolvimento do seguidor e sua necessidade de apoio.'],
 ['Fiedler','Três peças: relação, tarefa, poder.','Relação líder-liderados, estrutura da tarefa e poder de posição.'],
 ['Blake e Mouton','Dois eixos: gente e produção.','A grade cruza preocupação com pessoas e com produção.']],'Associe a característica ao autor correto.'),
rule('controle-adm',/controle (interno|externo|judicial|legislativo|administrativo)|controle da administracao/,[
 ['Interno','Fiscal da própria casa.','Controle dentro da estrutura/poder correspondente.'],
 ['Externo','Olhar de fora.','Controle por outra instância, nos limites de sua competência.'],
 ['Judicial','Juiz verifica legalidade.','Não se confunde com substituição do mérito legítimo da Administração.']],'Identifique quem controla, objeto e extensão do controle.'),
rule('responsabilidade',/responsabilidade civil do estado|teoria do risco administrativo|responsabilidade objetiva/,[
 ['Objetiva','Dano + conduta + nexo.','Não exige provar culpa do agente na hipótese constitucional objetiva.'],
 ['Regresso','Quem paga pode voltar contra o agente.','Regresso nos casos constitucionais de dolo ou culpa.']],'Diferencie responsabilidade perante a vítima e regresso contra o agente.'),
rule('improbidade',/improbidade administrativa|enriquecimento ilicito|lesao ao erario/,[
 ['Improbidade','Olhe o tipo, não apenas a ilegalidade.','Compare com a hipótese legal e o elemento subjetivo exigido.'],
 ['Três famílias','Enriquecer indevidamente, lesar o erário, violar tipos de princípios.','Diferencie as categorias da Lei 8.429 conforme a redação aplicável.']],'Nem toda ilegalidade é improbidade. Confira tipo e corte legislativo.'),
rule('nacionalidade',/nacionalidade|brasileiro nato|brasileiro naturalizado/,[
 ['Nato x naturalizado','Nato: vínculo originário; naturalizado: adquirido.','Leia as condições constitucionais de cada forma.'],
 ['Cargos privativos','Nato só nas hipóteses que a Constituição lista.','Não presuma que qualquer cargo público exige nacionalidade originária.']],'Confira exceções constitucionais e não use regras revogadas.'),
rule('politicos',/direitos politicos|voto facultativo|alistamento eleitoral|inelegibilidade/,[
 ['Votar x ser votado','Votar = capacidade ativa; ser votado = passiva.','Alistabilidade e elegibilidade são requisitos distintos.'],
 ['Idade','Não misture idade para o voto e para o cargo.','Confira a faixa etária e as condições de cada hipótese no art. 14.']],'Facultatividade, inelegibilidade e suspensão não são equivalentes.'),
rule('estado',/competencia (privativa|concorrente|comum|exclusiva)|organizacao do estado/,[
 ['Comum x concorrente','Comum = cuidar; concorrente = legislar.','Comum é competência material; concorrente é legislativa nas matérias constitucionais.'],
 ['Privativa','P de privativa: possível delegação só na hipótese constitucional.','Verifique o ente e dispositivo específico.']],'Não confunda executar com legislar.'),
rule('proc-leg',/processo legislativo|medida provisoria|emenda constitucional/,[
 ['Espécie normativa','Antes de contar votos, dê nome ao projeto.','Identifique se é PEC, LC, LO ou MP.'],
 ['Quórum','Absoluta olha o total; simples olha os votos na sessão com quórum.','A maioria exigida e etapas variam conforme a espécie.']],'Não transplante o quórum ou a iniciativa de uma espécie para outra.'),
rule('verbos',/tempos? verba(is|l)|modo verbal|verbo(s)? no|correlacao verbal/,[
 ['Tempo verbal','Passado, agora, depois.','Localize o fato na linha do tempo e sua relação com os demais verbos.'],
 ['Modo verbal','Certeza, hipótese ou ordem.','Indicativo, subjuntivo e imperativo exprimem valores diferentes conforme o contexto.']],'Na reescrita, preserve sentido temporal e modalidade.'),
rule('pronomes',/pronome|colocacao pronominal/,[
 ['Pronome','Seta apontando para o referente.','Pergunte a quem ou a que termo ele se refere.'],
 ['Colocação','Palavra atrativa puxa o pronome.','Negação e certos subordinadores estão entre os fatores de próclise; confira demais condições.']],'Não escolha a referência apenas pelo substantivo mais próximo.'),
rule('regencia',/regencia|preposicao exigida/,[
 ['Regência','O verbo ou nome escolhe a ponte.','Veja se o termo exige preposição e qual.'],
 ['Crase','Duas peças antes do acento.','A preposição a deve encontrar artigo ou demonstrativo compatível.']],'Mudança de sentido do verbo pode mudar sua regência.'),
rule('interpretacao',/interpretacao de texto|infere.se|depreende.se|autor do texto|ideia central/,[
 ['Interpretação','Texto é a cerca: não pule para fora.','Localize indícios que autorizem a conclusão; não acrescente opinião pessoal.'],
 ['Inferência','Ligue os pontos que o texto realmente deu.','Inferir não é adivinhar; a conclusão deve ser sustentada.']],'Desconfie de ampliações, restrições e absolutos ausentes no texto.'),
rule('governanca',/governanca|governabilidade|accountability/,[
 ['Governabilidade','Governo tem BASE.','Condições políticas e apoio para governar.'],
 ['Governança','Governo tem CAPACIDADE.','Direção, monitoramento e mecanismos que orientam a gestão e os resultados.'],
 ['Accountability','Conta + responsabilidade.','Prestar contas, dar transparência e responder pelos atos.']],'Apoio político ≠ capacidade de gerir ≠ prestação de contas.'),
rule('modelos',/patrimonialista|patrimonialismo|burocratico|gerencial|nova gestao publica|reforma do aparelho/,[
 ['Patrimonialismo','O governante acha que o patrimônio público é dele.','Confusão público/privado, favorecimento pessoal.'],
 ['Burocrático','BURO = balcão, papel e procedimento.','Impessoalidade, mérito, regras e controle de processos.'],
 ['Gerencial','GERENCIAL = gerente de resultados.','Eficiência, resultados e qualidade para o cidadão.']],'O gerencial não elimina legalidade nem todo controle de procedimentos.'),
rule('estruturas',/estrutura (matricial|funcional|divisional|linear)|departamentalizacao|cadeia escalar/,[
 ['Funcional','FUNÇÃO = pessoas da mesma função na mesma sala.','Agrupa por especialidade: RH, financeiro, jurídico.'],
 ['Divisional','DIVISÃO = cada divisão tem seu próprio mini-negócio.','Organiza por produto, região, cliente ou resultado.'],
 ['Matricial','MATRIZ = linhas cruzadas.','Combina dimensões, como chefia funcional e projeto; pode gerar dupla autoridade.'],
 ['Cadeia escalar','ESCADA de autoridade.','Linha formal de comando do topo à base.']],'Não confunda o desenho da estrutura com a departamentalização ou com unidade de comando.'),
rule('competencias',/gestao por competencias|mapeamento de competencias|conhecimentos,? habilidades e atitudes|gestao de competencias/,[
 ['CHA','CHA: sei, sei fazer, quero fazer.','Conhecimentos, Habilidades e Atitudes.'],
 ['Mapeamento','Mapa mostra o que falta.','Compare competências necessárias com as disponíveis para identificar lacunas.']],'Mapear não é executar a capacitação: é descobrir a necessidade.'),
rule('clima',/clima organizacional|cultura organizacional|ritos? regularmente|valores organizacionais/,[
 ['Cultura','CULTURA = raízes da árvore.','Valores, crenças, pressupostos e práticas compartilhadas.'],
 ['Clima','CLIMA = tempo de hoje.','Percepção do ambiente pelos membros; pode mudar mais rapidamente.']],'Não use clima e cultura como sinônimos.'),
rule('xy',/mcgregor|teoria x|teoria y/,[
 ['Teoria X','X = chefe cruza os braços, desconfiado.','Pressupõe aversão ao trabalho e necessidade de controle.'],
 ['Teoria Y','Y = braços abertos para autonomia.','Admite autodireção, iniciativa e responsabilidade em condições adequadas.']],'São pressupostos da teoria, não verdade sobre todo trabalhador.'),
rule('maslow',/maslow|hierarquia das necessidades/,[
 ['Maslow','Comer, proteger, pertencer, ser reconhecido, realizar-se.','Fisiológicas → segurança → sociais → estima → autorrealização.'],
 ['Estima x autorrealização','Estima = aplausos; autorrealização = desenvolver potencial.','Reconhecimento não é o mesmo que realizar o próprio potencial.']],'A pirâmide é modelo teórico, não sequência rígida universal.'),
rule('herzberg',/herzberg|fatores higienicos|fatores motivacionais/,[
 ['Higiênicos','Higiene evita o mal-estar.','Salário, condições, políticas e relações evitam insatisfação.'],
 ['Motivacionais','Motivo para crescer.','Realização, reconhecimento, responsabilidade e desenvolvimento favorecem satisfação.']],'Ausência de insatisfação não é automaticamente motivação.'),
rule('lideranca',/lideranca (autocratica|democratica|liberal)|estilo de lideranca|poder de tomar decisao|lideranca orientada/,[
 ['Autocrática','AUTO = o líder decide sozinho.','Decisão centralizada.'],
 ['Democrática','DEMO = o grupo participa.','Participação na decisão com a equipe.'],
 ['Liberal','LIVRE = equipe com ampla autonomia.','Menor intervenção direta do líder.']],'Identifique quem decide; orientação para tarefa pode aparecer em outras teorias.'),
rule('pert',/\bpert\b|\bcpm\b|caminho critico|program evaluation/,[
 ['PERT','P de Probabilidade.','Estima duração com três cenários: otimista, mais provável e pessimista (média ponderada).'],
 ['CPM','C de Crítico.','Sequência de atividades que determina a duração do projeto; atraso sem folga pode atrasá-lo.']],'PERT lida com incerteza da duração; CPM identifica o caminho crítico.'),
rule('pareto',/pareto|80%.*20%|20%.*80%/,[
 ['Pareto','Poucas causas, muitos efeitos (80/20).','Priorize as causas que concentram a maior parte do problema; valores exatos podem variar.'],
 ['Ishikawa','Espinha de peixe procura causas.','Organiza hipóteses de causa por categorias.']],'Não confunda priorizar frequência/impacto com investigar causas.'),
rule('horn',/efeito horn|efeito halo|generalizacao.*avaliacao/,[
 ['Horn','HORN = chifre: uma impressão ruim contamina tudo.','Generalização negativa na avaliação.'],
 ['Halo','HALO = auréola: um brilho positivo contamina tudo.','Generalização positiva na avaliação.']],'Avalie cada critério separadamente.'),
rule('360',/360[º°]|avaliacao circular/,[
 ['Avaliação 360°','Imagine uma roda ao redor do avaliado.','Múltiplos pontos de vista: chefe, pares, subordinados e, conforme o modelo, clientes e autoavaliação.'],
 ['Avaliação unilateral','Uma câmera só não enxerga todos os ângulos.','Um único avaliador não representa a visão circular.']],'O número de perspectivas distingue a avaliação 360° de outros métodos.'),
rule('campo',/pesquisa de campo/,[
 ['Pesquisa de campo','O especialista vai a campo e entrevista.','Entrevistas de avaliação, análise das causas, planejamento e acompanhamento.'],
 ['Escalas gráficas','Marcar notas numa régua.','Pontua fatores previamente definidos em escalas.']],'Entrevista especializada ≠ mera ficha de classificação.'),
rule('decisao',/decisoes? (nao )?programadas?/,[
 ['Programada','PROGRAMA já pronto.','Problema rotineiro com procedimento conhecido.'],
 ['Não programada','Surpresa: não há roteiro pronto.','Problema novo, exige julgamento e solução não padronizada.']],'Não programada não significa necessariamente tomada sem planejamento.'),
rule('coordenacao',/ajuste espontaneo|ajustamento mutuo/,[
 ['Ajuste espontâneo','Colegas combinam entre si.','Coordenação por comunicação direta, sem exigir subordinação.'],
 ['Supervisão direta','Chefe dá a direção.','Coordenação pela autoridade de alguém sobre o trabalho.']],'Procure a presença ou ausência da hierarquia.'),
rule('tacito',/conhecimento (tacito|explicito)|\btacito\b/,[
 ['Tácito','Tá na cabeça e nas mãos.','Experiência prática, habilidade e saber difícil de formalizar.'],
 ['Explícito','EXplícito = EXposto.','Conhecimento documentável em manual, texto ou procedimento.']],'Nem todo saber prático é facilmente transmitido por escrito.'),
rule('processos',/fluxograma|gestao (de|por) processos|tipologia de processos|\bkpIs?\b|monitoramento de processos/,[
 ['Processo','Imagine o caminho de um pedido até a entrega.','Entradas → atividades → saídas; observe o fluxo de valor.'],
 ['Fluxograma / indicador','Mapa mostra o caminho; painel mede a viagem.','Fluxograma desenha etapas; KPI mede desempenho e apoia monitoramento.']],'Não confunda desenho do fluxo com medição do resultado.'),
rule('orcamento',/\bppa\b|\bldo\b|\bloa\b|plano plurianual|lei de diretrizes orcamentarias|lei orcamentaria anual/,[
 ['PPA','P de Plano de vários anos.','Planejamento de médio prazo, diretrizes, objetivos e metas.'],
 ['LDO','D de Direção para a LOA.','Ponte entre PPA e LOA; orienta a elaboração do orçamento anual.'],
 ['LOA','A de Anual.','Estima receita e fixa despesa.']],'Não troque o instrumento que orienta pelo que contém a previsão e autorização anual.'),
rule('principios-orc',/principio (do orcamento|orcamentario|da unidade|da exclusividade|do equilibrio|da universalidade|da anualidade)|principios orcamentarios/,[
 ['Unidade / universalidade','Uma peça orçamentária integrada, com tudo dentro.','Unidade/totalidade consolida; universalidade inclui receitas e despesas.'],
 ['Exclusividade / bruto','Só matéria orçamentária; valores cheios.','Exclusividade limita matérias da LOA, com exceções constitucionais; bruto não compensa valores.'],
 ['Anualidade / equilíbrio','Um exercício; despesas versus receitas.','Observe o período e a relação entre previsão de receita e fixação de despesa.']],'Associe a descrição ao princípio, não à palavra orçamento em geral.'),
rule('centralizacao',/descentralizac|desconcentrac|concentracao administrativa|administracao (direta|indireta)|autarquias?[,]? a/,[
 ['DesCONcentração','CON = continua na mesma pessoa.','Distribuição interna de competências entre órgãos.'],
 ['DesCENTRALização','Sai do CENTRO para outra pessoa.','Distribuição para outra pessoa jurídica ou delegação a particular, conforme o caso.'],
 ['Direta x indireta','Órgão é parte; entidade tem personalidade própria.','Autarquia, fundação pública, empresa pública e sociedade de economia mista integram a indireta.']],'Observe se nasceu/participa outra pessoa ou apenas outro órgão.'),
rule('atos',/anulac.{0,45}revogac|revogac.{0,45}anulac|convalidac|merito administrativo/,[
 ['Anulação','A de ato ilegal.','Controle de legalidade; atenção aos efeitos e limites do caso.'],
 ['Revogação','R de repensar a conveniência.','Ato válido deixa de ser conveniente ou oportuno; questão de mérito administrativo.'],
 ['Convalidação','C de corrigir vício sanável.','Corrige defeito que admite saneamento conforme a lei.']],'Ilegalidade ≠ inconveniência. Não aplique a mesma regra de efeitos a todos os casos.'),
rule('atributos',/atributos? (dos? )?atos?|autoexecutoriedade|imperatividade|presuncao de legitimidade|tipicidade/,[
 ['Presunção','Presume-se legítimo, até prova em contrário.','Presunção relativa.'],
 ['Imperatividade','Impõe dever.','Pode obrigar unilateralmente o destinatário.'],
 ['Autoexecutoriedade','Executa sem ordem judicial prévia quando admitido.','Não existe em todos os atos; observe a hipótese.'],
 ['Tipicidade','Tipo previsto.','Corresponde a figura jurídica prevista em lei.']],'Não atribua automaticamente todos os atributos a todo ato.'),
rule('poderes',/poder (hierarquico|disciplinar|regulamentar|de policia)|poderes administrativos|abuso de poder|desvio de finalidade|excesso de poder/,[
 ['Hierárquico','H de hierarquia.','Organiza, coordena, fiscaliza e distribui funções internamente.'],
 ['Disciplinar','D de disciplina.','Apura e sanciona infrações na relação administrativa pertinente.'],
 ['Polícia / regulamentar','Polícia limita; regulamento detalha.','Polícia condiciona direitos e atividades; regulamento dá execução à lei.'],
 ['Abuso','Excesso = extrapola competência; desvio = troca a finalidade.','Identifique qual elemento foi violado.']],'Nem toda sanção é disciplinar: olhe o vínculo e a natureza da atuação.'),

rule('registro-precos',/registro de precos|ata de registro/,[
 ['SRP','Registro é a prateleira de preços, não a compra em si.','Sistema de registro de preços organiza futuras contratações conforme condições legais.'],
 ['Ata x contrato','Ata registra o compromisso; contrato formaliza contratação.','Não confunda o compromisso registrado com obrigação incondicional de contratar.']],'Observe validade, adesão e condições na Lei 14.133.'),
rule('fases-licit',/fases?.{0,30}licitac|fase preparatoria|habilitacao.{0,30}julgamento|edital.{0,35}licitac/,[
 ['Fases','Preparar, Divulgar, Propostas, Julgar, Habilitar, Recursos, Homologar.','Imagine preparar a competição, publicar, receber propostas, comparar, conferir habilitação, recorrer e encerrar.'],
 ['Julgamento x habilitação','Proposta é o que oferece; habilitação é quem oferece.','Avaliar a oferta não é a mesma coisa que verificar capacidade do licitante.']],'A lei prevê condições para inversão da habilitação; não trate a sequência como absoluta.'),
rule('criterios-licit',/criterios? de julgamento|maior desconto|melhor tecnica|menor preco/,[
 ['Critério de julgamento','Como escolho quem vence?','Preço, desconto, técnica ou outro critério legal adequado ao objeto.'],
 ['Modalidade','Como a disputa será conduzida?','Pregão, concorrência e demais modalidades possuem regras próprias.']],'Critério de julgamento não é modalidade.'),
rule('contratos',/contratos? administrativos|contrato por escopo|execucao do contrato|alteracao contratual|garantia contratual|extincao do contrato|reequilibrio/,[
 ['Objeto x duração','Escopo lembra uma obra a entregar; duração lembra um relógio.','Identifique o tipo de prestação e a regra específica de prazo.'],
 ['Gestor x fiscal','Gestor coordena; fiscal verifica a execução.','Atribuições concretas dependem da norma e designação.'],
 ['Alteração x extinção','Ajustar o contrato não é encerrá-lo.','Confira requisito, limite e efeitos previstos na lei.']],'Não use porcentagem, prazo ou hipótese de um tipo contratual em outro.'),
rule('arbitragem',/arbitragem|meios alternativos de resolucao de controversias|comite de resolucao de disputas/,[
 ['Arbitragem','Árbitro decide a disputa.','Diferente da mediação e conciliação, que buscam construção de acordo.'],
 ['Contrato público','Direito, não mera equidade.','Na hipótese de arbitragem conforme a Lei 14.133, observe direito e publicidade.']],'Confira o meio alternativo descrito e os limites legais.'),
rule('atos-vinc',/ato vinculado|ato discricionario|vinculacao.{0,25}discricionariedade|elementos do ato|requisitos do ato/,[
 ['Vinculado','Vínculo = trilhos da lei.','Preenchidos os requisitos, não há escolha livre quanto ao comportamento exigido.'],
 ['Discricionário','Escolha dentro da cerca legal.','Margem legal de conveniência e oportunidade, sujeita a limites.'],
 ['Elementos','CO-FI-FO-M-OB.','Competência, finalidade, forma, motivo e objeto.']],'Discricionariedade não é arbitrariedade.'),
rule('agentes',/posse|nomeacao|provimento|vacancia|readaptacao|reintegracao|reconducao|disponibilidade/,[
 ['Nomeação x posse','Nomeia; depois toma posse.','Não misture provimento, investidura e exercício. Confira o regime aplicável.'],
 ['Reintegração x recondução','Reintegrar: retorno após invalidação da demissão; reconduzir: retorno ao cargo anterior em hipótese legal.','Identifique o fato que gerou o retorno.'],
 ['Disponibilidade','Cargo foi extinto ou declarado desnecessário?','Observe as condições constitucionais do servidor estável e o aproveitamento.']],'Prazos e formas dependem do estatuto indicado; não misture esferas.'),
rule('processo-adm',/processo administrativo|lei.{0,5}9[.,]?784|delegacao de competencia|avocacao/,[
 ['Delegação','D de descer ou distribuir o exercício.','Transfere o exercício de competência dentro dos limites legais, não sua titularidade.'],
 ['Avocação','A de atrair para si.','Autoridade superior assume competência excepcionalmente, nos termos legais.'],
 ['Processo','Defesa antes da decisão.','Confira contraditório, motivação, impedimentos, prazos e recurso previstos na norma.']],'Não troque quem pratica o ato nem regras gerais por exceções.'),
rule('servicos-publicos',/concessao de servico|permissao de servico|servicos? publicos?|delegacao.{0,25}iniciativa privada/,[
 ['Concessão x permissão','Compare quem recebe e como se formaliza.','Observe os requisitos legais da delegação e a natureza do ajuste.'],
 ['Serviço adequado','O serviço precisa chegar ao usuário.','Observe continuidade, eficiência, segurança e demais condições legais.']],'Não confunda transferir a execução do serviço com abandonar sua titularidade.'),
rule('lailgpd',/lei de acesso a informacao|12[.,]?527|\blai\b|\blgpd\b|13[.,]?709|dados pessoais/,[
 ['LAI','A de Acesso.','Publicidade como regra, sigilo nas hipóteses legais.'],
 ['LGPD','P de Proteção de Dados.','Tratamento de dados pessoais sujeito aos requisitos, princípios e direitos previstos em lei.']],'Publicidade não significa divulgação irrestrita de dados pessoais.'),
rule('domicilio',/inviolabilidade do domicilio|asilo inviolavel|casa.{0,30}inviolavel|penetrar no imovel/,[
 ['Casa','A porta só abre com consentimento ou exceção constitucional.','Flagrante, desastre, socorro, ou determinação judicial durante o dia.'],
 ['Ordem judicial','Imagine a luz do dia para cumprir a ordem.','Não estenda a exigência de dia às demais exceções.']],'Não transforme a inviolabilidade em regra absoluta.'),
rule('associacao',/direito de associacao|criacao de associacao|criar uma associacao|compulsoriamente dissolvida/,[
 ['Criar','Associação nasce livre, sem autorização.','É vedada interferência estatal no funcionamento nos termos constitucionais.'],
 ['Suspender x dissolver','Dissolver é definitivo.','Ambos exigem decisão judicial; dissolução compulsória exige trânsito em julgado.']],'Diferencie autorização prévia, suspensão e dissolução.'),
rule('sociais',/direitos sociais|direitos dos trabalhadores|trabalhadores urbanos e rurais|liberdade sindical/,[
 ['Direitos sociais','O que protege a vida e o trabalho?','Diferencie direitos sociais gerais dos direitos dos trabalhadores.'],
 ['Sindicato','Sindicato representa a categoria.','Observe liberdade, unicidade na base territorial e garantias na Constituição.']],'Cheque exceções, destinatários e redação constitucional no corte.'),
rule('justica',/funcoes essenciais a justica|ministerio publico|advocacia-geral da uniao|conselho nacional do ministerio publico/,[
 ['MP','M de Ministério: missão de defender ordem jurídica e interesses previstos na CF.','Não confunda suas funções institucionais com as da advocacia pública.'],
 ['AGU','U de União.','Representação judicial e extrajudicial da União e consultoria jurídica do Executivo nos termos constitucionais.'],
 ['DPE','D de defesa de direitos dos necessitados.','Orientação jurídica e defesa nas hipóteses constitucionais.']],'Identifique qual instituição, sua competência e a regra específica do órgão colegiado.'),
rule('sintaxe',/\bsintaxe\b|funcao sintatica|predicativo|complemento nominal|adjunto adnominal/,[
 ['Sintaxe','Quem fez? Fez o quê? Para quem?','Localize verbo, sujeito e complementos; depois identifique os modificadores.'],
 ['Predicativo x adjunto','Predicativo atribui estado; adjunto acompanha o nome.','Veja a relação com verbo e substantivo no contexto.']],'A posição de uma palavra não determina sozinha sua função.'),
rule('figuras',/figuras de linguagem|semantica e figuras|antitese|metafora|discurso indireto/,[
 ['Antítese','ANTI = ideias opostas lado a lado.','Contraste de termos ou ideias.'],
 ['Metáfora','Muda o sentido por semelhança.','Comparação implícita dependendo do contexto.'],
 ['Discurso','Direto fala; indireto relata; indireto livre mistura vozes.','Identifique a representação da fala do personagem.']],'Não confunda sentido literal, figurado e modo de reproduzir a fala.'),
rule('reescrita',/reescrita e correcao|reescrevendo|reescrita|sem prejuizo (do|de) sentido/,[
 ['Reescrita','Troque a roupa, não a pessoa.','A nova frase deve preservar sentido e correção gramatical, quando ambos são exigidos.'],
 ['Conferência','Compare sujeito, tempo, negação e conectivo.','Mudanças pequenas podem inverter a conclusão.']],'Alternativa gramatical não é necessariamente equivalente ao original.'),
rule('sequencias',/sequencias|sequencia numerica|proximo termo/,[
 ['Sequência','Escadinha: anterior → avanço → próxima posição.','Calcule diferenças e padrões entre termos, e confira com mais de um passo.'],
 ['Alternância','Observe degraus pares e ímpares separados.','Se não houver regra única imediata, teste padrões intercalados.']],'Não adivinhe a regra de um único par de números.'),
rule('medias',/\bmedias\b|media aritmetica|mediana|\bmoda\b/,[
 ['Média','Reparta igualmente.','Some os valores e divida pela quantidade, ou considere os pesos na ponderada.'],
 ['Mediana','MEDIANA = meio da fila ordenada.','Ordene e encontre o centro; se forem dois centrais, tire a média deles.'],
 ['Moda','MODA = o que mais aparece.','Identifique a frequência máxima; pode haver mais de uma moda.']],'Não ordene para calcular média nem use frequência como mediana.'),
rule('conjuntos',/conjuntos|diagrama de venn|intersecao/,[
 ['Interseção','O meio é compartilhado.','Elementos presentes nos dois conjuntos.'],
 ['União','Junte sem contar ninguém duas vezes.','Some e desconte a interseção se ela tiver sido contada duas vezes.']],'Cuidado com “apenas”, “ambos” e “pelo menos”.'),
rule('seg-info',/seguranca da informacao|firewall|malware|antivirus|autenticacao em dois fatores/,[
 ['Firewall','Parede de fogo na entrada da rede.','Controla conexões segundo regras.'],
 ['Antivírus','Procura ameaças no dispositivo.','Detecta e trata programas maliciosos conforme suas capacidades.'],
 ['2FA','Duas fechaduras de tipos diferentes.','Dois fatores distintos de autenticação dificultam acesso indevido.']],'Não confunda proteção de tráfego, detecção de malware e autenticação.'),
rule('licitacao',/modalidades? de licitacao|pregao|dialogo competitivo|\bconcurso\b.{0,35}\bleilao\b|\bleilao\b.{0,35}\bconcorrencia\b/,[
 ['Modalidades da Lei 14.133','PCCLD: Pregão, Concorrência, Concurso, Leilão, Diálogo competitivo.','Memorize a lista, depois veja o objeto e os critérios legais.'],
 ['Pregão x concorrência','Pregão lembra padrão comum.','Pregão é para bens e serviços comuns nas hipóteses legais; concorrência tem campo próprio.'],
 ['Concurso / leilão / diálogo','Premiar, alienar, dialogar.','Concurso seleciona trabalho; leilão aliena; diálogo busca solução conforme requisitos legais.']],'Não misture modalidades antigas com a Lei 14.133/2021.'),
rule('contratacao-direta',/dispensa.{0,40}inexigibilidade|inexigibilidade|licitacao dispensavel|licitacao dispensada/,[
 ['Inexigibilidade','IN = INviável competir.','A competição é inviável nas hipóteses legais.'],
 ['Dispensa','Dá para competir, mas a lei Dispensa.','A lei autoriza ou determina contratação direta nas situações previstas.']],'Contratação direta também exige processo e justificativa; não é liberdade irrestrita.'),
rule('remedios',/habeas corpus|habeas data|mandado de seguranca|mandado de injuncao|acao popular|remedios constitucionais/,[
 ['HC','C de Corpo: ir e vir.','Protege liberdade de locomoção contra ilegalidade ou abuso de poder.'],
 ['HD','D de Dados pessoais.','Conhecer ou retificar dados relativos ao impetrante nos termos constitucionais.'],
 ['MI','I de Inércia normativa.','Falta de norma regulamentadora inviabiliza exercício de direito constitucional.'],
 ['MS / AP','Segurança protege direito líquido e certo; Popular lembra cidadão.','MS tem natureza residual nas hipóteses constitucionais; ação popular tutela os bens/interesses ali previstos.']],'Olhe o problema que precisa ser resolvido, não apenas a autoridade que agiu.'),
rule('limpe',/\blimpe\b|principios.{0,45}administracao publica|legalidade.{0,60}impessoalidade|impessoalidade.{0,60}moralidade/,[
 ['LIMPE','Administração tem de estar LIMPE.','Legalidade, Impessoalidade, Moralidade, Publicidade, Eficiência (CF, art. 37).'],
 ['Gatilhos','Lei, sem favoritismo, ética, transparência, bom uso de recursos.','Identifique o comportamento efetivamente descrito.']],'O rol expresso do caput não esgota todos os princípios administrativos.'),
rule('defensoria',/funcao.{0,45}defensoria|atribuic.{0,45}defensoria|finalidade.{0,45}defensoria|autonomia.{0,45}defensoria/,[
 ['Defensoria','D de defesa de direitos.','Orientação jurídica e defesa dos necessitados, nos termos constitucionais.'],
 ['Autonomia x independência','Instituição tem autonomia; membro exerce função independente.','Veja se a pergunta é sobre organização institucional, princípio funcional ou atribuição específica.']],'Em competências, prazos e composição, confirme o dispositivo e se é norma nacional ou estadual.'),
rule('principios-dpe',/unidade.{0,50}indivisibilidade|independencia funcional|principios institucionais/,[
 ['Unidade','Uma instituição.','Atuação institucional integrada.'],
 ['Indivisibilidade','A instituição não se parte quando o membro muda.','Substituição conforme regras institucionais, sem caráter pessoal da atuação.'],
 ['Independência funcional','Convicção jurídica, não ordem sobre a tese.','Liberdade funcional no exercício das atribuições.']],'Princípios institucionais não são sinônimos de autonomia administrativa.'),
rule('crase',/\bcrase\b|acento grave/,[
 ['Crase','a + a = à.','Preposição a + artigo feminino a (ou formas demonstrativas cabíveis).'],
 ['Teste do masculino','Se no masculino virar AO, investigue o À.','O teste ajuda nos casos com artigo; locuções e exceções exigem atenção.']],'Não marque crase apenas porque a palavra seguinte é feminina.'),
rule('concordancia',/concordancia (verbal|nominal)|verbo haver|sujeito.{0,15}verbo/,[
 ['Concordância','O verbo procura seu dono: o sujeito.','Encontre o núcleo do sujeito e confira pessoa/número; sujeito posposto continua sujeito.'],
 ['Impessoalidade','Sem sujeito, não há plural para acompanhar.','Haver existencial e fazer indicando tempo são exemplos clássicos.']],'O termo plural mais próximo pode não ser o sujeito.'),
rule('pontuacao',/virgula|pontuacao/,[
 ['Vírgula','Sujeito e verbo andam de mãos dadas.','Não se separam sujeito e verbo, nem verbo e seu complemento por vírgula isolada.'],
 ['Intercalação','Abriu uma janela? Feche a janela.','Expressão intercalada pode ficar isolada por duas vírgulas.']],'Pausa na leitura não é justificativa gramatical suficiente.'),
rule('coesao',/conectivo|coesao|conjuncao|sentido (adversativo|concessivo|causal|consecutivo)/,[
 ['Contraste','MAS bate de frente; EMBORA contorna o obstáculo.','Adversidade opõe; concessão admite um fato que não impede o outro.'],
 ['Causa / consequência','PORQUE explica; PORTANTO conclui.','Identifique relações de sentido no contexto, não só o conectivo isolado.']],'Uma mesma palavra pode ter valores diferentes segundo o contexto.'),
rule('vozes',/voz (ativa|passiva|reflexiva)|vozes verbais|transposicao.{0,30}voz/,[
 ['Ativa','Sujeito FAZ.','O sujeito realiza a ação.'],
 ['Passiva','Sujeito RECEBE.','O objeto direto da ativa pode tornar-se sujeito paciente.'],
 ['Reflexiva','Sujeito volta a ação para si.','Agente e paciente se relacionam ao mesmo sujeito.']],'Na transformação, preserve tempo verbal e sentido.'),
rule('porcentagem',/porcentagem|percentual|\d\s*%/,[
 ['Porcentagem','% = por cada 100.','Transforme a taxa em fração ou decimal e identifique a base correta.'],
 ['Variações sucessivas','O segundo desconto cai sobre o preço novo.','Não some taxas automaticamente quando as bases mudam.']],'Descubra de qual quantidade se calcula cada percentual.'),
rule('probabilidade',/probabilidade|evento independente/,[
 ['Probabilidade','Favoráveis sobre possíveis.','Quando resultados são equiprováveis, conte casos favoráveis e totais.'],
 ['Complemento','Às vezes é mais fácil contar o que NÃO acontece.','Use 1 menos a probabilidade do contrário quando pertinente.']],'Não confunda eventos independentes e mutuamente exclusivos.'),
];
/* Regras de técnica para itens que ainda não têm associação temática específica.
 * São explicitamente estratégias, nunca vendidas como mnemônico individual revisado.
 */
const strategies=[
 [/portugues/,['Leitura e gramática','Encontre a prova no texto.','Localize o trecho ou a regra que sustenta a alternativa; teste as outras no mesmo contexto.']],
 [/matematica|raciocinio/,['Raciocínio','Dado → conta → conferência.','Anote o que a questão pede, organize as unidades e teste o resultado numa situação simples.']],
 [/informatica/,['Informática','Nome da função não é sinônimo de efeito.','Reproduza mentalmente a ação e confira o que muda na tela, no arquivo ou na segurança.']],
 [/direito|legislacao|institucion|juridic/,['Lei seca','Quem faz, o quê, quando e em qual condição?','No comentário, isole competência, prazo, requisito e exceção; depois confronte com o dispositivo vigente no corte da prova.']],
 [/administra|gestao|orcamento/,['Identificação do conceito','Qual ação foi feita?','Identifique a ação, o objetivo ou o indicador exigido; compare com a definição da alternativa correta.']]
];
function match(q){const a=Number(q?.a),correct=q?.o?.[a]||'',s=norm([q?.e,q?.t,correct].join(' ')),m=norm(q?.m);let rules=R.filter(r=>r.pattern.test(s));
 // Porcentagem numérica em direito, administração etc. não é questão de cálculo.
 const mathKeys=new Set(['porcentagem','sequencias','medias','conjuntos','probabilidade']);
 const languageKeys=new Set(['verbos','pronomes','regencia','interpretacao','sintaxe','figuras','reescrita','crase','concordancia','pontuacao','coesao','vozes']);
 rules=rules.filter(r=>(!mathKeys.has(r.key)||/matematica|raciocinio/.test(m))&&(!languageKeys.has(r.key)||/portugues/.test(m)));
 // Prefira a pergunta propriamente dita: não escolha uma regra só por menção incidental.
 const stem=norm(q?.e),topic=norm(q?.t);
 const general=new Set(['justica','sociais','servicos-publicos','contratos','sintaxe','figuras','reescrita','interpretacao','processo-adm','defensoria','lailgpd','estado','tres-es','podc']);
 return rules.find(r=>!general.has(r.key)&&r.pattern.test(stem))||rules.find(r=>r.pattern.test(stem))||rules.find(r=>r.pattern.test(topic))||rules.find(r=>!general.has(r.key))||null;
}
function get(q,shown){if(!shown||!q||q.anulada||!Number.isInteger(q.a)||q.a<0||q.a>=q.o?.length||['desatualizada','alterada_por_lei','pendente_revisao'].includes(q.status_legislativo))return null;
 const found=match(q);
 if(found){
  let blocks=found.blocks;
  if(found.key==='swot'&&/forcas e (as )?fraquezas|ambiente interno/.test(norm(q.o[q.a]))&&!/oportunidades e (as )?ameacas/.test(norm(q.o[q.a])))blocks=[blocks[1],blocks[0]];
  return {kind:'associacao',key:found.key,blocks,trap:found.trap};
 }
 const b=strategies.find(([rx])=>rx.test(norm(q.m)))?.[1]||['Conceito decisivo','O comando manda.','Identifique a condição pedida no enunciado, compare com o fundamento da resposta e verifique a exceção.'];
 // Uma pergunta de recuperação ativa específica ao comando, sem fingir um macete inédito.
 const blocks=[b]; 
 return {kind:'estrategia',key:'estrategia',blocks,trap:'Teste a regra, não a aparência da alternativa. Macete associativo específico ainda pendente.'};
}
/* Leitura estratégica: intenção didática, não afirmação sobre a intenção privada
 * do examinador. Regras locais, sem IA externa e sem alterar o acervo.
 * Um objetivo editorial específico (q.objetivo) pode substituir a classificação. */
// Objetivos editoriais para os itens cujo assunto cadastrado era amplo demais.
const editorial={
 "dpe27-preditivo08-048": "Identificar a responsabilidade civil da prestadora de serviço público e o direito de regresso.",
 "fcc-mpe-ap-2026-a01-t003-q24": "Identificar as hipóteses constitucionalmente permitidas de emendas e transferências orçamentárias.",
 "fcc-mpe-ap-2026-a01-t003-q36": "Identificar a modalidade de intervenção estatal pelo uso permanente de propriedade particular.",
 "fcc-mpe-ap-2026-a01-t003-q41": "Identificar até quando a representação penal pode ser retratada.",
 "fcc-mpe-ap-2026-a01-t003-q42": "Identificar o critério de competência territorial quando o local do crime é incerto entre comarcas.",
 "fcc-mpe-ap-2026-a01-t003-q44": "Identificar o foro competente para a ação de reparação por acidente de veículo.",
 "fcc-mpe-ap-2026-a01-t003-q46": "Identificar a forma de incluir os demais devedores solidários no processo.",
 "fcc-trt-15-2025-25-t005-q32": "Reconhecer a exceção à inviolabilidade do domicílio para prestar socorro.",
 "fcc-trt-15-2025-25-t005-q47": "Identificar a competência de liderança denominada iteração.",
 "fcc-trt-15-2025-25-t005-q48": "Reconhecer a classificação dos processos de gestão de pessoas.",
 "fcc-trt-15-2025-25-t005-q49": "Distinguir grupo econômico de mera identidade de sócios e seus efeitos trabalhistas.",
 "fcc-trt-15-2025-25-t005-q51": "Identificar o período de ausência remunerada por falecimento e nascimento de filho.",
 "fcc-trt-15-2025-25-t005-q53": "Identificar quando as férias do empregado estudante coincidem com as férias escolares.",
 "fcc-trt-15-2025-25-t005-q54": "Identificar os efeitos da reversão do empregado ao cargo efetivo.",
 "fcc-trt-15-2025-25-t005-q55": "Identificar como pode ser declarada a prescrição intercorrente trabalhista.",
 "fcc-trt-15-2025-25-t005-q56": "Identificar quando e como devem ser alegadas as nulidades processuais.",
 "fcc-trt-15-2025-25-t005-q58": "Calcular as custas sobre o valor do acordo e identificar quem as paga.",
 "fcc-trt-15-2025-25-t005-q59": "Identificar os bens excluídos da proteção de impenhorabilidade do bem de família.",
 "fcc-trt-15-2025-25-t005-q60": "Identificar os percentuais e a base dos honorários de sucumbência.",
 "fcc-trt-1-2025-r18-t001-q11": "Calcular o maior valor possível da média com base nas frequências da tabela.",
 "fcc-trt-1-2025-r18-t001-q12": "Substituir o valor informado na expressão e efetuar as operações.",
 "fcc-trt-1-2025-r18-t001-q14": "Determinar a combinação de cortes que deixa o menor resto de fita.",
 "fcc-trt-1-2025-r18-t001-q23": "Identificar o quórum necessário à equivalência constitucional dos tratados de direitos humanos.",
 "fcc-trt-1-2025-r18-t001-q24": "Identificar o crime fora da competência do Tribunal Penal Internacional.",
 "fcc-trt-1-2025-r18-t001-q25": "Conferir as garantias e os direitos previstos no Pacto Internacional dos Direitos Civis e Políticos.",
 "fcc-trt-1-2025-r18-t001-q34": "Conferir as regras constitucionais de organização e funcionamento dos partidos políticos.",
 "fcc-trt-1-2025-r18-t001-q38": "Identificar o poder administrativo exercido na edição de decreto regulamentar.",
 "fcc-trt-1-2025-r18-t001-q40": "Distinguir cargos que exigem concurso público das hipóteses de livre nomeação.",
 "fcc-trt-1-2025-r18-t001-q49": "Relacionar faltas injustificadas à duração das férias.",
 "fcc-trt-1-2025-r18-t001-q50": "Calcular o 13º salário proporcional pela quantidade de meses trabalhados.",
 "fcc-trt-1-2025-r18-t001-q52": "Identificar as regras aplicáveis à transferência do empregado.",
 "fcc-trt-1-2025-r18-t001-q54": "Identificar a composição e as garantias da Comissão de Conciliação Prévia.",
 "fcc-al-ms-2026-25-t002-q12": "Isolar o preço da borracha usando a igualdade entre valores.",
 "fcc-al-ms-2026-25-t002-q13": "Relacionar a capacidade das caixas ao total de embalagens.",
 "fcc-al-ms-2026-25-t002-q47": "Distinguir bens comuns e bens de luxo nas aquisições públicas.",
 "fcc-al-ms-2026-25-t002-q56": "Identificar os requisitos da atuação estatal no domínio econômico.",
 "fcc-al-ms-2026-25-t002-q61": "Distinguir concentração de desconcentração da função administrativa.",
 "fcc-al-ms-2026-25-t002-q77": "Identificar o alcance da ética na conduta do agente público.",
 "fcc-cpu-pe-2026-48-t004-q16": "Relacionar o preço e a quantidade de ingressos às receitas informadas.",
 "fcc-cpu-pe-2026-48-t004-q19": "Calcular o preço unitário do livro e a quantidade de manuais adquiridos.",
 "fcc-cpu-pe-2026-48-t004-q20": "Comparar os custos anuais das duas opções de compra.",
 "fcc-cpu-pe-2026-48-t004-q21": "Encontrar a próxima coincidência entre dois ciclos periódicos.",
 "fcc-cpu-pe-2026-48-t004-q22": "Calcular os ingressos de domingo a partir da arrecadação semanal.",
 "fcc-cpu-pe-2026-48-t004-q32": "Identificar as regras e competências referentes ao licenciamento ambiental.",
 "fcc-cpu-pe-2026-48-t004-q41": "Identificar a técnica de desenvolvimento organizacional para resolver problemas interpessoais.",
 "fcc-cpu-pe-2026-48-t004-q49": "Identificar o tempo de efetivo exercício necessário à estabilidade.",
 "fcc-cpu-pe-2026-48-t004-q52": "Identificar a técnica de gestão de conflitos caracterizada por concessões de ambos os lados.",
 "fcc-cpu-pe-2026-48-t004-q53": "Associar cada política de recursos humanos ao processo correspondente.",
 "fcc-cpu-pe-2026-48-t004-q54": "Identificar a situação funcional do servidor estável cujo cargo foi extinto.",
 "fcc-cpu-pe-2026-48-t004-q55": "Distinguir custos secundários dos demais custos da rotatividade de pessoal.",
 "fcc-cpu-pe-2026-48-t004-q56": "Distinguir o conhecimento adquirido pela experiência do conhecimento formalizável.",
 "fcc-cpu-pe-2026-48-t004-q59": "Identificar o princípio associado à prestação de contas e fiscalização dos governantes.",
 "fcc-cpu-pe-2026-48-t004-q60": "Identificar a característica da informação que depende da oportunidade de divulgação.",
 "fcc-mpe-al-2026-14-t004-q42": "Identificar o tipo penal ligado à quebra do sigilo das propostas em licitação.",
 "fcc-mpe-al-2026-14-t004-q52": "Identificar as características da liderança eficaz no setor público.",
 "fcc-mpe-al-2026-14-t004-q53": "Identificar o objetivo da gestão estratégica de pessoas no setor público.",
 "fcc-mpe-al-2026-14-t004-q55": "Distinguir características comuns e específicas da gestão pública e privada.",
 "fcc-mpe-al-2026-14-t004-q60": "Identificar os componentes constitucionais da Lei Orçamentária Anual.",
 "fcc-mpe-pi-2025-10-t002-q18": "Deduzir a correspondência correta entre nomes e números por exclusão lógica.",
 "fcc-mpe-pi-2025-10-t002-q20": "Resolver as relações entre as cargas de aulas dos professores a partir das condições dadas.",
 "fcc-mpe-pi-2025-10-t002-q37": "Identificar as hipóteses de utilização da modalidade concorrência.",
 "fcc-mpe-pi-2025-10-t002-q38": "Identificar os limites da publicidade e o sigilo do orçamento estimado.",
 "fcc-mpe-pi-2025-10-t002-q39": "Identificar a possibilidade de alteração quantitativa do contrato pelo aumento da demanda.",
 "fcc-mpe-se-2026-11-t001-q33": "Identificar os tipos penais aplicáveis às condutas descritas na licitação.",
 "fcc-mpe-se-2026-11-t001-q38": "Identificar uma hipótese legal de inexigibilidade por inviabilidade de competição.",
 "fcc-trt-6-2025-f06-t005-q13": "Calcular as famílias sem animais descontando as interseções dos conjuntos.",
 "fcc-trt-6-2025-f06-t005-q15": "Calcular o preço unitário do livro e a quantidade de manuais comprados.",
 "fcc-trt-6-2025-f06-t005-q18": "Identificar o regime de férias do servidor que opera permanentemente com raios X.",
 "fcc-trt-6-2025-f06-t005-q23": "Identificar o procedimento de aprovação de tratado de direitos humanos com equivalência constitucional.",
 "fcc-trt-6-2025-f06-t005-q25": "Identificar as garantias do direito à educação no Protocolo de San Salvador.",
 "fcc-trt-6-2025-f06-t005-q27": "Localizar a função de histórico de versões no Google Documentos.",
 "fcc-trt-6-2025-f06-t005-q33": "Identificar a regra de uso de propriedade particular em caso de perigo público e seus efeitos.",
 "fcc-trt-6-2025-f06-t005-q34": "Identificar os direitos sindicais do aposentado e a proteção do dirigente sindical.",
 "fcc-trt-6-2025-f06-t005-q36": "Identificar a composição constitucional dos Tribunais Regionais do Trabalho.",
 "fcc-trt-6-2025-f06-t005-q39": "Identificar o efeito do provimento do recurso sobre os atos da licitação.",
 "fcc-trt-6-2025-f06-t005-q40": "Distinguir os princípios expressos e implícitos do regime jurídico administrativo.",
 "fcc-trt-6-2025-f06-t005-q54": "Identificar as verbas devidas nas diferentes hipóteses de rescisão do contrato de trabalho.",
 "fcc-trt-6-2025-f06-t005-q56": "Identificar os efeitos da ausência das partes na audiência trabalhista.",
 "fcc-trt-6-2025-f06-t005-q57": "Identificar a divisão das custas quando as partes celebram acordo.",
 "fcc-trt-6-2025-f06-t005-q59": "Identificar a matéria excluída da competência da Justiça do Trabalho.",
 "fcc-dpe-am-2023-b-t001-q33": "Identificar o tipo de contrato cujas cláusulas não são negociadas pelo particular.",
 "fcc-dpe-am-2022-ago-b-t004-q28": "Identificar a característica que distingue o contrato administrativo dos demais.",
 "fcc-dpe-am-2022-ago-b-t004-q30": "Identificar o instrumento de cooperação para objetivos de interesse comum.",
 "fcc-dpe-am-2022-ago-b-t004-q57": "Distinguir a teoria comportamental das teorias de traços da liderança.",
 "fcc-dpe-am-2023-b-t001-q26-l14133-v1": "Identificar a modalidade licitatória que permite o diálogo para definir a solução.",
 "fcc-al-ms-2026-25-t002-q49-l14133-v1": "Identificar a providência cabível quando o vencedor não assina o contrato.",
 "fcc-acervo-gran-2022-pdf-0322": "Identificar a definição legal do agente de contratação.",
 "fcc-acervo-gran-2022-pdf-0340": "Identificar a ordem das fases do procedimento licitatório.",
 "fcc-acervo-gran-2022-pdf-0362": "Identificar o princípio que separa atribuições para reduzir riscos nas contratações.",
 "fcc-acervo-gran-2022-pdf-0386": "Distinguir as modalidades vigentes e identificar aquela excluída do rol legal.",
 "fcc-acervo-csv-2018-csv-administrativo-0003-adapt-v1": "Identificar o critério de escolha da modalidade para aquisição de bens comuns.",
 "fcc-acervo-csv-2018-csv-administrativo-0013-adapt-v1": "Identificar o limite de acréscimo unilateral em reforma de edifício.",
 "fcc-acervo-csv-2018-csv-administrativo-0064-adapt-v1": "Identificar se a modalidade convite integra o regime legal vigente.",
 "fcc-acervo-csv-2018-csv-administrativo-0071-adapt-v1": "Identificar a finalidade e o prazo da divulgação do contrato no PNCP.",
 "fcc-acervo-csv-2017-csv-administrativo-0126-adapt-v1": "Identificar a modalidade adequada à aquisição de bens com padrão comum de mercado.",
 "fcc-acervo-csv-2017-csv-administrativo-0240-adapt-v1": "Identificar a responsabilidade das consorciadas na licitação e execução do contrato.",
 "fcc-acervo-csv-2017-csv-administrativo-0274-adapt-v1": "Identificar a legitimidade e o prazo para impugnar o edital.",
 "fcc-acervo-gran-2022-pdf-0327-adapt-v1": "Distinguir os limites gerais e especiais de acréscimo ou supressão contratual.",
 "dpe27-preditivo01-035": "Identificar os requisitos constitucionais para o exercício do direito de reunião.",
 "dpe27-preditivo03-041": "Identificar o princípio que exige fundamento jurídico para a ação administrativa.",
 "dpe27-preditivo04-037": "Identificar a liberdade constitucional de constituir associações.",
 "dpe27-preditivo04-042": "Identificar o princípio administrativo ligado à divulgação dos atos oficiais.",
 "dpe27-preditivo05-036": "Identificar a garantia constitucional para obter documento que certifique informação oficial.",
 "dpe27-preditivo05-041": "Identificar o princípio que veda a promoção pessoal em publicidade institucional.",
 "dpe27-preditivo06-042": "Identificar o princípio relacionado à qualidade do serviço com menor desperdício.",
 "dpe27-preditivo06-048": "Identificar a regra de prorrogação da validade do concurso público.",
 "dpe27-preditivo07-027": "Identificar a modalidade adequada à aquisição de bens comuns.",
 "dpe27-preditivo07-036": "Identificar o direito constitucional exercido em manifestação pacífica.",
 "dpe27-preditivo07-041": "Identificar o princípio administrativo afetado pela conduta desleal e contrária à probidade.",
 "fcc-dpe-am-2023-b-t001-q01": "Identificar o acontecimento que rompeu a trajetória do personagem segundo o narrador.",
 "fcc-dpe-am-2023-b-t001-q02": "Identificar a substituição do pronome relativo de lugar mantendo o sentido.",
 "fcc-dpe-am-2023-b-t001-q03": "Identificar o emprego da vírgula entre orações coordenadas com sujeitos distintos.",
 "fcc-dpe-am-2023-b-t001-q04": "Transpor a oração da voz passiva para a ativa preservando o tempo verbal.",
 "fcc-dpe-am-2023-b-t001-q05": "Desenvolver a oração reduzida de gerúndio mantendo sua relação temporal.",
 "fcc-dpe-am-2023-b-t001-q06": "Identificar o valor de continuidade expresso pelo tempo verbal.",
 "fcc-dpe-am-2023-b-t001-q07": "Identificar os referentes dos pronomes destacados no texto.",
 "fcc-dpe-am-2023-b-t001-q08": "Reconhecer verbos flexionados no mesmo tempo e modo.",
 "fcc-dpe-am-2023-b-t001-q09": "Identificar a reescrita que preserva a correção e a relação lógica entre as ideias.",
 "fcc-dpe-am-2023-b-t001-q10": "Comparar a função sintática dos termos destacados em diferentes orações.",
 "fcc-dpe-am-2023-b-t001-q11": "Identificar a relação de sentido introduzida pelo conectivo destacado.",
 "fcc-dpe-am-2023-b-t001-q12": "Inferir a reação das pessoas à atitude do narrador durante a caminhada.",
 "fcc-dpe-am-2023-b-t001-q13": "Identificar o emprego da vírgula para separar termos de uma enumeração.",
 "fcc-dpe-am-2023-b-t001-q14": "Identificar o valor semântico do pronome si no contexto.",
 "fcc-dpe-am-2023-b-t001-q15": "Identificar a garantia constitucional relacionada à presunção de inocência.",
 "fcc-dpe-am-2023-b-t001-q16": "Identificar as hipóteses de cabimento do habeas data.",
 "fcc-dpe-am-2023-b-t001-q17": "Identificar o tipo penal a partir da conduta praticada pelo agente público.",
 "fcc-dpe-am-2023-b-t001-q19": "Identificar as modalidades de remoção do Defensor Público previstas na LC 80.",
 "fcc-dpe-am-2023-b-t001-q20": "Identificar o conceito legal de necessitado na Lei Orgânica da DPE-AM.",
 "fcc-dpe-am-2023-b-t001-q21": "Reconhecer o significado prático do princípio da impessoalidade.",
 "fcc-dpe-am-2023-b-t001-q22": "Distinguir poder vinculado e discricionário pela margem de escolha prevista em lei.",
 "fcc-dpe-am-2023-b-t001-q23": "Identificar os requisitos de validade do ato administrativo.",
 "fcc-dpe-am-2023-b-t001-q24": "Identificar o conceito e os efeitos da convalidação do ato administrativo.",
 "fcc-dpe-am-2023-b-t001-q25": "Identificar a fase licitatória que verifica a aptidão do licitante.",
 "fcc-dpe-am-2023-b-t001-q27": "Distinguir as entidades da Administração indireta pela natureza jurídica e origem do capital.",
 "fcc-dpe-am-2023-b-t001-q28": "Identificar a teoria de responsabilidade estatal que prescinde da prova de culpa.",
 "fcc-dpe-am-2023-b-t001-q29": "Identificar a desapropriação como modalidade de intervenção estatal.",
 "fcc-dpe-am-2023-b-t001-q30": "Identificar o instituto aplicável quando o bem desapropriado não recebe finalidade pública.",
 "fcc-dpe-am-2023-b-t001-q31": "Identificar quais poderes podem controlar os atos da Administração.",
 "fcc-dpe-am-2023-b-t001-q32": "Identificar quem pode revogar um ato por conveniência e oportunidade.",
 "fcc-dpe-am-2023-b-t001-q34": "Classificar a solução pacífica dos conflitos entre os princípios constitucionais.",
 "fcc-dpe-am-2023-b-t001-q36": "Identificar para quem o alistamento eleitoral é obrigatório.",
 "fcc-dpe-am-2023-b-t001-q37": "Identificar os impostos de competência da União.",
 "fcc-dpe-am-2023-b-t001-q38": "Distinguir os bens dos Estados dos bens da União.",
 "fcc-dpe-am-2023-b-t001-q39": "Identificar a matéria de competência legislativa privativa da União.",
 "fcc-dpe-am-2023-b-t001-q40": "Identificar a idade mínima constitucional para juízes de paz.",
 "fcc-dpe-am-2023-b-t001-q41": "Classificar a separação dos poderes entre os princípios constitucionais.",
 "fcc-dpe-am-2023-b-t001-q42": "Identificar a estrutura exigida para Território Federal acima do limite populacional indicado.",
 "fcc-dpe-am-2023-b-t001-q44": "Identificar os legitimados para apresentar proposta de emenda constitucional.",
 "fcc-dpe-am-2023-b-t001-q45": "Identificar as garantias constitucionais da magistratura.",
 "fcc-dpe-am-2023-b-t001-q46": "Identificar os instrumentos orçamentários de iniciativa do Executivo.",
 "fcc-dpe-am-2023-b-t001-q47": "Identificar os princípios gerais previstos para a atividade econômica.",
 "fcc-dpe-am-2023-b-t001-q48": "Identificar as garantias constitucionais asseguradas à instituição do júri.",
 "fcc-dpe-am-2023-b-t001-q49": "Identificar a hipótese de retroatividade da lei penal.",
 "fcc-dpe-am-2023-b-t001-q50": "Identificar o remédio cabível diante da ausência de norma regulamentadora.",
 "fcc-dpe-am-2023-b-t001-q51": "Identificar o tipo de planejamento que define a direção da organização.",
 "fcc-dpe-am-2023-b-t001-q52": "Identificar o parâmetro empregado para verificar a realização e evolução dos resultados.",
 "fcc-dpe-am-2023-b-t001-q53": "Reconhecer as vertentes do modelo gerencial de Administração Pública.",
 "fcc-dpe-am-2023-b-t001-q54": "Identificar o estilo de liderança com decisões concentradas no líder.",
 "fcc-dpe-am-2023-b-t001-q55": "Identificar o foco da governança pública na perspectiva do modelo gerencial.",
 "fcc-dpe-am-2023-b-t001-q56": "Identificar o significado de accountability na gestão pública.",
 "fcc-dpe-am-2023-b-t001-q57": "Identificar o princípio orçamentário que relaciona receita estimada e despesa autorizada.",
 "fcc-dpe-am-2023-b-t001-q58": "Identificar a regra sobre o formato de realização do pregão.",
 "fcc-dpe-am-2023-b-t001-q59": "Identificar o processo de organização de materiais por características semelhantes.",
 "fcc-dpe-am-2023-b-t001-q60": "Reconhecer as etapas do processo de classificação de materiais.",
 "fcc-dpe-am-2022-ago-b-t004-q01": "Identificar a passagem em que o autor se dirige diretamente ao leitor.",
 "fcc-dpe-am-2022-ago-b-t004-q02": "Identificar a reação do narrador ao recebimento do prêmio.",
 "fcc-dpe-am-2022-ago-b-t004-q03": "Escolher o conectivo que conserva a relação lógica entre as orações.",
 "fcc-dpe-am-2022-ago-b-t004-q04": "Identificar um termo que desempenha a mesma função sintática do destacado.",
 "fcc-dpe-am-2022-ago-b-t004-q05": "Reescrever a hipótese condicional sem alterar a correção e o sentido.",
 "fcc-dpe-am-2022-ago-b-t004-q06": "Identificar um exemplo de metonímia pela substituição de termos relacionados.",
 "fcc-dpe-am-2022-ago-b-t004-q07": "Identificar a mudança de classe gramatical sem alteração da forma da palavra.",
 "fcc-dpe-am-2022-ago-b-t004-q08": "Identificar a finalidade comunicativa principal da carta.",
 "fcc-dpe-am-2022-ago-b-t004-q09": "Identificar a frase que respeita as regras de correção gramatical.",
 "fcc-dpe-am-2022-ago-b-t004-q10": "Identificar a relação de sentido introduzida pela preposição para.",
 "fcc-dpe-am-2022-ago-b-t004-q11": "Transpor a fala para o discurso indireto ajustando pronomes e tempos verbais.",
 "fcc-dpe-am-2022-ago-b-t004-q12": "Identificar o valor de sentido contextual de uma forma verbal.",
 "fcc-dpe-am-2022-ago-b-t004-q13": "Substituir o pronome relativo preservando preposição, referência e sentido.",
 "fcc-dpe-am-2022-ago-b-t004-q14": "Identificar a relação semântica introduzida pela conjunção embora.",
 "fcc-dpe-am-2022-ago-b-t004-q15": "Identificar quem tem iniciativa legislativa sobre a organização da DPE-AM.",
 "fcc-dpe-am-2022-ago-b-t004-q16": "Identificar a posição constitucional e a missão da Defensoria Pública.",
 "fcc-dpe-am-2022-ago-b-t004-q17": "Identificar os direitos dos assistidos previstos na LC 80.",
 "fcc-dpe-am-2022-ago-b-t004-q18": "Identificar o órgão competente para propor instauração de processo disciplinar na DPE-AM.",
 "fcc-dpe-am-2022-ago-b-t004-q19": "Identificar a extensão da autonomia funcional e administrativa das Defensorias Públicas.",
 "fcc-dpe-am-2022-ago-b-t004-q20": "Identificar a jornada de trabalho prevista para os cargos do quadro auxiliar da DPE-AM.",
 "fcc-dpe-am-2022-ago-b-t004-q22": "Identificar os princípios expressos no caput do artigo 37 da Constituição.",
 "fcc-dpe-am-2022-ago-b-t004-q23": "Reconhecer a classificação dos poderes-deveres administrativos.",
 "fcc-dpe-am-2022-ago-b-t004-q24": "Identificar qual categoria corresponde aos serviços públicos sociais.",
 "fcc-dpe-am-2022-ago-b-t004-q26": "Identificar os vícios do ato administrativo que admitem convalidação.",
 "fcc-dpe-am-2022-ago-b-t004-q27": "Distinguir os órgãos da Administração direta das entidades da indireta.",
 "fcc-dpe-am-2022-ago-b-t004-q29": "Identificar o tempo de efetivo exercício necessário à estabilidade do servidor.",
 "fcc-dpe-am-2022-ago-b-t004-q31": "Identificar o órgão competente para receber e fiscalizar a prestação de contas.",
 "fcc-dpe-am-2022-ago-b-t004-q32": "Identificar a entidade criada para a gestão associada de serviços públicos entre entes.",
 "fcc-dpe-am-2022-ago-b-t004-q33": "Identificar a natureza e os requisitos das organizações da sociedade civil de interesse público.",
 "fcc-dpe-am-2022-ago-b-t004-q34": "Relacionar a idade do candidato ao cargo para o qual é elegível.",
 "fcc-dpe-am-2022-ago-b-t004-q35": "Distinguir o prazo prescricional dos créditos trabalhistas do prazo para ajuizar a ação.",
 "fcc-dpe-am-2022-ago-b-t004-q36": "Identificar o ente competente para instituir o IPI.",
 "fcc-dpe-am-2022-ago-b-t004-q37": "Identificar o princípio tributário que impede a cobrança sobre fatos anteriores à lei.",
 "fcc-dpe-am-2022-ago-b-t004-q38": "Identificar a atribuição privativa do Presidente da República.",
 "fcc-dpe-am-2022-ago-b-t004-q39": "Identificar a garantia constitucional que veda juízo ou tribunal de exceção.",
 "fcc-dpe-am-2022-ago-b-t004-q40": "Conferir cada afirmação com as garantias fundamentais previstas na Constituição.",
 "fcc-dpe-am-2022-ago-b-t004-q41": "Identificar o princípio constitucional concretizado pela publicação dos atos administrativos.",
 "fcc-dpe-am-2022-ago-b-t004-q43": "Distinguir as hipóteses de voto facultativo e de impedimento do alistamento.",
 "fcc-dpe-am-2022-ago-b-t004-q44": "Identificar as matérias que não podem ser disciplinadas por medida provisória.",
 "fcc-dpe-am-2022-ago-b-t004-q45": "Identificar os requisitos constitucionais para realizar reunião em local público.",
 "fcc-dpe-am-2022-ago-b-t004-q46": "Distinguir os requisitos de suspensão e de dissolução compulsória de associação.",
 "fcc-dpe-am-2022-ago-b-t004-q47": "Conferir as afirmações sobre atuação estatal e tratamento diferenciado na ordem econômica.",
 "fcc-dpe-am-2022-ago-b-t004-q48": "Identificar as hipóteses constitucionais de intervenção estadual no Município.",
 "fcc-dpe-am-2022-ago-b-t004-q49": "Identificar o instrumento normativo exigido para instituir região metropolitana.",
 "fcc-dpe-am-2022-ago-b-t004-q50": "Identificar as matérias de legislação concorrente entre União, Estados e DF.",
 "fcc-dpe-am-2022-ago-b-t004-q51": "Identificar o nível do planejamento pela abrangência e pelo horizonte temporal.",
 "fcc-dpe-am-2022-ago-b-t004-q52": "Identificar o objetivo da governança nas organizações públicas.",
 "fcc-dpe-am-2022-ago-b-t004-q53": "Identificar o princípio da licitação que também está expresso no artigo 37 da Constituição.",
 "fcc-dpe-am-2022-ago-b-t004-q55": "Identificar o instrumento que conecta o planejamento plurianual ao orçamento anual.",
 "fcc-dpe-am-2022-ago-b-t004-q56": "Identificar o significado do princípio da unidade orçamentária.",
 "fcc-dpe-am-2022-ago-b-t004-q58": "Distinguir a descentralização da desconcentração pelo destinatário da competência.",
 "fcc-dpe-am-2022-ago-b-t004-q59": "Identificar as características jurídicas das autarquias.",
 "fcc-dpe-am-2022-ago-b-t004-q21-l14133-v1": "Identificar as modalidades de licitação vigentes na Lei 14.133/2021.",
 "fcc-dpe-am-2022-fev-b01-t001-q30-l14133-v1": "Distinguir as modalidades atuais de institutos e modalidades extintas.",
 "fcc-dpe-am-2022-ago-b-t004-q60-l14133-v1": "Identificar os requisitos e limites da garantia de proposta no pregão.",
 "fcc-dpe-am-2022-ago-b-t004-q42-ec131-v1": "Identificar as hipóteses constitucionais de cancelamento da naturalização.",
 "fcc-dpe-am-2023-b-t001-q43-ec138-v1": "Identificar as hipóteses de acumulação remunerada de cargos públicos.",
 "fcc-dpe-am-2023-b-t001-q35-cf6-v1": "Identificar o direito social incorporado posteriormente ao artigo 6º da Constituição.",
 "fcc-dpe-am-2023-b-t001-q18-l8429-v1": "Identificar os requisitos do ato de improbidade administrativa na redação aplicável.",
 "fcc-dpe-am-2022-ago-b-t004-q25-l8987-v1": "Identificar a forma de formalização e as características da permissão de serviço público.",
 "fcc-al-ms-2026-25-t002-q26": "Identificar a composição, competência ou característica constitucional do Conselho Nacional de Justiça.",
 "fcc-mpe-se-2026-11-t001-q39": "Identificar quem pode ser sujeito ativo do crime de abuso de autoridade.",
 "fcc-cpu-pe-2026-48-t004-q50": "Identificar o elemento da cultura organizacional que resulta da repetição de um rito.",
 "fcc-mpe-pi-2025-10-t002-q60": "Distinguir o diagnóstico ambiental da SWOT da priorização de problemas pela GUT.",
 "fcc-mpe-pi-2025-10-t002-q34": "Identificar as hipóteses constitucionais de acumulação de cargos remunerados.",
 "fcc-mpe-se-2026-11-t001-q26": "Identificar os requisitos para o desmembramento e a criação de novo Estado.",
 "fcc-trt-6-2025-f06-t005-q02": "Identificar o emprego gramatical correto do termo sublinhado.",
 "fcc-al-ms-2026-25-t002-q68": "Identificar a característica essencial da cooperação em redes interorganizacionais públicas.",
 "fcc-trt-6-2025-f06-t005-q38": "Identificar o poder administrativo exercido na regulamentação por decreto de infrações previstas em lei.",
 "fcc-acervo-csv-2018-csv-administrativo-0051-adapt-v1": "Identificar os requisitos para extinguir unilateralmente o contrato por inadimplemento."
};
const goals={
 gut:'Identificar como priorizar problemas pelos critérios da matriz GUT.',
 swot:'Distinguir os fatores internos dos externos na análise SWOT.',
 bsc:'Relacionar os indicadores às perspectivas do Balanced Scorecard.',
 niveis:'Distinguir os níveis estratégico, tático e operacional do planejamento.',
 podc:'Associar a ação do gestor à função administrativa correspondente.',
 pdca:'Identificar a etapa do PDCA pela ação realizada.',
 'tres-es':'Distinguir eficiência, eficácia e efetividade pelo resultado descrito.',
 comunicacao:'Identificar o fluxo de comunicação pela direção da mensagem.',
 indicadores:'Distinguir indicadores, metas e resultados do desempenho.',
 'controle-social':'Identificar os mecanismos de participação e transparência.',
 materiais:'Identificar a atividade de administração de materiais descrita.',
 qualidade:'Relacionar o conceito ou ferramenta de qualidade à sua finalidade.',
 conflito:'Distinguir as abordagens e técnicas de gestão de conflitos.',
 'lider-situacional':'Relacionar a teoria de liderança às características do modelo.',
 'controle-adm':'Identificar quem exerce o controle, seu objeto e seus limites.',
 responsabilidade:'Distinguir a responsabilidade perante a vítima do direito de regresso.',
 improbidade:'Identificar o tipo de improbidade e os requisitos da conduta.',
 nacionalidade:'Aplicar as regras constitucionais sobre nacionalidade ao caso.',
 politicos:'Identificar os requisitos, restrições e efeitos dos direitos políticos.',
 estado:'Identificar a competência constitucional do ente federativo.',
 'proc-leg':'Identificar o procedimento ou requisito do processo legislativo.',
 verbos:'Identificar o tempo, modo ou valor do verbo no contexto.',
 pronomes:'Identificar a função, referência ou emprego do pronome no contexto.',
 regencia:'Identificar a preposição exigida pelo termo regente.',
 interpretacao:'Identificar a ideia ou inferência sustentada pelo texto.',
 governanca:'Distinguir governança, governabilidade e accountability.',
 modelos:'Identificar o modelo de Administração Pública pelas suas características.',
 estruturas:'Identificar a estrutura organizacional pela forma de divisão do trabalho.',
 competencias:'Relacionar as atividades de gestão por competências às suas etapas.',
 clima:'Distinguir clima e cultura organizacional.',
 xy:'Distinguir as pressuposições das teorias X e Y de McGregor.',
 maslow:'Identificar o nível de necessidade na hierarquia de Maslow.',
 herzberg:'Distinguir fatores higiênicos dos fatores motivacionais.',
 lideranca:'Identificar o estilo de liderança pelo comportamento descrito.',
 pert:'Identificar a ferramenta ou o caminho crítico de um projeto.',
 pareto:'Identificar a finalidade da ferramenta de priorização de Pareto.',
 horn:'Identificar o viés que distorce a avaliação de desempenho.',
 '360':'Identificar quem participa da avaliação de desempenho de 360 graus.',
 campo:'Identificar a característica do método de avaliação por pesquisa de campo.',
 decisao:'Distinguir decisões programadas e não programadas.',
 coordenacao:'Identificar o mecanismo de coordenação do trabalho.',
 tacito:'Distinguir conhecimento tácito e explícito.',
 processos:'Relacionar a atividade ou ferramenta à gestão de processos.',
 orcamento:'Distinguir as funções do PPA, da LDO e da LOA.',
 'principios-orc':'Identificar o princípio orçamentário aplicável à situação.',
 centralizacao:'Distinguir a organização direta, indireta e a distribuição de competências.',
 atos:'Distinguir anulação, revogação e convalidação do ato administrativo.',
 atributos:'Identificar o atributo do ato administrativo pela sua característica.',
 poderes:'Identificar o poder administrativo exercido e os limites de sua atuação.',
 'registro-precos':'Identificar os requisitos e usos do sistema de registro de preços.',
 'fases-licit':'Identificar a sequência e a função das fases da licitação.',
 'criterios-licit':'Identificar o critério de julgamento adequado ao objeto da licitação.',
 contratos:'Identificar a regra aplicável à formação ou execução do contrato administrativo.',
 arbitragem:'Identificar o meio adequado de resolução de controvérsias contratuais.',
 'atos-vinc':'Distinguir vinculação e discricionariedade nos elementos do ato.',
 agentes:'Identificar o instituto de ingresso, movimentação ou saída do cargo público.',
 'processo-adm':'Identificar a regra ou competência no processo administrativo.',
 'servicos-publicos':'Identificar a forma de prestação ou delegação do serviço público.',
 lailgpd:'Identificar a regra aplicável ao acesso à informação ou aos dados pessoais.',
 domicilio:'Identificar os limites e as exceções à inviolabilidade do domicílio.',
 associacao:'Identificar as garantias e limites constitucionais do direito de associação.',
 sociais:'Identificar o direito social ou trabalhista previsto na Constituição.',
 justica:'Distinguir as funções e competências das instituições essenciais à Justiça.',
 sintaxe:'Identificar a função sintática do termo no contexto da oração.',
 figuras:'Identificar o recurso de linguagem ou seu efeito de sentido.',
 reescrita:'Verificar se a reescrita mantém o sentido e a correção exigidos.',
 sequencias:'Identificar o padrão entre os termos e aplicá-lo à sequência.',
 medias:'Distinguir média, mediana e moda e aplicar a medida pedida.',
 conjuntos:'Identificar os elementos de cada conjunto sem contagem duplicada.',
 'seg-info':'Identificar a medida ou ferramenta de segurança pela sua finalidade.',
 licitacao:'Identificar a modalidade de licitação adequada ao objeto e ao caso.',
 'contratacao-direta':'Distinguir dispensa e inexigibilidade pelos requisitos da contratação.',
 remedios:'Identificar o remédio constitucional adequado ao direito ameaçado.',
 limpe:'Identificar o princípio administrativo pela situação apresentada.',
 defensoria:'Identificar a função, atribuição ou garantia institucional da Defensoria.',
 'principios-dpe':'Distinguir os princípios institucionais da Defensoria Pública.',
 crase:'Identificar se há preposição e artigo que justificam a crase.',
 concordancia:'Identificar o termo que determina a concordância no contexto.',
 pontuacao:'Relacionar a pontuação à estrutura da oração e ao sentido.',
 coesao:'Identificar a relação de sentido ou referência criada pelo conectivo.',
 vozes:'Identificar a voz verbal ou realizar a transformação sem mudar o sentido.',
 porcentagem:'Identificar a base de cálculo e aplicar o percentual pedido.',
 probabilidade:'Identificar os casos favoráveis e possíveis do evento pedido.'
};
/* Distinções frequentes que merecem uma intenção mais precisa do que o tema
 * amplo (por exemplo, Fiedler e Hersey não são o mesmo modelo). */
const targeted=[
 [/\bmatriz gut\b.{0,80}\bmatriz swot\b|\bswot\b.{0,80}\bgut\b/,'Distinguir a priorização de problemas pela GUT do diagnóstico ambiental pela SWOT.'],
 [/mandado de injuncao|falta de norma regulamentadora/,'Identificar o remédio constitucional cabível diante da ausência de regulamentação.'],
 [/habeas data/,'Identificar as hipóteses de cabimento do habeas data.'],
 [/abuso de autoridade/,'Identificar os requisitos ou efeitos da conduta descrita na Lei de Abuso de Autoridade.'],
 [/conselho nacional de justica/,'Identificar a composição, competência ou característica constitucional do CNJ.'],
 [/tempo e modo|mesmos? tempos? e modos?/,'Reconhecer a flexão verbal no tempo e modo solicitados.'],
 [/acao continua|valor (temporal|aspectual) do verbo/,'Identificar o valor de continuidade ou duração expresso pelo verbo.'],
 [/garantia de proposta/,'Identificar os requisitos e limites da garantia de proposta na licitação.'],
 [/retroatividade da lei penal|lei penal.{0,25}retroagir/,'Identificar as hipóteses de retroatividade da lei penal.'],
 [/poder regulamentar|decreto regulamentar/,'Identificar a função e os limites do poder regulamentar.'],
 [/desmembrad[ao].{0,65}(estado|territorio)|criacao de novo estado/,'Identificar os requisitos constitucionais de alteração territorial dos Estados.'],
 [/jornada de trabalho/,'Identificar a jornada de trabalho aplicável ao caso.'],
 [/principio da publicidade|princípio da publicidade/,'Identificar as exigências e os limites do princípio da publicidade.'],
 [/estabilidade.{0,80}efetivo exercicio|efetivo exercicio.{0,70}estabilidade/,'Identificar os requisitos de tempo para adquirir estabilidade.'],
 [/hersey|blanchard/,'Associar a maturidade do subordinado ao estilo de liderança.'],
 [/fiedler|fiediler/,'Identificar as variáveis situacionais do modelo de Fiedler.'],
 [/blake.{0,35}mouton|grid gerencial/,'Identificar os eixos da grade gerencial e o estilo correspondente.'],
 [/vroom|teoria da expecta(?:ncia|tiva)/,'Distinguir expectativa, instrumentalidade e valência na motivação.'],
 [/mcclelland|necessidades adquiridas/,'Identificar as necessidades de realização, afiliação e poder.'],
 [/teoria da equidade|\badams\b/,'Identificar como a comparação entre esforços e recompensas afeta a motivação.'],
 [/locke|teoria (da|de) fixacao de metas/,'Relacionar as características das metas ao desempenho.'],
 [/alderfer|teoria erg/,'Distinguir as necessidades de existência, relacionamento e crescimento.'],
 [/walton|qualidade de vida no trabalho/,'Identificar o modelo ou dimensão de qualidade de vida no trabalho.'],
 [/avaliacao de desempenho|avaliar o desempenho/,'Identificar a finalidade, o método ou o viés da avaliação de desempenho.'],
 [/recrutamento|selecao de pessoal/,'Distinguir as etapas de atração e seleção de pessoas.'],
 [/treinamento.{0,35}desenvolvimento/,'Distinguir treinamento, desenvolvimento e seus objetivos.'],
 [/delegacao.{0,20}(atribui|competenc)|avocacao/,'Identificar quem pode delegar ou avocar competência e em que condições.'],
 [/servidao administrativa|desapropriacao|requisicao administrativa|ocupacao temporaria|tombamento/,'Distinguir as formas de intervenção administrativa na propriedade.'],
 [/acumulacao (remunerada|de cargos)|acumular.{0,30}cargo/,'Identificar quando a acumulação de cargos públicos é permitida.'],
 [/estabilidade.{0,90}(cargo|servidor)|perda do cargo/,'Identificar os requisitos da estabilidade e as hipóteses de perda do cargo.'],
 [/concurso publico.{0,70}(prazo|validade|prorrog)/,'Identificar a validade e a possibilidade de prorrogação do concurso público.'],
 [/mandato eletivo.{0,70}(cargo|servidor)|servidor.{0,70}mandato eletivo/,'Identificar a regra para o servidor público que exerce mandato eletivo.'],
 [/prisao em flagrante|audiencia de custodia/,'Identificar a providência processual cabível após a prisão.'],
 [/acordo de nao persecucao penal/,'Identificar os requisitos ou efeitos do acordo de não persecução penal.'],
 [/citacao por edital/,'Identificar as hipóteses e requisitos da citação por edital.'],
 [/prova testemunhal/,'Identificar as regras de produção e intimação da prova testemunhal.'],
 [/recurso de apelacao/,'Identificar os efeitos ou requisitos do recurso de apelação.'],
 [/chamamento ao processo|intervencao de terceiros/,'Identificar a modalidade de intervenção de terceiros cabível.'],
 [/contestacao.{0,70}(preliminar|merito)/,'Distinguir as matérias preliminares da defesa de mérito.'],
 [/intervalo para repouso|intervalo intrajornada|intervalo interjornada/,'Identificar a regra de intervalo aplicável à jornada de trabalho.'],
 [/teletrabalho/,'Identificar os requisitos e efeitos jurídicos do teletrabalho.'],
 [/grupo economico|responsabilidade solidaria.{0,40}empreg/,'Identificar os requisitos e efeitos da responsabilidade entre empregadores.'],
 [/recurso ordinario|recurso de revista|agravo de peticao/,'Identificar o recurso trabalhista cabível ou seus requisitos.'],
 [/imunidade tributaria|imunidade reciproca/,'Identificar a hipótese de imunidade e seu alcance.'],
 [/comissao parlamentar de inquerito|\bcpi\b/,'Identificar os poderes e limites das comissões parlamentares de inquérito.'],
 [/veto presidencial|vet(?:ar|o).{0,35}presidente/,'Identificar o procedimento e os efeitos do veto presidencial.'],
 [/medida provisoria/,'Identificar os requisitos, limites ou efeitos das medidas provisórias.'],
 [/emenda (a constituicao|constitucional).{0,75}(quorum|votac|proposta)|clausulas petreas/,'Identificar o procedimento e os limites da reforma constitucional.'],
 [/intervencao (federal|estadual)/,'Identificar as hipóteses, competência e procedimento de intervenção.'],
 [/sancao.{0,45}(licitac|contrat)|declaracao de inidoneidade|impedimento de licitar/,'Identificar a sanção licitatória e seus requisitos, prazo ou alcance.'],
 [/agente de contratacao/,'Identificar as atribuições e condições de atuação do agente de contratação.'],
 [/reequilibrio|equilibrio economico.financeiro/,'Identificar quando cabe preservar ou recompor o equilíbrio contratual.'],
 [/encampacao|caducidade.{0,30}(concessao|rescisao)/,'Distinguir as formas de extinção da concessão de serviço público.'],
 [/parcerias? publico.privadas?|\bppp\b/,'Identificar a modalidade ou requisito da parceria público-privada.'],
 [/credenciamento/,'Identificar quando e como se aplica o procedimento de credenciamento.'],
 [/motivos determinantes/,'Identificar a relação entre a motivação declarada e a validade do ato.'],
 [/igualdade formal|igualdade material|acoes afirmativas/,'Distinguir igualdade formal, igualdade material e ações afirmativas.'],
 [/discriminacao (direta|indireta)/,'Distinguir a discriminação direta da indireta pelo efeito da conduta.'],
 [/acessibilidade|barreiras.{0,35}deficiencia/,'Identificar a medida de acessibilidade ou a barreira a ser removida.'],
 [/inversao sintatica/,'Identificar o efeito de sentido provocado pela inversão da ordem sintática.'],
 [/sujeito posposto/,'Identificar o sujeito mesmo quando aparece depois do verbo.'],
 [/discurso indireto livre/,'Identificar as características do discurso indireto livre.'],
 [/discurso direto|discurso indireto/,'Distinguir as formas de reprodução da fala no texto.'],
 [/formacao de palavras|derivacao|composicao.{0,25}palavra/,'Identificar o processo de formação da palavra.'],
 [/acentuacao|acentuar|acento grafico/,'Identificar a regra de acentuação aplicável.'],
 [/grafia|ortografia|hifen|porques/,'Identificar a grafia adequada ao contexto.'],
 [/sinonimia|sinonimo|antonimia|antonimo/,'Identificar a equivalência ou oposição de sentidos no contexto.'],
 [/inteligencia artificial.{0,100}(automacao|workflow)|automacao de documentos/,'Identificar a finalidade da automação inteligente no trabalho administrativo.'],
 [/planilha|excel|libreoffice calc/,'Identificar o efeito da função ou operação na planilha.'],
 [/windows|explorador de arquivos/,'Identificar a função ou o efeito da operação no sistema.'],
 [/multiplicados.{0,100}numero|divisibilidade|divisor|multiplos/,'Inferir os números possíveis pelas relações de divisibilidade.'],
 [/fracao|fracoes/,'Identificar a parte e o todo e efetuar a operação com frações.'],
 [/velocidade media|distancia.{0,65}tempo/,'Relacionar distância, tempo e velocidade para encontrar o valor pedido.'],
 [/razao e proporcao|grandezas proporcionais|regra de tres/,'Identificar a relação entre as grandezas e aplicar a proporção.'],
 [/logica proposicional|proposicao|equivalencia logica/,'Identificar o valor lógico ou a equivalência da proposição.']
];
const broadTopics=new Set(['geral','legislacao','legislacao basica','legislacao institucional','direitos individuais','direitos e garantias','administracao publica','licitações','licitacoes e contratos','comportamento organizacional','gestao de pessoas','matematica e raciocinio logico']);
const tidy=s=>String(s??'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const cleanGoal=s=>{s=tidy(s).replace(/[.!?]+$/,'');return s&&s.length<160?s+'.':'';};
function commandGoal(e,topic){
 const n=norm(e),subject=topic.replace(/[.!?]+$/,'');
 if(!subject)return '';
 if(/\b(?:exceto|incorreta|errada)\b/.test(n.slice(-200)))return 'Identificar a exceção ou afirmação incorreta sobre '+subject+'.';
 if(/\b(?:qual|quais|o|no|pelo) prazo\b|\bprazo (?:maximo|minimo|de validade)\b/.test(n.slice(-200)))return 'Identificar o prazo aplicável: '+subject+'.';
 if(/\b(?:compete|competencia|atribuicao)\b/.test(n.slice(-130)))return 'Identificar quem tem a competência ou atribuição: '+subject+'.';
 if(/\b(?:qual (?:e )?[oa]|tem como|consiste em|objetivo (?:e|do|da)|finalidade (?:e|do|da))\s*(?:finalidade|objetivo|funcao)?\b/.test(n.slice(-120))&&/\b(?:finalidade|objetivo|funcao)\b/.test(n.slice(-120)))return 'Identificar a finalidade: '+subject+'.';
 if(/\b(?:corret[oa]s? apenas|apenas os itens|apenas em|afirmacoes corretas)\b/.test(n.slice(-150)))return 'Conferir cada afirmação sobre '+subject+' e identificar as corretas.';
 return '';
}
function objective(q,shown){
 if(!get(q,shown))return null;
 const edited=cleanGoal(q.objetivo||(Object.prototype.hasOwnProperty.call(editorial,q.id)?editorial[q.id]:''));if(edited)return {text:edited,kind:'editorial'};
 const e=tidy(q.e),stem=norm(e),topic=tidy(q.t),tn=norm(topic),area=norm(q.m);
 const target=targeted.find(([pattern,label])=>pattern.test(stem)&&(!/divisibilidade|proporcao|proposicao|fracoes|distancia, tempo/.test(norm(label))||/matematica|raciocinio/.test(area)));
 // Conserve o comando negativo mesmo que uma regra temática tenha sido encontrada.
 const negative=/\b(?:exceto|incorreta|errada)\b/.test(stem.slice(-150));
 const wrap=(value,kind)=>({text:cleanGoal(value)||cleanGoal('Identificar o conhecimento exigido: '+(topic||tidy(q.m)))||'Identificar o conceito exigido pelo comando da questão.',kind});
 const exactTopic=topic.includes('—')||topic.includes('×')||topic.includes(':');
 if(target&&!negative)return wrap(target[1],'conceito');
 if(exactTopic&&topic.length<=100&&!broadTopics.has(tn)){
  return wrap(commandGoal(e,topic)||'Identificar a regra ou o conceito de '+topic+'.','assunto');
 }
 const r=match(q);
 if(r&&goals[r.key]&&(r.pattern.test(stem)||r.pattern.test(tn))){
  const specific=commandGoal(e,topic);
  if(negative&&topic&&!broadTopics.has(tn))return wrap(specific,'comando');
  return wrap(negative?goals[r.key].replace(/\.$/,'')+' e localizar a alternativa incorreta.':goals[r.key],'conceito');
 }
 if(topic&&!broadTopics.has(tn)){
  return wrap(commandGoal(e,topic)||(/^portugues|lingua portuguesa/.test(area)?'Reconhecer o emprego de ':'Aplicar a regra ou o conceito de ')+topic+' no contexto da questão.','assunto');
 }
 // Em questões classificadas apenas como "Geral", não adivinhar um subtema.
 // Aproveitar um comando completo e curto quando ele existe no enunciado.
 const questions=e.match(/(?:^|[.!;] )([^!?]{12,115}\?)(?=\s|$)/g)||[];
 const command=questions.at(-1)?.replace(/^[.!;]\s*/,'').trim();
 if(command)return wrap('Identificar a resposta para: '+command,'comando');
 const about=e.match(/(?:^|[.!;] )(?:Sobre|A respeito d[aeo]s?|No tocante a|Em relação a|Quanto a)\s+([^,;:.?]{5,85})/i)?.[1];
 if(about)return wrap('Reconhecer a regra ou o conceito sobre '+about+'.','comando');
 const fallback=tidy(q.m)||'o assunto apresentado';
 return wrap('Identificar a regra ou o conceito aplicável ao caso de '+fallback+'.','geral');
}
function objectiveHTML(q,shown){
 const result=objective(q,shown);
 return result?'<p class="bu-intencao-prova"><b>O que a banca quer?</b> '+escape(result.text)+'</p>':'';
}
function shortFund(fundamento){
 if(fundamento.length<=220)return fundamento;
 // Não cortar frase no meio. Abreviações legais e números não finalizam uma frase.
 const found=fundamento.match(/^([\s\S]{35,210}?[.!?])(?=\s+[A-ZÀ-Ú]|$)/);
 if(!found||/\b(?:art|inc|al|cf|lc|lei|n|ex)\.$/i.test(found[1]))return '';
 return found[1].trim();
}
function compactMacete(q,v){
 if(v.kind!=='associacao')return '';
 const stem=norm(q.e),answer=norm(q.o[q.a]),topic=norm(q.t);
 // Um macete curto, apenas quando a associação está ligada ao conceito pedido.
 if(v.key==='lider-situacional'){
  if(/hersey|blanchard/.test(stem)&&/muito baix[ao]|baixissima/.test(stem)&&/dar ord|determinar|dirigir/.test(answer))return 'Menos maturidade = mais comando.';
  if(/fiedler|fiediler/.test(stem)&&/relacao|tarefa|poder/.test(answer))return v.blocks.find(b=>b[0]==='Fiedler')?.[1]||'';
  if(/blake|mouton|grid gerencial/.test(stem))return v.blocks.find(b=>b[0]==='Blake e Mouton')?.[1]||'';
  return '';
 }
 if(v.key==='swot'){
  if(/ameacas|oportunidades|ambiente externo/.test(answer)&&!/forcas|fraquezas|ambiente interno/.test(answer))return v.blocks.find(b=>b[0]==='Ambiente externo')?.[1]||'';
  if(/forcas|fraquezas|ambiente interno/.test(answer)&&!/ameacas|oportunidades|ambiente externo/.test(answer))return v.blocks.find(b=>b[0]==='Ambiente interno')?.[1]||'';
  return '';
 }
 const rules=R.find(r=>r.key===v.key);if(!rules||!rules.pattern.test(stem+' '+topic))return '';
 if(v.blocks.length===1)return v.blocks[0][1].length<=125?v.blocks[0][1]:'';
 const eligible=v.blocks.filter(b=>{const name=norm(b[0]);return name.length>=4&&/^[a-z0-9 ]+$/.test(name)&&(' '+answer.replace(/[^a-z0-9 ]/g,' ')+' ').includes(' '+name+' ');});
 return eligible.length===1&&eligible[0][1].length<=125?eligible[0][1]:'';
}
/* Uma correção principal: fundamento e macete concisos. O conteúdo original
 * permanece disponível sob demanda, sem duplicar o texto no fluxo de leitura. */
function html(q,shown,note){const v=get(q,shown);if(!v)return '';
 let fallback='';
 if(v.key==='lider-situacional'){
  const stem=norm(q.e),answer=norm(q.o[q.a]);
  if(/hersey|blanchard/.test(stem)&&/muito baix[ao]|baixissima/.test(stem)&&/dar ord|determinar|dirigir/.test(answer))fallback='Maturidade muito baixa exige maior direção do líder.';
  else if(/fiedler|fiediler/.test(stem)&&/relacao/.test(answer)&&/tarefa/.test(answer)&&/poder/.test(answer))fallback='O modelo avalia a relação líder-liderados, a estrutura da tarefa e o poder de posição.';
 }
 const fundamento=String(note||fallback).trim().replace(/^\s*(?:[A-E]\)\s*)?(?:Correta|Certa)\s*[.:–-]\s*/i,'');
 if(v.kind!=='associacao'&&!fundamento)return '';
 const curto=shortFund(fundamento),dica=compactMacete(q,v);
 const explicacao=(curto?'<p class="bu-macete-fund"><b>Por quê?</b> '+escape(curto)+'</p>':'')+
  (fundamento&&curto!==fundamento?'<details class="bu-macete-fund"><summary>'+(curto?'Ver fundamento completo':'Por quê? Ver fundamento')+'</summary><p>'+escape(fundamento)+'</p></details>':'');
 const macetes=v.kind==='associacao'?'<details class="bu-macete-comparacoes"><summary>Ver macetes e comparações</summary>'+v.blocks.map((b,i)=>'<div class="bu-macete-conceito'+(i?' bu-macete-separador':'')+'"><strong>'+escape(b[1])+'</strong><span><b>'+escape(b[0])+':</b> '+escape(b[2])+'</span></div>').join('')+'</details>':'';
 return '<section class="bu-macete-prova" aria-label="Comentário da alternativa correta">'+explicacao+(dica?'<p class="bu-macete-fund"><b>Macete:</b> '+escape(dica)+'</p>':'')+macetes+'</section>';
}
const api={get,html,objective,objectiveHTML,rules:R.map(r=>r.key)};root.BUMacetesProva=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

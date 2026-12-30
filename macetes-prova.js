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
 rules=rules.filter(r=>r.key!=='porcentagem'||/matematica|raciocinio/.test(m));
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
/* Uma correção principal, sem repetir dicas genéricas ou a mesma justificativa. */
function html(q,shown,note){const v=get(q,shown);if(!v)return '';
 const fundamento=String(note||'').trim().replace(/^\s*(?:[A-E]\)\s*)?(?:Correta|Certa)\s*[.:–-]\s*/i,'');
 if(v.kind!=='associacao'&&!fundamento)return '';
 const explicacao=fundamento?(fundamento.length>320
  ?'<details class="bu-macete-fund"><summary>Fundamento da resposta</summary><p>'+escape(fundamento)+'</p></details>'
  :'<p class="bu-macete-fund">'+escape(fundamento)+'</p>'):'';
 const macetes=v.kind==='associacao'?'<h4>💡 Macete para não errar na prova</h4>'+v.blocks.map((b,i)=>'<div class="bu-macete-conceito'+(i?' bu-macete-separador':'')+'"><strong>'+escape(b[1])+'</strong><span><b>'+escape(b[0])+':</b> '+escape(b[2])+'</span></div>').join(''):'';
 return '<section class="bu-macete-prova" aria-label="Comentário da alternativa correta">'+explicacao+macetes+'</section>';
}
const api={get,html,rules:R.map(r=>r.key)};root.BUMacetesProva=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

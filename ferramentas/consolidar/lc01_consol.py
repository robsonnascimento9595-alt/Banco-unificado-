import json,re,copy
A=json.load(open('/tmp/lc01/lc01_arts.json'))
ROMV={'I':1,'V':5,'X':10,'L':50,'C':100}
def rom(s):
  t=0
  for i,c in enumerate(s):
    v=ROMV[c]; t+= -v if i+1<len(s) and ROMV[s[i+1]]>v else v
  return t
def pk(part):
  if part=='caput': return (0,0,'')
  if part=='pu': return (2,0,'')
  m=re.fullmatch(r'§(\d+)(b?)',part)
  if m: return (2,int(m.group(1)),m.group(2))
  if re.fullmatch(r'[a-z]',part): return (1,ord(part),'')
  return (1,rom(part),'')
def key(k): return tuple(pk(p) for p in k.split('.'))
L={}  # id -> dict
order=[]
for a in A:
  aid=('dft-' if a['dft'] else '')+a['n']
  L[aid]={'heads':a['heads'],'u':{k:[t,''] for k,t in a['u']},'status':'vigente','nota':''}
  order.append(aid)
LEIS={'140':'LC nº 140/2014','141':'LC nº 141/2014','154':'LC nº 154/2015','180':'LC nº 180/2017','191':'LC nº 191/2018','196':'LC nº 196/2019','241':'LC nº 241/2022','267':'LC nº 267/2024','288':'LC nº 288/2026'}
def S(art,k,t,lei,inc=False,obs=''):
  u=L[art]['u']; novo = k not in u
  u[k]=[t,f"({'Incluído' if (novo or inc) else 'Redação dada'} pela {LEIS[lei]}{obs})"]
def R(art,k,lei):
  L[art]['u'][k]=[None,f"(Revogado pela {LEIS[lei]})"]
  for kk in list(L[art]['u']):
    if kk.startswith(k+'.'): del L[art]['u'][kk]
def DEL(art,prefix):
  for kk in list(L[art]['u']):
    if kk==prefix or kk.startswith(prefix+'.'): del L[art]['u'][kk]
def NEW(art,after,units,lei,heads=None,status='vigente'):
  L[art]={'heads':heads or [],'u':{},'status':status,'nota':''}
  for k,t in units: L[art]['u'][k]=[t,'' ]
  if units: L[art]['u']['caput'][1]=f"(Incluído pela {LEIS[lei]})"
  order.insert(order.index(after)+1,art)
def REPL(art,units,lei,obs=''):
  L[art]['u']={}
  for k,t in units: L[art]['u'][k]=[t,'']
  L[art]['u']['caput'][1]=f"(Redação dada pela {LEIS[lei]}{obs})"
def REVART(art,lei):
  L[art]['u']={'caput':[None,f"(Revogado pela {LEIS[lei]})"]}; L[art]['status']='vetado/revogado'

# ---------- LC 154/2015 ----------
S('1','caput','A Defensoria Pública é instituição permanente, essencial à função jurisdicional do Estado, incumbindo-lhe, como expressão e instrumento do regime democrático, fundamentalmente, a orientação jurídica, a promoção dos direitos humanos e a defesa, em todos os graus, judicial e extrajudicial, dos direitos individuais e coletivos, de forma integral e gratuita, aos necessitados, na forma do inciso LXXIV do artigo 5.º da Constituição Federal.','154')
S('2','caput','A Defensoria Pública tem por princípios institucionais a unidade, a indivisibilidade, a impessoalidade e a independência funcional.','154')
S('2','pu','A Defensoria Pública é assegurada autonomia funcional, administrativa e financeira e a iniciativa de sua proposta orçamentária dentro dos limites estabelecidos na lei de diretrizes orçamentárias e subordinação ao disposto no artigo 99, §2.º da Constituição Federal.','154')
inc3={'I':'prestar orientação jurídica e exercer a defesa dos necessitados, em todos os graus;',
'II':'promover, prioritariamente, a solução extrajudicial dos litígios, visando à composição entre as pessoas em conflito de interesses, por meio de mediação, conciliação, arbitragem e demais técnicas de composição e administração de conflitos;',
'III':'promover a difusão e a conscientização dos direitos humanos, da cidadania e do ordenamento jurídico;',
'IV':'prestar atendimento interdisciplinar, por meio de órgãos ou de servidores de suas carreiras de apoio para o exercício de suas atribuições;',
'V':'exercer, mediante o recebimento dos autos com vista, a ampla defesa e o contraditório em favor de pessoas naturais e jurídicas, em processos administrativos e judiciais, perante todos os órgãos e em todas as instâncias, ordinárias ou extraordinárias, utilizando todas as medidas capazes de propiciar a adequada e efetiva defesa de seus interesses;',
'VI':'representar aos sistemas internacionais de proteção dos direitos humanos, postulando perante seus órgãos;',
'VII':'promover ação civil pública e todas as espécies de ações capazes de propiciar a adequada tutela dos direitos difusos, coletivos ou individuais homogêneos quando o resultado da demanda puder beneficiar grupo de pessoas hipossuficientes;',
'VIII':'exercer a defesa dos direitos e interesses individuais, difusos, coletivos e individuais homogêneos e dos direitos do consumidor, na forma do inciso LXXIV do artigo 5.º da Constituição Federal;',
'IX':'impetrar habeas corpus, mandado de injunção, habeas data e mandado de segurança ou qualquer outra ação em defesa das funções institucionais e prerrogativas de seus órgãos de execução;',
'X':'promover a mais ampla defesa dos direitos fundamentais dos necessitados, abrangendo seus direitos individuais, coletivos, sociais, econômicos, culturais e ambientais, sendo admissíveis todas as espécies de ações capazes de propiciar sua adequada e efetiva tutela;',
'XI':'exercer a defesa dos interesses individuais e coletivos da criança e do adolescente, do idoso, da pessoa portadora de necessidades especiais, da mulher vítima de violência doméstica e familiar e de outros grupos sociais vulneráveis que mereçam proteção especial do Estado;',
'XII':'acompanhar inquérito policial, inclusive com a comunicação imediata da prisão em flagrante pela autoridade policial, quando o preso não constituir advogado;',
'XIII':'patrocinar ação penal privada e a subsidiária da pública;',
'XIV':'exercer a curadoria especial nos casos previstos em lei;',
'XV':'atuar nos estabelecimentos policiais, penitenciários e de internação de adolescentes, visando a assegurar às pessoas, sob quaisquer circunstâncias, o exercício pleno de seus direitos e garantias fundamentais;',
'XVI':'atuar na preservação e reparação dos direitos de pessoas vítimas de tortura, abusos sexuais, discriminação ou qualquer outra forma de opressão ou violência, propiciando o acompanhamento e o atendimento interdisciplinar das vítimas;',
'XVII':'atuar nos Juizados Especiais;',
'XVIII':'participar, quando tiver assento, dos conselhos estaduais e municipais afetos às funções institucionais da Defensoria Pública, respeitadas as atribuições de seus ramos;'}
for k,t in inc3.items(): S('3',k,t,'154')
S('3','§2','As funções institucionais da Defensoria Pública serão exercidas inclusive contra as pessoas jurídicas de direito público.','154')
S('3','XIX','executar e receber as verbas sucumbenciais decorrentes de sua atuação, inclusive quando devidas por quaisquer entes públicos, destinando-as a fundos geridos pela Defensoria Pública e destinados, exclusivamente, ao aparelhamento da Defensoria Pública e à capacitação profissional de seus membros e servidores.','154')
S('3','XX','convocar audiências públicas para discutir matérias relacionadas às suas funções institucionais.','154')
S('3','§7','A assistência jurídica integral e gratuita custeada ou fornecida pelo Estado será exercida pela Defensoria Pública.','154')
S('3','§8','A capacidade postulatória do Defensor Público decorre exclusivamente de sua nomeação e posse no cargo público.','154')
S('3','§9','O exercício do cargo de Defensor Público é indelegável e privativo de membro da carreira.','154')
S('8','caput','A Defensoria Pública do Estado tem por chefe o Defensor Público- Geral, nomeado pelo Governador do Estado, dentre membros estáveis da carreira e maiores de 35 (trinta e cinco) anos, escolhidos em lista tríplice formada pelo voto direto, secreto, plurinominal e obrigatório de seus membros, para mandato de 2 (dois) anos, permitida uma recondução.','154')
S('9','VIII','prover os cargos de sua carreira e dos serviços auxiliares e praticar demais atos de gestão de pessoal, inclusive os relativos a concessão de vantagens, férias, licenças, dispensas e aplicação de sanções;','154')
S('11','pu.II','como membros eleitos, cinco representantes estáveis da carreira de Defensor Público, escolhidos pelo voto plurinominal, obrigatório e secreto de seus membros, para mandato de 2 (dois) anos, permitida uma recondução.','154')
S('11','pu.I.d','o Ouvidor Geral.','154')
S('18','XV','indicar os três nomes dos membros da carreira para que o Defensor Público-Geral nomeie, dentre estes, o Corregedor-Geral da Defensoria Pública.','154')
S('19','caput','A Corregedoria-Geral, órgão de fiscalização da atividade funcional e da conduta dos membros e dos servidores da Defensoria Pública, é exercida pelo Corregedor-Geral indicado dentre os integrantes da classe mais elevada da carreira, em lista tríplice formada pelo Conselho Superior, e nomeado pelo Defensor Público-Geral para mandato de 2 (dois) anos, permitida uma recondução.','154')
S('20','X','baixar normas, no limite de suas atribuições, visando à regularidade e ao aperfeiçoamento das atividades da Defensoria Pública, resguardada a independência funcional de seus membros;','154')
S('20','XI','manter atualizados os assentamentos funcionais e os dados estatísticos de atuação dos membros da Defensoria Pública, para efeito de aferição de merecimento;','154')
S('20','XII','expedir recomendações aos membros da Defensoria Pública sobre matéria afeta à competência da Corregedoria-Geral da Defensoria Pública;','154')
S('20','XIII','desempenhar outras atribuições previstas em lei ou no regulamento interno da Defensoria Pública.','154',obs=', que o insere como "inciso XIII do art. 19"; o art. 19 não tem incisos e o rol de competências da Corregedoria está neste art. 20')
S('27','caput','Fica instituído o estágio forense, junto à Defensoria Pública, a ser realizado pelo corpo de estagiários, constituído de acadêmicos dos três últimos anos, ou semestres equivalentes, das faculdades de direito oficiais ou reconhecidas, as quais atuarão como auxiliares dos membros da Defensoria Pública, desempenhando tarefas que lhes forem cometidas, em consonância com o respectivo regulamento.','154')
S('34','I','receber, inclusive quando necessário, mediante entrega dos autos com vista, intimação pessoal em qualquer processo e grau de jurisdição ou instância administrativa, contando-se-lhes em dobro todos os prazos;','154')
S('34','VII','comunicar-se, pessoal e reservadamente, com seus assistidos, ainda quando estes se acharem presos ou detidos, mesmo incomunicáveis, tendo livre ingresso em estabelecimentos policiais, prisionais e de internação coletiva, independentemente de prévio agendamento;','154')
S('34','IX','examinar, em qualquer repartição, autos de flagrantes, inquéritos ou processos, assegurada a obtenção de cópias e podendo tomar apontamentos;','154')
S('49','caput','O candidato aprovado no concurso para ingresso na carreira da Defensoria Pública do Estado será nomeado pelo Defensor Público-Geral para cargo inicial da carreira, respeitados a ordem de classificação e o número de vagas existentes.','154')
S('56','caput','A promoção consiste no acesso imediato dos membros efetivos da Defensoria Pública do Estado de uma categoria para outra da carreira e será efetivada por ato do Defensor Público-Geral do Estado, obedecidos, alternadamente, os critérios de antiguidade e merecimento.','154')
S('56','§1','É obrigatória a promoção do Defensor Público que figure por três vezes consecutivas ou cinco alternadas em lista de merecimento.','154')
S('56','§2','A promoção por merecimento pressupõe 2 (dois) anos de exercício na respectiva classe e integrar o Defensor Público a primeira quinta parte da lista de antiguidade desta, salvo se não houver com tais requisitos quem aceite o lugar vago.','154')
S('57','pu.IX','exercício de cargo de confiança no serviço público.','154')
S('60','caput','Cabe ao Defensor Público Geral promover o mais antigo membro da Defensoria Pública, na classe, devendo a promoção ser decretada no prazo de 15 (quinze) dias, a contar da abertura da vaga.','154')
S('60','§1','O Defensor Público mais antigo poderá, nos 10 (dez) dias subsequentes, recusar a promoção.','154')
S('60','§2','Em caso de recusa, será promovido o próximo mais antigo na classe, procedendo-se dessa forma até o efetivo preenchimento da vaga.','154')
S('60','§3','Quando não decretada no prazo legal, a promoção produzirá seus efeitos a partir do dia seguinte ao término do prazo.','154')
S('62','caput','A promoção por merecimento dependerá de lista tríplice para cada vaga, elaborada pelo Conselho Superior, em sessão secreta, com ocupantes do primeiro quinto da lista de antiguidade.','154'); R('62','pu','154')
S('63','caput','Serão incluídos na lista tríplice os nomes dos que obtiverem os votos da maioria absoluta dos votantes, procedendo-se a tantas votações quantas sejam necessárias para a composição da lista.','154'); R('63','§1','154'); R('63','§2','154')
S('64','caput','Não poderá integrar a lista de promoções por merecimento o Defensor Público que estiver afastado do exercício de suas funções na Defensoria Pública.','154')
S('65','caput','O Defensor Público do Estado a quem tiver sido aplicada penalidade em processo administrativo disciplinar, estará impedido de concorrer à promoção por merecimento pelo prazo de 2 (dois) anos, a contar do seu cumprimento.','154')
S('67','caput','Remoção é o ato pelo qual o Defensor Público do Estado se desloca de um para outro órgão de execução, na mesma ou em outra Comarca da mesma Entrância, por ato do Defensor Público-Geral, ouvido o Conselho Superior e será:','154')
S('67','I','a pedido, para cargo que se ache vago, requerida nos 15 (quinze) dias seguintes à publicação, no Diário Oficial, do aviso de existência de vaga; e','154')
S('67','II','compulsória, com fundamento em conveniência ou necessidade de serviço, observado o disposto no artigo anterior.','154'); R('67','III','154')
S('68','§3','Para efeito de vencimentos e nos termos do artigo 100, VI e 103 da Constituição Estadual, observar-se-á a isonomia com ocupantes dos cargos e funções do Ministério Público e da magistratura.','154')
S('68','§4','Aos membros da Defensoria Pública é assegurado o direito a todas as formas de retribuição previstas em favor dos membros da magistratura correlata, nos termos do artigo 134, §4.º da Constituição Federal.','154')
S('72','I','adicional por tempo de serviço público, à razão de 5% (cinco por cento) por quinquênio, até o máximo de sete;','154')
S('72','VII','gratificação pelo efetivo exercício em comarca de difícil provimento, assim definida pelo Conselho Superior, à razão de 10% (dez por cento) de seus vencimentos;','154')
S('74','caput','O direito a férias anuais, coletivas e individuais, do membro da Defensoria Pública, será igual ao dos Magistrados, aplicando-se o disposto no artigo 7.º, inciso XVII da Constituição Federal.','154')
# LC 141/2014 (antes da 154 na data, mas atinge dispositivo diferente)
S('72','§2','O valor das diárias dos Defensores Públicos será fixado por Ato do Defensor Público-Geral, ouvido o Conselho Superior.','141')

# ---------- LC 180/2017 ----------
S('9','X','mandar proceder a correições extraordinárias nos serviços da Defensoria;','180')
S('9','XXI','publicar, anualmente, no Diário Oficial Eletrônico da Defensoria Pública, a lista de antiguidade dos membros da Defensoria Pública;','180')
S('9','XXV','diligenciar visando à execução e ao recebimento de verbas sucumbenciais arbitradas em decorrência da atuação da Defensoria Pública do Estado;','180')
S('10','caput','Ao Subdefensor Público-Geral compete:','180')
S('10','pu','A Representação devida ao Subdefensor Público-Geral será aquela disposta no Anexo V desta Lei.','180')
# art. 11: parágrafo único passa a § 1º
DEL('11','pu')
S('11','§1','Integram o Conselho Superior:','180')
S('11','§1.I','como membros natos:','180')
S('11','§1.I.a','o Defensor Público-Geral, que o presidirá;','180')
S('11','§1.I.b','o Subdefensor Público-Geral;','180')
S('11','§1.I.c','o Corregedor-Geral;','180')
S('11','§1.I.d','o Ouvidor-Geral;','180')
S('11','§1.II','como membros eleitos, oito representantes estáveis da carreira de Defensor Público, sendo, no mínimo, 2 (dois) de cada classe, escolhidos pelo voto plurinominal, obrigatório e secreto de seus membros, para mandato de 2 (dois) anos, permitida uma recondução.','180')
S('11','§2','No caso do inciso II do parágrafo anterior, caso não haja candidatos de todas as classes, as demais vagas serão preenchidas pelos mais votados.','180')
S('11','§3','Havendo empate na votação, terá preferência aquele que possuir mais tempo na carreira.','180')
S('19','§3','A Representação devida ao Corregedor-Geral será aquela disposta no Anexo V desta Lei.','180')
S('19','§4','A Representação devida ao Subcorregedor-Geral será aquela disposta no Anexo V desta Lei.','180')
S('21','caput','A Defensoria Pública de 2.ª Instância será exercida por Defensores Públicos do Estado de 1.ª, 2.ª, 3.ª e 4.ª Classes, preferencialmente nessa ordem, para atuação perante os Tribunais.','180')
S('24','I','Defensores Públicos com atuação na capital junto aos órgãos estaduais de 1.ª Instância, inclusive Varas da Infância e da Juventude, de Registros Públicos, de Família, de Execuções Penais, Tribunais do Júri e de Juizados Especiais e outras unidades judiciárias especializadas, bem como Delegacias de Polícia, Presídios e Penitenciárias;','180')
S('24','II','Defensores Públicos com área de atuação nos Municípios do Interior do Estado junto aos órgãos estaduais de 1.ª Instância, bem como Delegacias de Polícia, Presídios e Penitenciárias.','180')
S('25','caput','Aos Defensores Públicos de 1.ª Instância compete:','180')
S('40','caput','Os membros da Defensoria Pública substituir-se-ão entre si, mediante critérios estabelecidos pelo Defensor Público-Geral.','180'); R('40','§2','180')
S('41','§2','Os Defensores Públicos são estáveis após 03 (três) anos de efetivo exercício, sujeitos a estágio probatório, na forma da lei.','180')
S('44','caput','Os cargos em comissão e as funções gratificadas dos órgãos da Defensoria Pública serão providos por ato do Defensor Público-Geral.','180')
S('53','caput','O Defensor Público do Estado de 4.ª classe entrará em exercício, nos trinta dias que se seguirem à posse, para submeter-se a estágio de adaptação à carreira.','180')
S('54','caput','O Defensor Público, a contar da data em que entrar em exercício, submeter-se-á a estágio probatório pelo período de 03 (três) anos, durante o qual a sua capacidade e aptidão serão avaliadas pela Corregedoria-Geral da Defensoria Pública, na forma da regulamentação expedida pelo Conselho Superior.','180')
S('54','§1','Durante o período de estágio previsto no caput, o Corregedor-Geral realizará avaliações semestrais, conforme regulamento, podendo, em razão dos resultados em cada período, representar pela abertura de procedimento especial perante o Conselho Superior, em caso de incapacidade ou inaptidão para o exercício do cargo.','180')
S('54','§2','O Corregedor-Geral, ao final do período do estágio probatório, apresentará ao Conselho Superior relatório de avaliação do estagiário, emitindo parecer sobre a confirmação do membro na carreira.','180')
S('54','§3','Caso o relatório seja contrário à confirmação do Defensor Público na carreira, será instaurado procedimento especial pelo Conselho Superior no qual o interessado terá dez dias para oferecer alegações e provas, competindo ao órgão colegiado a decisão.','180')
S('54','§4','Se a decisão for pela confirmação, compete ao Defensor Público-Geral expedir o respectivo ato declaratório; caso contrário, o Defensor Público será exonerado por ato do Defensor Público-Geral.','180')
S('54','§5','A confirmação do Defensor Público na carreira, considerado o período avaliativo previsto no caput, só ocorrerá com decisão irrecorrível proferida pelo Conselho Superior.','180')
S('55','caput','O estágio probatório não se suspende por motivo de férias ou licença para tratamento de saúde.','180')
REPL('58',[('caput','Ocorrendo empate na classificação por antiguidade, terá preferência, sucessivamente:'),('I','o mais antigo na carreira;'),('II','o de melhor classificação no concurso público;'),('III','o de maior tempo de serviço público estadual;'),('IV','o de maior tempo de serviço público; e'),('V','o mais idoso.'),('pu','O inciso II só será levado em consideração para desempate de membros que tenham sido aprovados e empossados pelo mesmo certame.')],'180')
S('59','caput','No mês de janeiro de cada ano, o Defensor Público-Geral fará publicar, no Diário Oficial Eletrônico da Defensoria Pública, a lista de antiguidade dos membros da Defensoria Pública em 31 de dezembro do ano anterior, com o tempo de serviço em anos, meses e dias.','180')
S('67','caput','Remoção é o ato pelo qual o Defensor Público do Estado se desloca de um para outro órgão de atuação, por ato do Defensor Público-Geral, ouvido o Conselho Superior e será:','180')
S('67','I','a pedido, para cargo que se ache vago, requerida nos 15 (quinze) dias seguintes à publicação, no Diário Oficial Eletrônico da Defensoria Pública, do aviso de existência de vaga; e','180')
REPL('92',[('caput','A atividade funcional dos membros da Defensoria está sujeita à correição realizada pelo Corregedor-Geral e pelos Subcorregedores-Gerais, para verificar a regularidade e eficiência dos serviços.'),('pu','A correição será:'),('pu.I','ordinária, realizada anualmente, conforme calendário estabelecido pela Corregedoria-Geral com publicação oficial.'),('pu.II','extraordinária, realizada a qualquer momento, mediante a ocorrência de fato que justifique a exceção do inciso anterior.')],'180')
S('94','IV','abandono de cargo, assim considerado a ausência ao serviço, sem justa causa, por mais de trinta dias consecutivos;','180')
S('94','V','inassiduidade habitual, entendida como tal a falta ao serviço sem causa justificada, por sessenta dias intercalados durante o período de doze meses;','180')
S('94','VI','não observância das obrigações contidas no Código de Ética dos membros da Defensoria Pública, a ser editado pelo Conselho Superior.','180')
for k in [k for k in L['95']['u'] if k.startswith('§')]: del L['95']['u'][k]
S('95','§1','As penalidades previstas neste artigo serão aplicadas nas hipóteses previstas no Regimento Interno da Defensoria Pública, que também disporá sobre seus trâmites e formalidades, garantindo-se o contraditório e a ampla defesa.','180',inc=False)
S('95','§2','Quando a infração disciplinar for cometida sem efetiva e grave lesão ao erário, ao serviço ou aos princípios que regem a Administração Pública, não se justificando a aplicação de pena superior à de suspensão, poderá ser proposto, ao membro ou servidor da Defensoria Pública, com vistas à reeducação e prevenção, Termo de Ajustamento de Conduta, nas condições e limites regulamentados pelo Conselho Superior.','180')
S('95','§3','A pena de demissão aplicar-se-á nos seguintes casos:','180')
S('95','§3.I','infração às vedações previstas nos incisos II, III e VI ou reincidência do exercício das atividades previstas nos incisos I e IV, todos do artigo 90 desta Lei;','180')
S('95','§3.II','na condenação superior a 04 (quatro) anos, pela prática de crime contra a Administração Pública;','180')
S('95','§3.III','prática de ato de improbidade administrativa;','180')
S('95','§3.IV','prática das infrações disciplinares previstas no incisos IV e V do artigo 94.','180')
S('95','§4','Prescrevem em 02 (dois) anos, a contar da data em que forem cometidas, as faltas puníveis com as sanções referidas neste artigo, salvo aquelas previstas em lei penal como crime, as quais prescreverão juntamente com aquele.','180')
S('95','§5','O curso da prescrição interrompe-se pela abertura do competente procedimento administrativo disciplinar, suspendendo-se enquanto não resolvida, em outro processo de qualquer natureza, questão de que dependa o reconhecimento da infração.','180')
S('95','§6','Caberá ao Defensor Público-Geral aplicar as penalidades previstas em lei, exceto no caso de cassação de aposentadoria, em que será competente para aplicá-la o Governador do Estado, e de suspensão superior a 30 (trinta) dias, remoção compulsória e cassação de disponibilidade, em que será competente para aplicá-las o Conselho Superior.','180')
for k in ['§1','§2','§3','§4','§5','§6']: L['95']['u'][k][1]='(Redação dada pela LC nº 180/2017)'
for k in ['§3.I','§3.II','§3.III','§3.IV']: L['95']['u'][k][1]='(Redação dada pela LC nº 180/2017)'
REPL('96',[('caput','A apuração das infrações disciplinares praticadas pelos membros da Defensoria Pública será feita mediante:'),('I','sindicância:'),('I.a','investigativa;'),('I.b','sancionatória;'),('II','processo administrativo disciplinar.'),
 ('§1','A sindicância investigativa, de caráter inquisitório e materializada em processo próprio, será instaurada pela Corregedoria-Geral, de ofício, por representação de interessado, por determinação do Defensor Público-Geral ou por deliberação do Conselho Superior, na forma de seu Regimento Interno, quando não houver indícios suficientes sobre a existência de falta ou de sua autoria.'),
 ('§2','Será instaurada sindicância sancionatória quando em vista dos indícios da existência da falta funcional e de sua autoria, seja adequada a aplicação de penalidades diversas do previsto no artigo 95, §3.º.'),
 ('§3','O processo administrativo disciplinar será conduzido pela Corregedoria-Geral, que, em caso de impedimento ou suspeição de seus membros, poderá designar Defensores auxiliares para atuar.'),
 ('§4','Antes de deflagrar ou propor procedimentos disciplinares, poderá o Corregedor-Geral autuar expediente de averiguação preliminar, de caráter meramente informativo, nos casos de pequena gravidade, visando a dar oportunidade ao interessado para se manifestar acerca de fato ou irregularidade no serviço, na forma do Regimento Interno do órgão correcional.')],'180')
REPL('97',[('caput','A abertura de processo administrativo disciplinar ou de sindicância sancionatória será determinada por deliberação do Conselho Superior, por iniciativa própria ou mediante solicitação do Corregedor-Geral ou do Defensor Público-Geral.'),('pu','A decisão a que se refere o caput será encaminhada à Corregedoria-Geral para instauração do feito.')],'180')
REPL('98',[('caput','Caberá ao Defensor Público-Geral, ao receber o processo, uma das seguintes medidas:'),('I','julgar improcedente a imputação feita ao membro, determinando o arquivamento do processo;'),('II','devolver o processo à Corregedoria para a realização de diligências que entender indispensáveis à decisão;'),('III','aplicar ao membro a penalidade que entender cabível, quando de sua competência;'),('IV','encaminhar ao Conselho Superior para deliberação, quando a penalidade a ser aplicada for a de suspensão superior a 30 (trinta) dias, remoção compulsória ou cassação de disponibilidade;'),('V','sendo a sanção cabível a de cassação de aposentadoria, encaminhar o processo ao Governador do Estado.')],'180')
REVART('99','180')
REPL('100',[('caput','Da decisão proferida pelo Defensor Público-Geral caberá recurso, pelo indiciado ou pelo Corregedor-Geral, com efeito suspensivo, ao Conselho Superior da Defensoria Pública, no prazo de 10 (dez) dias, contados da intimação da decisão, a ser processado na forma do Regimento Interno do Conselho Superior da Defensoria Pública do Estado.'),('pu','Das decisões proferidas pelo Governador do Estado caberá pedido de reconsideração, sem efeito suspensivo, no prazo de dez dias.')],'180')
for k,t in {'I':'26 cargos de Defensor Público de 1.ª Classe;','II':'55 cargos de Defensor Público de 2.ª Classe;','III':'69 cargos de Defensor Público de 3.ª Classe;','IV':'82 cargos de Defensor Público de 4.ª classe.'}.items(): S('dft-4',k,t,'180')
NEW('dft-20-A','dft-20',[('caput','Fica instituído o Diário Oficial Eletrônico da Defensoria Pública, como meio oficial para publicação de todos os atos da instituição, a ser disponibilizado em seu sítio eletrônico.')],'180')

# ---------- LC 196/2019 ----------
S('22','I','sustentar, quando necessário, perante os Tribunais de Instância Superior, oralmente ou por memorial, os recursos interpostos.','196')
S('40','§3','Quando a substituição se der com acumulação de atribuições, fará jus o Defensor Público substituto a Adicional de Acumulação, de natureza indenizatória, a ser regulamentado pelo Conselho Superior, limitado a 02 (duas) substituições e nunca superior a 30% (trinta por cento) de seus vencimentos.','196')
S('74','§3','As férias serão usufruídas de acordo com a escala organizada pela Diretoria Administrativa mediante prévia consulta aos interessados, somente admitindo-se alteração por deferimento do Defensor Público-Geral a requerimento formulado com antecedência mínima de trinta (30) dias, com vistas, ainda, à transferência da concessão do adicional de férias.','196')
S('74','§4','O Conselho Superior da Defensoria Pública do Estado do Amazonas regulamentará o adicional de férias, respeitando-se o limite mínimo estabelecido na Constituição Federal.','196')
S('89','VII','interpor os recursos cabíveis para qualquer instância ou tribunal e promover revisão criminal sempre que encontrar fundamentos na lei, na jurisprudência ou prova dos autos;','196')
R('90','VIII','196')

# ---------- LC 241/2022 ----------
NEW('2-A','2',[('caput','São objetivos da Defensoria Pública:'),('I','a primazia da dignidade da pessoa humana e a redução das desigualdades sociais;'),('II','a afirmação do Estado Democrático de Direito;'),('III','a prevalência e efetividade dos direitos humanos; e'),('IV','a garantia dos princípios constitucionais da ampla defesa e do contraditório, de modo a resguardar a paridade de armas no acesso à justiça.')],'241')
S('3','XI','exercer a defesa dos interesses individuais e coletivos do nascituro, da criança e do adolescente, do idoso, da pessoa com deficiência, da mulher vítima de violência doméstica, familiar ou obstétrica e de outros grupos sociais vulneráveis que mereçam proteção especial do Estado;','241')
for k,t in {'XXI':'exercer a defesa dos interesses de policiais civis e militares, bombeiros militares, policiais penais e agentes socioeducativos em situação de hipossuficiência econômica ou vulnerabilidade, nos termos do inciso XI;','XXII':'formular e acompanhar propostas de elaboração, revisão e atualização legislativa que tenha pertinência com suas funções institucionais;','XXIII':'contribuir no planejamento, elaboração e proposição de políticas públicas, especialmente as que visem a erradicar a pobreza e a marginalização e a reduzir as desigualdades sociais e regionais;','XXIV':'expedir recomendações, receber, analisar, avaliar e encaminhar consultas, denúncias ou sugestões apresentadas por entidades representativas da sociedade civil, no âmbito de suas funções.'}.items(): S('3',k,t,'241')
S('3','§1','A defesa da criança e do adolescente visará, especialmente, ao pleno cumprimento do artigo 227 e seus parágrafos, da Constituição da República.','241')
S('3','§3','A Defensoria Pública, no exercício de tais funções, goza do prazo em dobro, em qualquer processo e grau de jurisdição ou instância administrativa.','241')
S('4','§3','Considera-se juridicamente necessitado o nascituro, a criança, o adolescente, o idoso, a pessoa com deficiência, a mulher vítima de violência doméstica, familiar ou de gênero e outros grupos sociais vulneráveis que mereçam proteção especial do Estado.','241')
NEW('4-A','4',[('caput','São direitos dos assistidos da Defensoria Pública, além daqueles previstos na legislação federal ou em atos normativos internos:'),('I','a informação sobre:'),('I.a','localização e horário de funcionamento dos órgãos da Defensoria Pública;'),('I.b','a tramitação dos processos e os procedimentos para a realização de exames, perícias e outras providências necessárias à defesa de seus interesses;'),('II','a qualidade e a eficiência do atendimento;'),('III','o direito de ter sua pretensão revista no caso de recusa de atuação pelo Defensor Público;'),('IV','o patrocínio de seus direitos e interesses pelo defensor natural;'),('V','a atuação de Defensores Públicos distintos, quando verificada a existência de interesses antagônicos ou colidentes entre destinatários de suas funções;'),('VI','o acesso à Ouvidoria-Geral, encarregada de receber denúncias, reclamações ou sugestões.')],'241')
S('6','§2','O Fundo Especial de que trata este artigo será administrado pelo Defensor Público-Geral, cabendo ao Conselho Superior da Defensoria Pública, em conjunto com a Corregedoria-Geral, fiscalizar as despesas autorizadas.','241',obs=', que o identifica como "§ 2º do art. 5º"; neste texto o Fundo Especial está no art. 6º')
REPL('7',[('caput','A Defensoria Pública tem a seguinte estrutura organizacional básica, que será complementada pelo regimento interno aprovado pelo Conselho Superior:'),('I','ÓRGÃOS DE ADMINISTRAÇÃO SUPERIOR:'),('I.a','a Defensoria Pública-Geral;'),('I.b','a Subdefensoria Pública-Geral;'),('I.c','o Conselho Superior;'),('I.d','a Corregedoria-Geral;'),('II','ÓRGÃOS DE ATUAÇÃO:'),('II.a','as Defensorias Públicas de 2ª Instância;'),('II.b','as Defensorias Públicas de 1ª Instância;'),('II.c','os Núcleos Especializados;'),('III','ÓRGÃOS DE EXECUÇÃO:'),('III.a','os Defensores Públicos de 1ª Classe;'),('III.b','os Defensores Públicos de 2ª Classe;'),('III.c','os Defensores Públicos de 3ª Classe;'),('III.d','os Defensores Públicos de 4ª Classe;'),('IV','ÓRGÃOS AUXILIARES:'),('IV.a','a Ouvidoria-Geral da Defensoria Pública;'),('IV.b','o quadro de Servidores Auxiliares da Defensoria Pública;'),('IV.c','o corpo de estagiários e residentes jurídicos;')],'241')
# art. 8: ordem final dada pela LC 241 (art. 7º)
for k in [k for k in L['8']['u'] if k.startswith('§')]: del L['8']['u'][k]
L['8']['u']['§1']=['O Defensor Público-Geral do Estado poderá delegar suas funções administrativas e de órgão de execução aos membros da Defensoria Pública.','(Incluído pela LC nº 180/2017; posição dada pela LC nº 241/2022)']
L['8']['u']['§2']=['O Defensor Público-Geral será substituído em suas faltas, licenças, férias e impedimentos pelo Subdefensor Público-Geral, por ele nomeado dentre integrantes estáveis da Carreira.','(Redação dada pela LC nº 180/2017; renumerado pela LC nº 241/2022)']
L['8']['u']['§3']=['A Representação devida ao Defensor Público-Geral será aquela disposta no Anexo V desta Lei.','(Redação dada pela LC nº 180/2017; renumerado pela LC nº 241/2022)']
S('9','XXVI','representar a Defensoria Pública do Estado nas sessões plenárias do Tribunal de Justiça e do Conselho da Magistratura, intervindo nos julgamentos, inclusive na condição de amicus curiae ou custos vulnerabilis, para sustentação oral ou esclarecimentos de matéria de fato e de direito.','241')
for k,t in {'XXVII':'representar a Defensoria Pública como amicus curiae ou custos vulnerabilis nos Tribunais Superiores e nos organismos dos Sistemas Internacionais de proteção dos direitos humanos;','XXVIII':'determinar a aplicação de sanções ao responsável pelas infrações administrativas previstas na Lei de Licitações e Contratos Administrativos, ordenando, quando for o caso, a lavratura da Certidão de Dívida de Multa para fins de protesto em cartório, com eficácia de título executivo extrajudicial;','XXIX':'apresentar, no mês de maio de cada ano, ao Poder Legislativo Estadual, em sessão especialmente convocada, relatório de sua gestão e das atividades da Defensoria Pública, propondo as providências necessárias ao aperfeiçoamento da Instituição e da Administração da Justiça;','XXX':'delegar as atribuições definidas neste artigo, de sua competência privativa.'}.items(): S('9',k,t,'241')
S('19','§1','O Corregedor-Geral será auxiliado por dois Subcorregedores-Gerais, por ele nomeados, substituído em suas faltas e impedimentos por um dos Subcorregedores-Gerais.','241')
S('20','pu','O Corregedor-Geral substituirá o Defensor Público-Geral em suas faltas, licenças, férias e impedimentos nos casos de impossibilidade de substituição pelo Subdefensor Público-Geral.','241')
REVART('23','241')
for k,t in {'V':'ajuizar e acompanhar as causas de competência da Justiça Federal, em que forem partes a instituição de previdência social e o segurado, que possam ser processadas e julgadas na Justiça Estadual, quando a comarca do domicílio do segurado não for sede de vara federal e não houver defensoria pública da união instalada, nos termos do § 3º do art. 109 da Constituição Federal;','VIII':'exercer a função de defensor do pluralismo das relações familiares, bem como a de custos vulnerabilis na promoção e defesa da família natural, extensa ou ampliada e de qualquer de seus integrantes em situação de vulnerabilidade;','XI':'defender a criança e o adolescente, em especial nas hipóteses previstas no art. 227, § 3º da Constituição da República;','XII':'diligenciar as medidas necessárias ao assentamento de registro civil de nascimento da criança e do adolescente, especialmente em estado de abandono ou vulnerabilidade;','XXIV':'inspecionar cadeias, presídios, manicômios judiciários, estabelecimentos públicos ou privados de internação de incapazes, crianças e adolescentes, representando à autoridade competente quanto a irregularidades verificadas;','XXV':'inspecionar estabelecimentos de preservação e reforma, onde crianças e adolescentes se encontrem recolhidos, representando à autoridade competente quanto a irregularidades verificadas;','XXVI':'representar ao juízo, para instauração de processos administrativos, visando à aplicação de penalidades por infrações cometidas contra a assistência, proteção e vigilância de crianças e adolescentes;'}.items(): S('25',k,t,'241')
S('26','pu','A Defensoria Pública poderá criar Polos regionalizados no interior do Estado, abrangendo dois ou mais municípios, com implantação segundo as necessidades do serviço e estabelecimento de estrutura e atribuições em Regimento Interno aprovado por ato do Defensor Público-Geral, visando atender ao disposto no art. 98 do Ato das Disposições Constitucionais Transitórias da Constituição Federal.','241')
REPL('27',[('caput','São órgãos de execução da Defensoria Pública os Defensores Públicos de 1ª, 2ª, 3ª e 4ª Classe, competindo-lhes a execução das atribuições institucionais, a defesa judicial e extrajudicial, individual e coletiva dos necessitados, observado o disposto no artigo 3º desta lei complementar.')],'241')
REPL('28',[('caput','A Ouvidoria-Geral é órgão auxiliar da Defensoria Pública, de promoção da qualidade dos serviços prestados pela Instituição, competindo-lhe:'),('I','propor aos órgãos de administração superior da Defensoria Pública medidas e ações que visem à consecução dos princípios institucionais e ao aperfeiçoamento dos serviços prestados;'),('II','elaborar e divulgar relatório semestral de suas atividades, que conterá também as medidas propostas aos órgãos competentes e a descrição dos resultados obtidos;'),('III','participar, com direito de assento e voz, do Conselho Superior da Defensoria Pública;'),('IV','promover atividades de intercâmbio com a sociedade civil e com as Ouvidorias Públicas da Defensoria Pública dos demais Estados, do Distrito Federal e da União;'),('V','estabelecer meios de comunicação direta entre a Defensoria Pública e a sociedade, para receber sugestões e reclamações, adotando as providências pertinentes e informando o resultado aos interessados;'),('VI','manter contato permanente com os vários órgãos da Defensoria Pública do Estado, estimulando-os a atuar em permanente sintonia com os direitos dos usuários;'),('VII','coordenar a realização de pesquisas periódicas e produzir estatísticas referentes ao índice de satisfação dos usuários, divulgando os resultados.')],'241')
REPL('29',[('caput','O quadro de Servidores Auxiliares da Defensoria Pública é órgão auxiliar, cabendo a lei ordinária definir, em estatuto jurídico próprio, o respectivo Plano de Cargos, Carreiras e Remunerações, com quantitativo, denominações, atribuições e vencimentos.')],'241')
NEW('29-A','29',[('caput','O corpo de estagiários e residentes jurídicos, constituído de estudantes devidamente matriculados em instituições de ensino médio e superior, em nível de graduação ou pós-graduação, é serviço auxiliar da Defensoria Pública, sendo sua relação e tarefas reguladas pela legislação específica e por resolução do Conselho Superior.'),('§1','O estágio em nível superior, no âmbito da Defensoria Pública, subdividir-se-á em estágio forense e multidisciplinar.'),('§2','O estágio forense, junto à Defensoria Pública, será constituído de acadêmicos dos três últimos anos ou semestres equivalente, das faculdades de direito oficiais ou reconhecidas, que atuarão como auxiliares dos membros da Defensoria Pública, desempenhando tarefas que lhes forem cometidas, em consonância com o respectivo regulamento.'),('§3','O regulamento a que se refere este artigo disciplinará o funcionamento do estágio e da residência no âmbito da Defensoria Pública, bem como estabelecerá critérios de seleção, avaliação, permanência e dispensa.'),('§4','O Defensor Público junto ao qual atuar o estagiário ou residente jurídico deverá orientá-lo e distribuir- lhe tarefas, apresentando à Coordenadoria de Estágio a avaliação do desempenho do mesmo.'),('§5','O estágio e a residência, desenvolvido pelo acadêmico, qualquer que seja o tempo de duração, não gera nenhum vínculo jurídico funcional, empregatício ou obrigacional, por parte do poder público, nos termos da lei.'),('§6','O estagiário e o residente jurídico receberão bolsa de estudo, arbitrada pelo Defensor Público-Geral, exceto nos casos de estágio voluntário.')],'241')
S('30','pu','São assegurados aos membros da Defensoria Pública direitos, garantias e prerrogativas concedidas aos advogados em geral, além daquelas previstas especialmente aos membros da Instituição e das carreiras congêneres nas disposições constitucionais e legais.','241')
S('31','caput','O Defensor Público representa a parte, exercendo a orientação jurídica, a promoção dos direitos humanos e a defesa de seus interesses, em feito administrativo ou judicial, independentemente de qualquer condição e de instrumento de mandato, estando habilitado à prática de qualquer ato decorrente do exercício de suas funções institucionais, ressalvados os casos para os quais a lei exija poderes especiais.','241')
S('32','caput','O membro da Defensoria Pública, após três anos de efetivo exercício, somente poderá ser demitido por sentença judicial, transitada em julgado, ou em razão de processo administrativo, no qual se lhe faculte ampla defesa.','241')
S('33','caput','Aos membros da Defensoria Pública é assegurada a garantia de inamovibilidade. Sua remoção, de um órgão para outro, de mesma classe, poderá ocorrer a pedido, por ato do Defensor Público-Geral, ou compulsoriamente, no interesse da administração, ouvido o Conselho Superior e assegurada ampla defesa.','241')
S('34','XXIII','exercer a atribuição institucional independente de ter que comprovar a inscrição na Ordem dos Advogados do Brasil;','241',obs=', cujo art. 22 menciona "inciso XIII", mas transcreve o texto deste inciso XXIII')
S('48','II','ter, à data da posse, pelo menos três anos de prática forense;','241')
S('48','V','ter boa conduta social e não possuir condenações criminais ou antecedentes criminais incompatíveis com o exercício das funções;','241')
S('48','VI','não ter sofrido penalidade, nem praticado atos desabonadores de sua conduta no exercício de cargo público, da advocacia ou de atividade pública ou privada, por fato incompatível com a dignidade e o decoro do cargo.','241')
S('73','VII','Licença compensatória por acervo processual;','241')
pu=L['73']['u'].pop('pu'); L['73']['u']['§1']=[pu[0],'(Renumerado de parágrafo único pela LC nº 241/2022)']
S('73','§2','A forma de compensação prevista no inciso VII do art. 73 será regulamentada pelo Conselho Superior da Defensoria Pública do Estado do Amazonas, por iniciativa exclusiva do Defensor Público-Geral.','241')

# ---------- LC 267/2024 ----------
S('7','I.e','a Escola Superior da Defensoria Pública;','267')
S('8','§2','O Defensor Público-Geral será substituído em suas faltas, licenças, férias e impedimentos, obedecida a ordem, pelos 1º e 2º Subdefensores Públicos Gerais do Estado, nomeados pelo Governador do Estado, por indicação do Defensor Público Geral, dentre os integrantes estáveis da carreira, sendo investidos automaticamente no cargo após 15 dias da data da indicação.','267')
S('9','XXXI','criar, regulamentar e conceder a Medalha do Mérito da Defensoria Pública do Estado do Amazonas;','267')
NEW('9-A','9',[('caput','A Defensoria Pública-Geral possui, como integrante de sua estrutura administrativa, órgãos diretivos, incluindo a Escola Superior da Defensoria Pública do Estado do Amazonas.'),('§1','São órgãos diretivos de assistência direta e imediata à Defensoria Pública- Geral do Estado as seguintes unidades administrativas:')]+[('§1.'+l,t) for l,t in zip('abcdefghijklm',['Gabinete do Defensor Público-Geral;','Secretaria do Diário Oficial Eletrônico;','Assessoria de Imprensa do Defensor Público-Geral;','Assessoria de Cerimonial e Eventos;','Assessoria Executiva;','Assessoria Militar;','Diretoria-Geral;','Diretoria de Apoio Jurídico e Assuntos Institucionais;','Diretoria Financeira;','Diretoria de Planejamento e Gestão;','Diretoria de Gestão de Pessoas;','Diretoria Administrativa;','Diretoria de Controle Interno.'])]+[('§2','O Regimento Interno da Defensoria Pública fixará a estrutura e as atribuições das unidades internas, podendo criar outros órgãos diretivos de assistência direta e imediata à Defensoria Pública-Geral do Estado.')],'267')
S('10','caput','Ao Primeiro Subdefensor Público-Geral do Estado compete:','267')
S('10','pu','A Representação devida ao Primeiro Subdefensor Público-Geral será aquela disposta no Anexo V desta Lei.','267')
NEW('10-A','10',[('caput','Ao Segundo Subdefensor Público-Geral do Estado compete:'),('I','substituir o Primeiro Subdefensor Público-Geral, em suas faltas, impedimentos, licenças e férias;'),('II','coordenar e controlar os serviços da Defensoria Pública situadas na Capital, dando ciência ao Defensor Público-Geral;'),('III','auxiliar o Defensor Público-Geral nos contatos com autoridades e com o público em geral, no que concerne a assuntos da Defensoria Pública-Geral do Estado;'),('IV','coordenar os concursos para ingresso na classe inicial da carreira da Defensoria Pública e do quadro de servidores auxiliares;'),('V','integrar, como membro nato, o Conselho Superior;'),('VI','exercer demais atividades que lhe sejam delegadas pelo Defensor Público-Geral.'),('pu','A Representação devida ao Segundo Subdefensor Público-Geral será aquela disposta no Anexo V desta Lei.')],'267')
S('11','§1.I.b','o Primeiro e o Segundo Subdefensores Públicos-Gerais;','267')
L['11']['u']['§3b']=['O Conselho Superior será presidido, obedecida a ordem, pelos Primeiro e Segundo Subdefensores Públicos-Gerais, nas faltas, impedimentos, licenças e férias do Defensor Público-Geral e, nas faltas, impedimentos, licenças e férias daqueles, pelo Corregedor-Geral seguido do Conselheiro mais bem votado, adotando-se como critério de desempate o mais antigo na carreira.','(Incluído pela LC nº 267/2024, que o numerou como "§ 3º", número que já existia com a redação da LC nº 180/2017)']
S('20','pu','O Corregedor-Geral substituirá o Defensor Público-Geral em suas faltas, licenças, férias e impedimentos nos casos de impossibilidade de substituição pelos Primeiro e Segundo Subdefensores Públicos-Gerais.','267')
E=json.load(open('/tmp/lc01/lc267_escola.json'))
prev='20'
for art,units in E:
  NEW(art,prev,units,'267',heads=(['Seção V','Da Escola Superior da Defensoria Pública do Estado'] if art=='20-A' else None),status='vetado/revogado' if units[0][1]=='VETADO.' else 'vigente'); prev=art
S('72','§4','O adicional de que trata o inciso XI deste artigo será concedido aos membros da Defensoria Pública, com curso de especialização, mestrado e doutorado, a título de estímulo ao aperfeiçoamento profissional, fixado em 25% dos seus vencimentos, para a titulação inicial, e com diferença nunca superior a dez por cento para os demais títulos acadêmicos, a ser regulamentado por Resolução do Conselho Superior de Iniciativa do Defensor Público-Geral, observada a disponibilidade financeira e desde que o curso abranja conhecimentos do interesse da Instituição e seja compatível com a atividade exercida, integrando os vencimentos para efeitos de proventos de aposentadoria.','267')
NEW('dft-20-B','dft-20-A',[('caput','À Defensoria Pública do Estado do Amazonas é assegurada autonomia funcional e administrativa, bem como a iniciativa de sua proposta orçamentária, dentro dos limites estabelecidos na Lei de Diretrizes Orçamentárias, cabendo ao Defensor Público-Geral propor ao Poder Legislativo respectivo a criação e a extinção de cargos, a remuneração dos seus serviços auxiliares e a fixação do subsídio de seus membros, observado o limite do subsídio de Ministro do Supremo Tribunal Federal, em cumprimento ao disposto no art. 37, inciso XI, da Constituição da República.'),('§1','O cumprimento do disposto no caput fica condicionado à dotação orçamentária da Defensoria Pública e à observância do art. 169 da Constituição da República e da Lei Complementar Federal nº 101, de 4 de maio de 2000.'),('§2','O subsídio dos Defensores Públicos de 1ª Classe não poderá ultrapassar 90,25% (noventa vírgula vinte e cinco por cento) do subsídio dos Ministros do Supremo Tribunal Federal, nem exceder o dos Desembargadores do Tribunal de Justiça.'),('§3','Os subsídios dos membros da Defensoria Pública serão fixados com diferença nunca superior a dez por cento entre os de uma classe e outra.'),('§4','Até a publicação da norma de que trata o caput deste artigo, fica mantida a remuneração vigente do Defensor Público, constituída na forma do art. 68 da Lei Complementar Estadual nº 01, de 30 de março de 1990, observado, em qualquer caso, o art. 37, inciso XV, da Constituição da República.'),('§5','O Defensor Público-Geral encaminhará ao Tribunal de Contas do Estado, para fins de registro e controle externo da Assembleia Legislativa, nos termos do art. 40, inciso III, da Constituição do Estado do Amazonas, os atos de admissão de pessoal, a qualquer título, excetuadas as nomeações para cargo de provimento em comissão, bem como as concessões de aposentadorias, reformas e pensões, ressalvadas as melhorias posteriores que não alterem o fundamento legal do ato concessório.')],'267')

# ---------- LC 288/2026 ----------
S('40','§3','O Defensor Público que exercer cumulativamente atribuições, órgãos, ofícios ou funções distintas de sua titularidade, fará jus ao Adicional de Acumulação de natureza indenizatória, desde que caracterizado o efetivo incremento de sua atuação primária, cabendo ao Conselho Superior a sua regulamentação, observados o limite de até 02 (duas) acumulações e o teto de 35% (trinta e cinco por cento) de seus vencimentos.','288')
S('42','caput','A carreira de Defensor Público é constituída por quatro classes, formadas pelo agrupamento de cargos denominados de Defensor Público do Estado de 4ª Classe, inicial da carreira, com atuação nas comarcas do interior do Estado, de Defensor Público do Estado de 2ª e 3ª Classes, intermediárias, com atuação nas comarcas do interior do Estado e Capital e Defensor Público do Estado de 1ª Classe, final da carreira, com atuação nas comarcas do interior do Estado e Capital, neste último caso perante juízos e Tribunais.','288')
S('72','§7','O adicional previsto no inciso I deste artigo de natureza indenizatória considerará o efetivo exercício de atividade jurídica e o previsto no inciso VII, de igual natureza, considerará o efetivo exercício em comarca de difícil provimento.','288')
for k,t in {'I':'36 cargos de Defensor Público de 1ª Classe;','II':'65 cargos de Defensor Público de 2ª Classe;','III':'53 cargos de Defensor Público de 3ª Classe; e','IV':'82 cargos de Defensor Público de 4ª Classe.'}.items(): S('dft-4',k,t,'288')

# ---------- títulos (LC 241/2022 e LC 267/2024) ----------
H241=' (denominação dada pela LC nº 241/2022)'
L['8']['heads']=['Capítulo II','DOS ÓRGÃOS DE ADMINISTRAÇÃO SUPERIOR DA DEFENSORIA PÚBLICA'+H241,'Seção I','Da Defensoria Pública-Geral'+H241]
L['10']['heads']=['Seção II','Da Subdefensoria Pública-Geral'+H241]
L['11']['heads']=['Seção III','Do Conselho Superior da Defensoria Pública'+H241]
L['19']['heads']=['Seção IV','Da Corregedoria-Geral da Defensoria Pública'+H241]
L['21']['heads']=['Capítulo III','DOS ÓRGÃOS DE ATUAÇÃO'+H241,'Seção I','Da Defensoria Pública de 2ª Instância'+H241]
L['23']['heads']=[]
L['24']['heads']=['Seção II','Da Defensoria Pública de 1ª Instância'+H241]
L['26']['heads']=['Seção III','Dos Núcleos Especializados e Unidades Descentralizadas'+H241]
L['27']['heads']=['Capítulo IV','DOS ÓRGÃOS DE EXECUÇÃO'+H241]
L['28']['heads']=['Capítulo V','DOS ÓRGÃOS AUXILIARES'+H241,'Seção I','Da Ouvidoria-Geral da Defensoria Pública'+H241]
L['29']['heads']=['Seção II','Do quadro de Servidores Auxiliares da Defensoria Pública'+H241]
L['29-A']['heads']=['Seção III','Do corpo de estagiários e residentes jurídicos'+H241]
L['20-A']['heads']=['Seção V','Da Escola Superior da Defensoria Pública do Estado (incluída pela LC nº 267/2024)']
for k,v in L['11']['u'].items():
  if k.startswith('§1') and v[1]=='(Incluído pela LC nº 180/2017)': v[1]='(Redação dada pela LC nº 180/2017)'
# ---------- render ----------
def ordn(n):
  m=re.match(r'(\d+)(-[A-Z])?$',n); x=int(m.group(1)); suf=m.group(2) or ''
  return (f'{x}º' if x<10 else f'{x}')+suf
def label(k):
  p=k.split('.')[-1]
  if p=='caput': return None
  if p=='pu': return 'Parágrafo único.'
  m=re.fullmatch(r'§(\d+)b?',p)
  if m: x=int(m.group(1)); return f'§ {x}º' if x<10 else f'§ {x}.'
  if re.fullmatch(r'[a-z]',p): return p+')'
  return p+' -'
out=[]
for aid in order:
  a=L[aid]; dft=aid.startswith('dft-'); n=aid[4:] if dft else aid
  lines=[]
  for k in sorted(a['u'],key=key):
    t,nota=a['u'][k]
    if k=='caput':
      head=f"Art. {ordn(n)}"+('.' if not ordn(n).endswith('º') and '-' not in ordn(n) else '')
      body=t if t is not None else ''
      lines.append((head+' '+body+(' '+nota if nota else '')).strip())
    else:
      lb=label(k)
      lines.append(f"{lb} {t if t is not None else ''}{(' ' if t is not None else '')+nota if nota else ''}".replace('  ',' ').strip())
  if out and a['heads']: out[-1]['texto']+= a['heads']
  st=a['status']
  if lines and lines[0].endswith(')') and '(Revogado' in lines[0] and len(lines)==1: st='vetado/revogado'
  out.append({'id':(('adt-art-' if dft else 'art-')+n).lower(),'rotulo':('ADT · Art. ' if dft else 'Art. ')+ordn(n),'texto':lines,'status':st})
for o in out: o['texto']=[re.sub(r'\s{2,}',' ',l) for l in o['texto']]
out.append({'id':'anexos','rotulo':'Anexos','texto':['ANEXOS (resumo das tabelas; números conferidos nas leis que as alteraram)',
 'Anexo I – Quadro de membros: 36 cargos de 1ª Classe, 65 de 2ª, 53 de 3ª e 82 de 4ª Classe. (Redação dada pela LC nº 288/2026)',
 'Anexo IV – Remuneração dos Defensores Públicos (tabela 2026, efeitos financeiros desde 1º/01/2025): 1ª Classe – vencimento R$ 1.169,32 + Gratificação de Defensório R$ 25.480,11 = R$ 26.649,43; 2ª Classe – R$ 1.133,86 + R$ 24.243,59 = R$ 25.377,45; 3ª Classe – R$ 1.098,44 + R$ 23.007,59 = R$ 24.106,03; 4ª Classe – R$ 1.063,00 + R$ 21.771,33 = R$ 22.834,33. (Redação dada pela LC nº 288/2026)',
 'Anexo V – Representação (efeitos financeiros desde 1º/01/2025): Defensor Público-Geral – 75% da Gratificação de Defensório de 1ª Classe; Primeiro e Segundo Subdefensores Públicos-Gerais – 70%; Corregedor-Geral – 65%; Subcorregedores-Gerais – 60%. (Redação dada pela LC nº 267/2024)',
 'Anexos II e III – quadros de cargos em comissão e de pessoal de apoio (alterados pela LC nº 140/2014). Consulte a fonte oficial para as tabelas completas.'],'status':'vigente'})
json.dump(out,open('/tmp/lc01/lc01_prova.json','w'),ensure_ascii=False,indent=1)
print(len(out))

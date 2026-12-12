"""Consolida a Lei AM 4.077/2014 (Quadro de Servidores Auxiliares da DPE-AM).
1) python3 est_parse.py dados/fontes/estaduais/l4077/original.txt /tmp/est/l4077_arts.json "CAPÍTULO I" "ANEXO I"
2) python3 ferramentas/consolidar/l4077_consol.py  -> /tmp/est/l4077_prova.json
Texto das alterações copiado literalmente de dados/fontes/estaduais/l4077/alt_*.txt."""
import json,sys,os
sys.path.insert(0,os.path.dirname(__file__))
from consol_comum import C
A=json.load(open('/tmp/est/l4077_arts.json'))
for a in A:
  a['u']=[[k,t.replace('servi ço','serviço')] for k,t in a['u']]
LEIS={'180':'LC nº 180/2017','4597':'Lei nº 4.597/2018','4831':'Lei nº 4.831/2019','5499':'Lei nº 5.499/2021','5715':'Lei nº 5.715/2021',
      '7053':'Lei nº 7.053/2024','7233':'Lei nº 7.233/2024','8345':'Lei nº 8.345/2026'}
c=C(A,LEIS); S=c.S

# ---------- LC 180/2017, art. 8º ----------
S('31','I','adicional de desempenho;','180')
S('31','II','prêmio por produtividade (abono);','180')
S('31','§2','O adicional de desempenho (ADE) previsto no inciso I deste artigo, é o adicional remuneratório variável pago mensalmente ao membro ou servidor efetivo consoante sua performance na avaliação periódica de desempenho, conjugada com o cumprimento das metas setoriais aprovadas pelo Conselho Superior, que expedirá a respectiva regulamentação, respeitado o limite de 10% (dez por cento) da remuneração básica;','180')
S('31','§3','O prêmio por produtividade consiste no pagamento de um abono, em parcela única, ao final de cada ano civil, aos membros e servidores públicos em razão do cumprimento das metas institucionais, aferidos com base no conjunto das metas setoriais e nos indicadores de desempenho, conforme regulamentação expedida pelo Conselho Superior observando-se o seguinte:','180')
S('31','§3.I','o valor será arbitrado de maneira uniforme pelo Defensor Público-Geral, limitado ao valor da remuneração básica mensal do cargo;','180')
S('31','§3.II','o valor será arbitrado levando-se em consideração a soma dos recursos provenientes das economias com despesas correntes e da ampliação da arrecadação de receitas, ao fim do exercício;','180')
S('31','§3.III','o servidor fará jus ao prêmio proporcionalmente à quantidade de dias trabalhados, desde que tenha obtido conceito igual ou superior a 60% (sessenta por cento) dos pontos possíveis em todos os procedimentos da Avaliação Periódica de Desempenho;','180')
S('31','§3.IV','O prêmio de produtividade não se incorpora à remuneração nem aos proventos de aposentadoria ou pensão do servidor e não servirá de base de cálculo para outro benefício ou vantagem nem para a contribuição à seguridade social;','180')
S('31','§4','o adicional de que trata o inciso III será concedido aos servidores efetivos da Defensoria Pública que tenham concluído graduação, especialização, mestrado ou doutorado, desde que o curso abranja conhecimentos do interesse da Instituição, não seja requisito inicial do cargo e seja compatível com a atividade exercida, integrando a remuneração para efeitos de proventos de aposentadoria, observando-se, ainda, o seguinte:','180')
S('31','§4.I','aos ocupantes de cargos cujo requisito inicial seja graduação em nível superior, será pago o adicional na proporção de dez, quinze e vinte por cento, conforme tenham concluído, respectivamente, especialização, mestrado ou doutorado;','180')
S('31','§4.II','aos servidores que ocupam cargos cujo requisito inicial seja a conclusão do ensino médio, o adicional será pago no patamar de 10% (dez por cento), em caso de colação de grau em graduação de nível superior;','180')
S('31','§4.III','aos ocupantes dos cargos cujo requisito inicial seja a conclusão do ensino fundamental, o adicional será pago no patamar de 5% (cinco por cento) e 10% (dez por cento), conforme tenham concluído, respectivamente, o ensino médio e a graduação em nível superior;','180')
S('31','§10','Os servidores públicos militares disposicionados à Defensoria Pública farão jus ao benefício do inciso V deste artigo, desde que não percebam a mesma vantagem, simultaneamente, junto ao seu órgão de origem.','180')
S('31','§11','Os adicionais previstos nos incisos I e II só serão devidos após a regulamentação pelo Conselho Superior.','180')

# ---------- Lei 4.597/2018 ----------
S('31','§2','O adicional de desempenho (ADE), previsto no inciso I deste artigo, é o adicional remuneratório variável pago mensalmente ao membro ou servidor efetivo ou comissionado consoante sua performance na avaliação periódica de desempenho, conjugada com o cumprimento das metas setoriais aprovadas pelo Conselho Superior, que expedirá a respectiva regulamentação, respeitado o limite de 10% (dez por cento) da remuneração básica;','4597')
S('31','§3.I','o valor será arbitrado pelo Defensor Público-Geral, limitado ao valor da remuneração básica mensal do cargo;','4597')

# ---------- Lei 4.831/2019 ----------
S('31','XI','adicional pela participação em órgão de deliberação coletiva, comissão, força-tarefa, grupo de trabalho ou desempenho de atividade técnica especial, de caráter transitório;','4831')
S('31','§10b','O adicional de que trata o inciso XI será devido aos membros e servidores, com seus níveis e valores fixados na forma do Anexo XII.','4831',
  obs='; a Lei nº 4.831/2019 numerou este parágrafo como § 10, número que já havia sido dado pela LC nº 180/2017 ao parágrafo anterior — os dois §§ 10 coexistem no texto')
S('50','caput','Os cargos de provimento em comissão da Defensoria Pública do Estado do Amazonas, nomeados e exonerados por Ato do Defensor Público-Geral, tem natureza de direção, chefia e assessoramento e são de provimento provisório, sendo exercidos por profissionais com comprovada capacidade técnica, idoneidade moral e aptidão para as atribuições do cargo.','4831')

# ---------- Lei 7.233/2024, art. 13 ----------
c.NEW('31-A','31',[
 ('caput','Fica instituída Gratificação de Dedicação Excepcional da Defensoria Pública do Estado do Amazonas, quando servidores nomeados ou designados para funções decorrentes de encargos especiais que não forem próprias das atribuições e tarefas típicas objeto da prestação ordinária e regular definida para o agente, sem direito à incorporação ou vinculação ao tempo de desempenho da função, não podendo ser utilizada como base de cálculo para outras vantagens ou para fins de cálculo de proventos de aposentadoria e pensão.'),
 ('§1','Para concessão desta gratificação serão considerados objetivamente:'),
 ('§1.I','se for submetido a regime de plantão ou tempo integral e dedicação exclusiva;'),
 ('§1.II','se for submetido ao exercício de funções institucionais fora da sede ou unidade da Defensoria Pública, notadamente para assessorar o Defensor Público-Geral, o Subdefensor Público-Geral ou Corregedor-Geral, nas fiscalizações, nas mais variadas localidades do Estado ou o exercício de função em condições anormais de risco;'),
 ('§1.III','se for designado para o exercício de funções de chefia subordinado diretamente ao Defensor Público-Geral;'),
 ('§1.IV','se for designado para compor comissão disciplinar ou comissão sindicante; e'),
 ('§1.V','se for designado para o exercício de função de pregoeiro ou de membro de comissão licitante.'),
 ('§2','O regime de dedicação excepcional obriga ao mínimo de 40 (quarenta) horas de trabalho semanais, sem prejuízo de ficar à disposição do órgão em que estiver sendo exercido, sempre que as necessidades do serviço o exigirem ou em razão de atividade de plantão.'),
 ('§3','Ao servidor sujeito a regime de tempo integral e dedicação exclusiva, é proibido exercer cumulativamente outro cargo, função ou atividades particulares de caráter empregatício profissional ou público de qualquer natureza, exceto:'),
 ('§3.I','o exercício em órgão de deliberação coletiva ou órgão de atuação da própria Defensoria Pública do Estado do Amazonas;'),
 ('§3.II','as atividades que, sem caráter de emprego, se destinam à difusão de ideias e conhecimentos, excluídas as que prejudiquem a execução das obrigações inerentes ao regime de tempo integral e dedicação exclusiva;'),
 ('§3.III','a prestação eventual de assistência a outros órgãos do serviço público, visando à aplicação de conhecimentos técnicos ou científicos relacionadas à própria função ou cargo, quando solicitada através da repartição a que pertencer;'),
 ('§3.IV','a participação eventual em atividades de didáticas de seminários, conferências e outras semelhantes, bem como a ministração de ensino especializado, em cursos de estabelecimento oficial de nível superior, desde que, neste último caso, não acarrete prejuízo ao interesse público, mediante decisão fundamentada do Defensor Público-Geral.'),
 ('§4','A gratificação será concedida em percentual incidente sobre os vencimentos do servidor, obedecendo-se o limite máximo de 30% (trinta por cento), quando o servidor se encontrar em situação definida em apenas um inciso do § 1º e de 50% (cinquenta por cento) até 100% (cem por cento) quando o servidor se encontrar enquadrado em situação identificada em dois ou mais incisos.'),
 ('§5','A gratificação tratada no caput deste artigo possui caráter temporário, vinculado à submissão do servidor ao que dispõe o § 1º, no caso específico, justifique a concessão da gratificação, cessando o direito à percepção da mesma com a desoneração.'),
 ('§6','A concessão da Gratificação de Dedicação Excepcional buscará equacionar a alocação de recursos humanos disponíveis, de modo a melhor atender à justificada necessidade de serviços legalmente especificados em benefício da Administração Superior, por ato do Defensor Público-Geral, que poderá aplicar o disposto no § 6º do art. 72 da Lei Complementar Estadual nº 01, de 30 de março de 1990.'),
],'7233')
c.NEW('31-B','31-A',[
 ('caput','Fica assegurada a estabilidade financeira do servidor que contar com doze meses completos, ininterruptos ou não, de exercício de cargo em comissão, função de confiança ou representação, mediante concessão de adicional equivalente a dez por cento do valor, passando a integrar os vencimentos para todos os efeitos legais, limitado ao valor da respectiva função, resultante do conjunto de conhecimentos e habilidades adquiridas mediante desempenho de atividades de direção e assessoramento superior.'),
 ('§1','Quando mais de um cargo em comissão, função de confiança ou representação tenha sido exercido no período de 12 (doze) meses, o percentual será calculado proporcionalmente mês a mês, não considerados os períodos de exercício em razão de substituição do titular ou qualquer outra forma de exercício eventual ou transitório, cujo período seja inferior a 30 (trinta) dias.'),
 ('§2','O servidor que atingir o limite da estabilidade financeira e vier a exercer cargo em comissão ou função de confiança de valor superior aos já adicionados poderá optar pela atualização, mediante substituição dos percentuais anteriormente conquistados ano a ano, pelos novos cálculos, na mesma proporção.'),
 ('§3','Enquanto o servidor estiver no exercício de cargo em comissão, da função de confiança ou representação ou percebendo a gratificação de exercício, é vedado o recebimento concomitante do adicional previsto no caput, podendo fazer a opção entre uma ou outra, sem prejuízo de eventual gratificação de 40% (quarenta por cento) dos vencimentos do cargo comissionado.'),
 ('§4','É vedado o cômputo retroativo do tempo de exercício de cargo em comissão, função de confiança ou representação para o servidor, inclusive para fins de aplicação do art. 72, inciso II e § 6º, da Lei Complementar Estadual nº 01, de 30 de março de 1990, sendo considerado apenas o exercício da função após a data da publicação desta Lei.'),
],'7233')

# ---------- Lei 8.345/2026 ----------
S('31','XII','gratificação de natureza indenizatória pelo efetivo exercício em comarca de difícil provimento, conforme definição do Conselho Superior, concedida como incentivo à atuação no interior do Estado e escalonada sobre os vencimentos do servidor nos seguintes níveis:','8345')
S('31','XII.a','R$ 800,00 (oitocentos reais) para nível médio; e','8345')
S('31','XII.b','R$ 1.000,00 (mil reais) para nível superior.','8345')
S('31','§2','O adicional de desempenho (ADE) previsto no inciso I deste artigo constitui vantagem de caráter indenizatório devida em razão dos resultados da avaliação periódica de desempenho e do alcance das metas setoriais aprovadas pelo Conselho Superior da Defensoria Pública, que expedirá a respectiva regulamentação, inclusive para fins do § 6º do art. 72 da Lei Complementar nº 01, de 30 de março de 1990, observando três níveis de desempenho, cada um correspondendo a 5% (cinco por cento) dos vencimentos.','8345')
S('31','§12','As importâncias pagas na forma do § 2º, ainda que habituais, não integram a remuneração do titular, não se incorporam aos vencimentos e não constituem base de incidência de qualquer encargo trabalhista e previdenciário.','8345')

ANEXOS=['ANEXOS (resumo das tabelas; texto completo na lei que deu a última redação)',
 'Anexo I – Estrutura de cargos e carreiras: nível superior (Analista Jurídico, Social, em Gestão Especializado, em Saúde, Técnico e em Gestão Especializado em TI de Defensoria), nível médio (Assistente Técnico e Assistente Técnico em TI de Defensoria) e nível fundamental (Auxiliar I e Auxiliar II de Defensoria), com especialidades e quantitativos. (Redação original)',
 'Anexo II – Descrição dos cargos (atribuições de cada cargo efetivo). (Redação original)',
 'Anexo III – Tabela de transposição dos cargos antigos para os novos. Anexo IV – Tempo de serviço para enquadramento inicial (00 a 03 anos = A-2 … acima de 35 anos = C-6). (Redação original)',
 'Anexo V – Cargos comissionados: DPE-6 R$ 17.447,43 (1 Diretor-Geral, 3 Assessor Executivo); DPE-5 R$ 14.678,37 (15 Diretor, 1 Ouvidor-Geral, 1 Chefe da Assessoria Militar, 10 Chefe de Gabinete); DPE-4 R$ 10.675,18 (26 Diretor Adjunto, 1 Sub Ouvidor-Geral, 1 Chefe de Cerimonial, 2 Chefe Militar Adjunto, 2 Chefe Adjunto de Cerimonial); DPE-3 R$ 7.005,58 (36 Assessor de Defensor, 17 Assessor da Administração Superior, 42 Assessor Jurídico); DPE-2 R$ 5.671,19 (62 Assessor Técnico I, 4 Assessor de Cerimonial e Imprensa I); DPE-1 R$ 3.335,99 (50 Assessor Técnico II, 6 Assessor de Cerimonial e Imprensa II); DPE-0 R$ 2.000,60 (24 Assessor Militar). (Redação dada pela Lei nº 8.345/2026; redações anteriores: LC nº 180/2017, Leis nº 4.597/2018, 4.831/2019, 5.715/2021, 7.053/2024 e 7.233/2024. Obs.: a Lei nº 7.053/2024 fixara o DPE-0 em R$ 2.001,60; a Lei nº 8.345/2026 traz R$ 2.000,60)',
 'Anexo VI – Cargos em extinção após a vacância: Analista Técnico de Defensoria (Analista Técnico); Auxiliar I (Auxiliar Administrativo, Motorista); Auxiliar II (Auxiliar Operacional, Auxiliar de Serviços Gerais, Vigia). (Redação original)',
 'Anexo VII – Vantagens que serão nominalmente identificadas (códigos 0003-Adicional Tempo Serv. a 0747-Adicional de Triênio). (Redação dada pela LC nº 180/2017)',
 'Anexo VIII – Funções gratificadas: FGD-8 R$ 10.532,00 (1 Coordenadoria de Estágio Acadêmico); FGD-7 R$ 7.339,18 (3 Coordenadoria-Geral); FGD-6 R$ 6.671,98 (16 Coordenadoria de Interior, 5 de Projetos e Programas, 4 Acadêmica); FGD-5 R$ 5.337,59 (14 Coordenadoria Temática, 8 Coordenadoria Administrativa FGD-4/FGS-5); FGD-4 R$ 4.670,39 (3 Sub Coordenadoria-Geral); FGD-3 R$ 4.003,19 (24 Gerência de Unidade ou Núcleo, 11 Assessoramento Superior); FGD-2/FGS-2 R$ 3.335,99 (16 Assessoramento Especial, 15 Chefia de Setor); FGS-1 R$ 2.668,79 (12 Assessoramento Direto, 61 Subgerência de Unidade ou Núcleo). (Redação dada pela Lei nº 8.345/2026; anteriores: Leis nº 4.831/2019, 5.715/2021, 7.053/2024 e 7.233/2024)',
 'Anexo IX – Descrição das funções gratificadas (atribuições de cada FGD/FGS, incluída a Coordenadoria de Estágio Acadêmico, FGD-8, e a Coordenadoria Acadêmica, FGD-6). (Redação dada pela Lei nº 7.233/2024)',
 'Anexo X – Tabelas de vencimento (classes A, B e C; padrões 1 a 6), a partir de 1º/08/2024: Analista Jurídico e Analista em Saúde – A1 R$ 8.006,38 a C6 R$ 10.247,91; Analista Social – A1 R$ 6.966,49 a C6 R$ 8.916,88; Analista em Gestão Especializado, Analista Técnico e Analista em Gestão Especializado em TI – A1 R$ 6.430,59 a C6 R$ 8.230,96; Assistente Técnico e Assistente Técnico em TI – A1 R$ 4.713,02 a C6 R$ 6.032,51; Auxiliar I – A1 R$ 4.143,80 a C6 R$ 5.303,92; Auxiliar II – A1 R$ 3.767,08 a C6 R$ 4.821,75. (Redação dada pela Lei nº 7.053/2024, reajuste de 16,3162%; anteriores: LC nº 180/2017 e Lei nº 5.715/2021)',
 'Anexo XI – Requisitos e atribuições dos cargos de provimento em comissão (Diretor-Geral a Assessor Militar; Assessor de Cerimonial I e II passaram a se chamar Assessor de Cerimonial e Imprensa I e II). (Incluído pela Lei nº 4.831/2019; redação dada pela Lei nº 8.345/2026; anterior: Lei nº 5.499/2021)',
 'Anexo XII – Adicional do art. 31, XI (níveis e valores): nível 1 R$ 250 … nível 13 R$ 5.000 (escala de R$ 250 em R$ 250 até o nível 5 = R$ 1.250, depois de R$ 500 em R$ 500). (Incluído pela Lei nº 4.831/2019)',
 'Observação: a Lei nº 7.233/2024 (dezembro de 2024) deu nova redação aos Anexos V e VIII repetindo os valores de 2021, sem o reajuste da Lei nº 7.053/2024 (setembro de 2024); a Lei nº 8.345/2026 voltou a fixar os valores reajustados. A Lei nº 7.233/2024 também criou, fora do texto da Lei nº 4.077, 67 cargos de Assistente Defensorial de 4ª Classe (AD-DPE1, R$ 2.868,04).']
out=c.render(anexos=ANEXOS)
json.dump(out,open('/tmp/est/l4077_prova.json','w'),ensure_ascii=False,indent=1)
print(len(out),'itens')

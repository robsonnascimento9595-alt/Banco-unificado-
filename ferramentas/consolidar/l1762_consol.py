r"""Consolida a Lei AM 1.762/1986 (Estatuto dos Funcionários Públicos Civis do Amazonas).
O PDF oficial do SAPL (dados/fontes/estaduais/l1762/original.txt) traz o texto de 1986 e, no fim, a seção
"ALTERAÇÕES" com o texto das leis que o alteraram entre 1988 e 1999; as de 2012 em diante estão em alt_*.txt.
1) sed 's/^Art\. - Ao funcionário oficial da reserva/Art. 77 - Ao funcionário oficial da reserva/' \
     dados/fontes/estaduais/l1762/original.txt > /tmp/est/l1762_orig.txt   (o PDF omite o número do art. 77)
2) python3 ferramentas/consolidar/est_parse.py /tmp/est/l1762_orig.txt /tmp/est/l1762_arts.json "TÍTULO I" \
     "GABINETE DO GOVERNADOR DO ESTADO DO AMAZONAS, em Manaus, 14"
3) python3 ferramentas/consolidar/l1762_consol.py -> /tmp/est/l1762_prova.json"""
import json,sys,os
sys.path.insert(0,os.path.dirname(__file__))
from consol_comum import C
A=json.load(open('/tmp/est/l1762_arts.json'))
LEIS={'1869':'Lei nº 1.869/1988','1897':'Lei nº 1.897/1989','1899':'Lei nº 1.899/1989','2293':'Lei nº 2.293/1994',
      '2400':'Lei nº 2.400/1996','2531':'Lei nº 2.531/1999','3835':'Lei nº 3.835/2012','152':'LC nº 152/2015',
      '155':'LC nº 155/2015','8197':'Lei nº 8.197/2026'}
c=C(A,LEIS); S=c.S; L=c.L
def nota(art,k,txt):
  t,n=L[art]['u'][k]; L[art]['u'][k]=[t,(n+' ' if n else '')+txt]

# ---------- observações sobre o próprio texto oficial ----------
nota('5','IX','(o texto oficial passa do inciso VII ao IX; não há inciso VIII)')
nota('15','caput','(o texto oficial passa do art. 15 ao art. 17; não há art. 16)')
nota('77','caput','(o PDF oficial traz "Art. -" sem número; é o art. 77 pela sequência)')

# ---------- Lei 1.839/1988 (art. 7º: sem alteração de texto) ----------
nota('90','IX','(V. art. 7º da Lei nº 1.839/1988: "É vedada a percepção cumulativa da gratificação de produtividade ou de prêmio por produção com a gratificação pela prestação de serviço em regime de tempo integral ou tempo integral com dedicação exclusiva, a que se referem os incisos IV e IX, respectivamente, da Lei nº 1.762, de 14 de novembro de 1986.")')

# ---------- Lei 1.869/1988, art. 11 ----------
S('90','§1','Os percentuais de atribuição das gratificações previstas nos incisos deste artigo, à serem fixados por ato legal, somente incidirão, para efeito de cálculo das referidas vantagens, sobre o valor do vencimento do cargo efetivo do funcionário.','1869')
S('90','§2','O percentual para percepção da gratificação pela prestação de serviço em regime de tempo integral com dedicação exclusiva, não poderá ser superior a 60% (sessenta por cento) e a gratificação pela participação em comissão, grupo de trabalho ou grupo especial de assessoramento técnico, de caráter transitório, não poderá ter percentual de atribuição acima de 100% (cem por cento).','1869')
S('90','§3','É vedada a percepção cumulativa da gratificação de produtividade ou de prêmio por produção com a gratificação pela prestação de serviço em regime de tempo integral com dedicação exclusiva; e a gratificação pela execução de trabalhos de natureza especial, com risco de vida ou de saúde com a gratificação pelo exercício em determinadas zonas ou locais.','1869')

# ---------- Lei 1.897/1989, art. 10 ----------
S('62','caput','O funcionário gozará férias anuais de trinta dias, percebendo sem qualquer prejuízo financeiro, um valor correspondente a um terço da remuneração mensal.','1897')
S('63','§2','A acumulação de períodos de férias não autoriza a acumulação do valor das férias anuais remuneradas a que se refere o “caput” do artigo anterior, que será pago obedecendo rigorosamente a escala antes estabelecida.','1897')

# ---------- Lei 1.899/1989, art. 13 ----------
c.R('90','§3','1899')

# ---------- Lei 2.293/1994 ----------
c.R('139','pu','2293')

# ---------- Lei 2.400/1996 ----------
S('78','§3','As faltas injustificadas ao serviço retardarão a concessão da licença prevista neste artigo, na proporção de um (um) mês para cada falta.','2400')

# ---------- Lei 2.452/1997: incluiu AIDS e acidente vascular no art. 132, I, b (sem transcrever o texto) ----------

# ---------- Lei 2.531/1999 ----------
O=' (Lei nº 2.531/1999)'
c.REPL('30',[('caput','O retorno à atividade do servidor em disponibilidade far-se-á mediante adequado aproveitamento em cargo de atribuições e vencimentos compatíveis com o anteriormente ocupado, se existente vaga e mediante comprovação, por junta médica oficial, da capacidade física e mental do aproveitando.'),
 ('pu','O aproveitamento de servidor de que trata este artigo somente ocorrerá, mediante solicitação devidamente fundamentada do órgão interessado e autorização expressa do Chefe do Poder Executivo.')],'2531')
c.REPL('31',[('caput','Será tornado sem efeito o aproveitamento e cassada a disponibilidade se o servidor não entrar em exercício no prazo de trinta dias contados da publicação do ato, salvo doença comprovada por junta médica oficial.')],'2531')
c.REPL('32',[('caput','O aproveitamento precederá a realização de concurso público destinado ao provimento de cargo que atenda as condições do artigo 30.')],'2531')
c.REPL('42',[('caput','São requisitos para posse:'),
 ('I','nacionalidade brasileira ou estrangeira, esta quando admitida por legislação federal específica;'),
 ('II','idade mínima de dezoito anos;'),('III','exercício pleno dos direitos políticos;'),
 ('IV','quitação com o serviço militar, quando o empossando for do sexo masculino;'),
 ('V','sanidade física e mental atestada por junta médica oficial;'),
 ('VI','preenchimento das condições especiais prescritas para o cargo;'),
 ('VII','declaração de bens e valores que constituem o patrimônio do empossando.'),
 ('§1','O servidor, no ato de posse, declarará expressamente se ocupa outro cargo ou emprego público, especificando cada um deles com os respectivos horários, se for o caso, ou comprovará haver requerido exoneração ou dispensa, na hipótese de acumulação não-permitida.'),
 ('§2','Na hipótese de o empossando perceber proventos, fará declaração correspondente, indicando o cargo em que se deu a inatividade.')],'2531')
c.REPL('47',[('caput','Ao entrar em exercício, o servidor nomeado para cargo de provimento efetivo ficará sujeito a estágio probatório por período de três anos, durante o qual seu desempenho será avaliado por comissão especialmente constituída para essa finalidade.')],'2531',
  obs='; a nova redação não reproduziu o parágrafo único original')
c.REPL('48',[('caput','Cumprindo satisfatoriamente o estágio probatório, o servidor adquirirá estabilidade no serviço público após o terceiro ano de efetivo exercício.')],'2531',
  obs='; na redação original o art. 48 tratava da exoneração do não aprovado e o art. 49 da estabilidade — a lei inverteu os temas')
c.REPL('49',[('caput','O servidor não aprovado no estágio será exonerado, salvo se já estável no serviço público, hipótese em que será reconduzido ao cargo de que era titular ou aproveitado em outro de atribuições e vencimentos compatíveis com o anteriormente ocupado, se aquele se encontrar provido.')],'2531')
c.REPL('50',[('caput','O servidor público estável só perderá o cargo:'),
 ('I','em virtude de sentença judicial transitada em julgado;'),
 ('II','mediante processo administrativo em que lhe seja assegurada ampla defesa;'),
 ('III','mediante procedimento de avaliação periódica de desempenho, na forma de lei complementar federal, assegurada ampla defesa.')],'2531')
c.REPL('51',[('caput','Haverá substituição nos casos de impedimento legal ou afastamento de titular de cargo em comissão, função gratificada ou função de confiança.'),
 ('§1','A substituição de que trata este artigo será remunerada, qualquer que seja a natureza do afastamento, desde que por período superior a trinta dias consecutivos, paga na proporção dos dias de efetiva substituição que excederem o referido período.'),
 ('§2','Em nenhuma hipótese haverá remuneração por substituição automática, entendida esta como a que integra a função própria do cargo de que o servidor for titular.')],'2531')
c.REPL('75',[('caput','A critério da Administração, ao servidor poderá ser concedida licença para tratar de interesses particulares, por período fixado no ato concessivo e sempre sem remuneração.'),
 ('§1','O servidor aguardará em exercício a concessão da licença.'),
 ('§2','A licença de que trata este artigo poderá ser interrompida a qualquer tempo, a pedido do servidor ou a critério da Administração.'),
 ('§3','A licença poderá ser prorrogada por requerimento do servidor interessado, pessoalmente ou por procurador com poderes especiais, observado o disposto no caput deste artigo.'),
 ('§4','A licença suspende o vínculo do servidor com a Administração, não se computando o tempo correspondente para qualquer efeito, inclusive o de estágio probatório.')],'2531')
c.REPL('80',[('caput','Considera-se:'),
 ('I','vencimento, a retribuição pecuniária mensal, com valor fixado em lei, devida na Administração Pública Direta, Autárquica e Fundacional de qualquer dos Poderes do Estado, pelo efetivo exercício de cargo público;'),
 ('II','vencimentos, a soma do vencimento básico com as vantagens permanentes relativas ao cargo público.')],'2531')
c.REPL('81',[('caput','Remuneração é a soma do vencimento com as vantagens criadas por lei, inclusive as de caráter individual e as relativas à natureza ou ao local de trabalho.'),
 ('pu','Em se tratando de cargo comissionado ao qual seja atribuída gratificação distinta da de representação, o servidor que o ocupar optará por uma delas.')],'2531')
c.REVART('82','2531',obs=', art. 30; o art. 1º da mesma lei extinguiu o adicional pelo exercício de cargo ou função de confiança aqui previsto')
c.REPL('88',[('caput','As reposições e as indenizações à Fazenda do Estado serão descontadas em parcelas mensais e sucessivas, aquelas não excedentes da décima parte do valor da remuneração e as outras, em no máximo seis vezes.')],'2531',
  obs='; a nova redação não reproduziu o parágrafo único original')
c.R('90','III','2531',obs=', art. 30; o art. 4º da mesma lei extinguiu o adicional por tempo de serviço, respeitadas as situações constituídas')
c.REVART('94','2531',obs=', art. 30')
S('132','I.b','invalidar-se por acidente ocorrido em serviço, moléstia profissional, ou quando acometido de tuberculose ativa, alienação mental, esclerose múltipla, neoplasia maligna, cegueira posterior ao ingresso no serviço público, hanseníase, cardiopatia grave, doença de Parkinson, paralisia irreversível e incapacitante, espondiloartrose anquilosante, nefropatia grave, estados avançados do mal de Paget (osteite deformante), Síndrome de Imonudeficiência Adquirida - AIDS, acidente vascular e outras que a lei indicar, com base na medicina especializada.','2531')
nota('132','I.b','(antes, a Lei nº 2.452/1997 já havia incluído nesta alínea a "Síndrome da Imunodeficiência Adquirida-AIDS e acidente vascular")')
c.REVART('139','2531',obs=', art. 30; o parágrafo único já havia sido revogado pela Lei nº 2.293/1994')
c.REPL('144',[('caput','É vedada a acumulação remunerada de cargo com outro cargo, emprego ou função públicos, abrangendo a Administração Direta, Autarquias, Fundações, Empresas Públicas, Sociedades de Economia Mista, suas subsidiárias, e sociedades controladas, direta ou indiretamente, pelo poder público, exceto, quando houver compatibilidade de horários:'),
 ('I','a de dois cargos ou empregos de professor;'),
 ('II','a de um cargo ou de emprego de professor com outro técnico ou científico;'),
 ('III','a de dois cargos ou empregos privativos de médico.'),
 ('pu','É vedada a percepção simultânea de proventos com a remuneração de cargo, emprego ou função pública, ressalvadas as hipóteses de acumulação permitida na atividade, de exercício de mandato eletivo, de cargo em comissão ou de contrato para a prestação de serviços de natureza técnica ou especializada.')],'2531')
c.REPL('145',[('caput','O reconhecimento da licitude da acumulação de cargos fica condicionado à comprovação da compatibilidade de horários a ser declarada pelo servidor em ato próprio perante os órgãos ou entidades a que pertencer.'),
 ('pu','A qualquer tempo a Administração poderá solicitar declaração do servidor atestando que não acumula cargos, empregos ou funções em órgão da União, Estado e Municípios.')],'2531')
c.REPL('146',[('caput','As acumulações e a percepção de proventos vedadas pelo art. 144 serão apuradas em processo sumário, nos termos do artigo 174 deste Estatuto, por meio de comissão constituída em caráter transitório ou permanente.')],'2531',
  obs='; a nova redação não reproduziu o parágrafo único original')
c.REPL('147',[('caput','Transitada em julgado a decisão do processo sumário que concluir pela acumulação ou pela percepção de proventos vedadas pelo art. 144, o servidor:'),
 ('I','optará, no prazo de 05 (cinco) dias, por um dos cargos, empregos ou funções exercidos, ou pelos proventos, se patenteada a boa fé;'),
 ('II','será demitido do cargo ou cargos estaduais ilegalmente ocupados, ou terá cassada a aposentadoria ou a disponibilidade, nos casos de má-fé comprovada.')],'2531')
S('161','XI','ocorrência de qualquer das vedações previstas no art. 144, se provada a má-fé;','2531')
c.REPL('174',[('caput','Instaura-se o processo sumário quando a falta disciplinar, pela gravidade ou natureza, não motivar demissão, ressalvado o disposto nos artigos 146 e 160.'),
 ('pu','Concluída a instrução, a decisão do processo sumário será tomada após 05 (cinco) dias do prazo para o servidor apresentar a sua defesa.')],'2531')

# ---------- Lei 3.835/2012, art. 6º ----------
S('181','§2','A Comissão obedecerá a regimento próprio e o mandato de seus membros será de 02 (dois) anos, admitida a recondução.','3835',obs=', com efeitos desde 1º/01/2011')

# ---------- LC 152/2015, art. 1º ----------
L['52']['heads']=['CAPÍTULO VI','DA RELOTAÇÃO, DA DISPOSIÇÃO E DA REMOÇÃO (denominação dada pela LC nº 152/2015)']
c.REPL('52',[('caput','Os servidores públicos do Estado do Amazonas poderão ser relotados, postos à disposição ou removidos, de acordo com as normas previstas neste artigo e nas regulamentações específicas, sem prejuízo das normas fixadas para carreiras específicas.'),
 ('§1','A Relotação é o ato, de competência exclusiva do Governador do Estado, pelo qual o servidor é movimentado com o cargo, em caráter definitivo, para outro órgão ou entidade integrante do Poder Executivo Estadual, respeitando as áreas específicas e condicionada à existência do cargo no Quadro de Pessoal do órgão ou entidade pleiteado, independente da existência de vagas.'),
 ('§2','As Disposições de servidores civis do Poder Executivo - compreendendo as Administrações Direta, Autárquica e Fundacional - para o Poder Legislativo, o Poder Judiciário, o Ministério Público Estadual, o Tribunal de Contas do Estado e para outros órgãos ou entidades da Administração Federal, de outros Estados, do Distrito Federal ou das Administrações Municipais, serão concedidas, por ato do Governador, mediante a satisfação dos seguintes requisitos:'),
 ('§2.I','em se tratando de disposição junto a órgãos ou entidades de outros Poderes, da Administração Federal, de outros Estados, do Distrito Federal ou das Administrações Municipais, o ato concessivo somente será editado se a requisição referir o exercício de cargo em comissão ou função de confiança;'),
 ('§2.II','operar-se-ão, como regra geral, sem quaisquer ônus para o órgão ou entidade de origem e pelo prazo de doze meses, prorrogável a critério do Chefe do Poder Executivo;'),
 ('§2.III','operar-se-ão, excepcionalmente, com ônus para o órgão de origem:'),
 ('§2.III.a','quando o servidor optar pela remuneração de seu cargo efetivo ou emprego, estabelecendo-se, no próprio ato, o compromisso de ressarcimento ao Estado do Amazonas, que deverá incluir o ressarcimento da remuneração bruta, bem como dos encargos sociais;'),
 ('§2.III.b','desde que presente a reciprocidade de tratamento pelo órgão de destino em situações similares.'),
 ('§2.IV','terão caráter automático, quando o servidor for nomeado para cargo de provimento em comissão em órgão ou entidade diverso do de sua lotação, no âmbito do Poder Executivo, passando o servidor, a partir da posse, a integrar a folha de pessoal do outro organismo, inclusive para efeito de pagamento do vencimento do cargo efetivo, em caso de opção, na forma estatutária.'),
 ('§3','A Remoção é o ato pelo qual o servidor é deslocado de um órgão ou entidade para outro, dentro da mesma repartição, podendo ser feita a seu pedido, por permuta, ou "ex-officio".')],'152')
c.REPL('53',[('caput','Os procedimentos para a concessão da relotação, da disposição e da remoção de servidores serão definidos em regulamento próprio.')],'152')

# ---------- LC 155/2015 (efeitos desde 9/03/2015) ----------
S('52','§2.I','o ato concessivo somente será editado se a requisição referir o exercício de cargo em comissão ou função de confiança;','155')
c.R('52','§2.IV','155')
S('52','§3','As disposições de servidores civis do Poder Executivo terão caráter automático, quando o servidor for nomeado para cargo de provimento em comissão em órgão ou entidade diverso do de sua lotação, no âmbito do Poder Executivo, respeitado o direito de opção quanto aos vencimentos.','155')
S('52','§4','Os servidores civis do Poder Executivo Estadual poderão ser colocados à disposição de órgão da Administração Direta ou entidade da Administração Indireta do Poder Executivo Estadual diverso do de sua lotação, sem ônus para o órgão de origem, independente da nomeação para exercício de cargo de confiança ou de provimento em comissão, passando o servidor, a partir da edição do respectivo ato, a integrar a folha de pessoal do outro organismo, inclusive para efeito de pagamento do vencimento do cargo efetivo, em caso de opção, na forma estatutária.','155')
S('52','§5',"A Remoção é o ato pelo qual o servidor é deslocado de um órgão ou entidade para outro, dentro da mesma repartição, podendo ser feita a seu pedido, por permuta, ou 'ex-officio'.",'155')

# ---------- Lei 8.197/2026 ----------
c.NEW('37-A','37',[('caput','A pessoa com fibromialgia terá prioridade na Readaptação Permanente, por se tratar de doença crônica sem cura conhecida.'),
 ('pu','Considera-se pessoa com fibromialgia aquela diagnosticada por médico, preferencialmente reumatologista, de acordo com os critérios estabelecidos pela Sociedade Brasileira de Reumatologia ou órgão equivalente.')],'8197')
# o cabeçalho do Capítulo II (Da Posse) estava no art. 38 e continua lá; o render o põe no fim do art. 37-A
out=c.render()
json.dump(out,open('/tmp/est/l1762_prova.json','w'),ensure_ascii=False,indent=1)
print(len(out),'itens')

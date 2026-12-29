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

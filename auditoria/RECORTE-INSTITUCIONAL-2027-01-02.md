# Recorte institucional DPE-AM — 02/01/2027

Fonte: [Edital de 30/10/2026, Anexo II, cargo A, pp. 37–38](https://diario.defensoria.am.def.br/wp-content/uploads/2026/10/Edicao_2763-2026__publicada_em_30_outubro_de_2026.pdf). O edital inclui planejamento organizacional, organização administrativa, CF, LC 80/1994 e as normas pertinentes à DPE-AM; não determina a memorização dos planos institucionais de outros órgãos, da administração da ANPD, do regime dos funcionários federais ou dos procedimentos próprios do Executivo federal.

## Triagem

- Varredura do texto, assunto, alternativas e fundamento dos 739 registros em `dados/banco.json`, incluindo adaptações, e dos 1.187 registros autorais nas 26 coleções JS publicadas. Leitura dos candidatos de dependência institucional: não equivale a uma nova auditoria de todos os gabaritos, fontes, vigências ou assuntos.
- Mantidos os enunciados com outro órgão como mero contexto quando o conhecimento exigido for geral ou expresso no edital. Ex.: AL-MS 2026 q75 (conceitos de missão, visão, objetivos); CPU-PE 2026 q38 (indicador de produtividade em ouvidoria); DPE-AM 2023 q51 (planejamento). A EC 45/2004 é expressa no edital; menção ao CNJ/CNMP não justifica bloqueio automático.
- O recorte bruto anterior continha 498 de 739 registros; novo contém 491. O total efetivamente disponível no aparelho varia devido a duplicatas, importações locais e bloqueios legais. Uma questão abaixo já estava fora; seis das sete outras estavam liberadas quanto ao status legislativo e uma pendente.
- Não alterados arquivos de questões, alternativas, gabaritos, validações, status legislativos, IDs, histórico ou armazenamento local. Os 178 registros constitucionais assinalados pela auditoria legal de 02/01 continuam com suas restrições existentes; não fazem parte desta revisão de pertinência institucional.

## Parecer por ID

| ID | Decisão | Motivo |
|---|---|---|
| fcc-mpe-al-2026-14-t004-q51 | Fora do recorte | Objetivo específico do planejamento do Ministério Público. |
| fcc-mpe-ap-2026-a01-t003-q25 | Confirmado fora | Meio e periodicidade de monitoramento próprios do MP. |
| fcc-mpe-al-2026-14-t004-q49 | Fora | Composição do Conselho Diretor da ANPD, e não características gerais de autarquias. |
| fcc-trt-15-2025-25-t005-q38 | Fora | Regras de posse e provimento conforme a Lei 8.112/1990, que não é a lei estadual exigida. |
| fcc-trt-6-2025-f06-t005-q17 | Fora | Detalhes do regime federal da Lei 8.112/1990, inclusive reserva e interinidade. |
| fcc-mpe-pi-2025-10-t002-q59 | Fora | Formalidades administrativas próprias do Executivo federal, Decreto 9.094/2017. |
| fcc-mpe-se-2026-11-t001-q50 | Fora | Formalidades administrativas próprias do Executivo federal, Decreto 9.094/2017. |
| fcc-trt-1-2025-r18-t001-q35 | Fora | Composição de TRT, que depende do art. 115 da CF e da origem do integrante do MP; não se limita a disposições gerais do Judiciário ou nacionalidade. |

As exclusões prevalecem sobre a curadoria temática, inclusive vínculos cruzados. A questão original e o histórico continuam no acervo; as métricas DPE-AM, meta diária, erros, FSRS e treinos usam o recorte. Cópias importadas das duas perguntas sobre a estratégia do MP são identificadas também pelo enunciado. Não foram excluídas apenas por serem de outro órgão. Não foram criadas versões autorais nem atribuídas questões novas à FCC.

## Verificação

- `node ferramentas/teste-recorte-institucional.cjs`: exclusões, cópia, vínculo cruzado, ciclo, treino diário, meta e histórico.
- `node ferramentas/teste-plano-diario.cjs`, `node ferramentas/teste-modo-aprovacao.cjs`, `node ferramentas/teste-trilha-inicio.cjs`: regressões passaram.
- Banco JSON validado, sem alterações de conteúdo. O teste de navegador local não pôde ser executado: Chromium sem binário instalado. Não houve acesso às questões importadas exclusivamente no armazenamento local do aluno.

# Recuperação de questões para a DPE-AM — 17/12/2026

Cargo A — Assistente Técnico de Defensoria, Assistente Técnico Administrativo (FCC). Aplicação da auditoria `questoes_fcc_recuperar_dpe_am.md`.

## Resultado

- **Recorte DPE-AM antes:** 301 questões (reproduzido sobre `dados/banco.json` v16 e `index.html` do commit `3ca00af`; blobs iguais aos da auditoria).
- **Recorte DPE-AM depois:** 308 questões. Nenhuma questão saiu do recorte.
- **Liberadas:** 7. **Mantida complementar (seção 2):** 1. **Fila de 36:** nenhuma liberada.
- Acervo continua com 540 IDs distintos; nenhuma questão nova, nenhum ID, enunciado, alternativa, gabarito ou comentário alterado. Progresso do aluno (`bu3-`) intocado.
- `dados/banco.json`: versão 16 → 17.

Referência de escopo: resumo do Anexo II mantido no app (diálogo "O que cai nas Específicas") e trilha `BU_TRILHA`. O PDF oficial do edital não pôde ser baixado nesta sessão (host bloqueado), então o texto literal do Anexo II não foi relido; leis conferidas em `dados/fontes/cf.txt` (texto oficial).

## Seção 2 — decisões por ID

| ID | Decisão | Classificação nova | Trilha | Fundamento |
|---|---|---|---|---|
| `fcc-trt-6-2025-f06-t005-q41` | Liberada | Direito Administrativo / Atos administrativos (era Agentes públicos) | `adatos` | Motivos determinantes, anulação, convalidação: tópico expresso. Retirada de `DPE_ASSUNTOS_FORA`. |
| `fcc-mpe-ap-2026-a01-t003-q32` | Liberada | Direito Constitucional / Administração Pública na CF (era Dir. Administrativo / Geral) | `cf37` | CF, art. 37, § 6º (acrescentado à fundamentação); STF, Tema 1.237 (2024), anterior ao corte de 30/10/2026. |
| `fcc-mpe-al-2026-14-t004-q53` | Liberada | Administração Pública / Comportamento organizacional (era Geral) | `gpess` | Avaliação de desempenho e motivação: tópicos expressos. |
| `fcc-mpe-se-2026-11-t001-q30` | Liberada | Direito Constitucional / Funções essenciais à Justiça | `instcf` + Legislação da Defensoria (`DPE_AM_IDS.legislacao`) | CF, art. 134, § 1º × art. 128, § 5º, II, b, conferidos no texto oficial. Retirada de `DPE_ASSUNTOS_FORA`. |
| `fcc-trt-6-2025-f06-t005-q50` | Liberada | Direito Constitucional / Direitos sociais (era Direito do Trabalho) | `cf6` | CF, art. 7º, incisos XII, XXIII, XXV, XXVIII e XXXIV conferidos; EC 141/2026 não os alterou. |
| `fcc-mpe-al-2026-14-t004-q59` | Liberada | Administração Pública / Governança e transparência (era Gestão de projetos) | `gqual` | Gestão de riscos como parte da governança; não cobra PERT/CPM. |
| `fcc-al-ms-2026-25-t002-q60` | Liberada | Direito Administrativo / Atos administrativos (era Geral) | `adatos` | Alternativas B–E giram em torno da autoexecutoriedade (atributo do ato) e do contraditório diferido. |
| `fcc-mpe-ap-2026-a01-t003-q45` | Mantida complementar | sem mudança | — | Exige o rol de legitimados da Lei 7.347/1985 (União, pessoa jurídica de direito público externo), lei não nominada no cargo A. LC 80/1994, art. 4º, VII só cobre a Defensoria. |

Cada questão liberada recebeu entrada em `historico_revisoes` e `data_ultima_revisao` = 2026-12-17.

## Seção 3 — fila de 36 (nenhuma liberada)

| ID | Decisão | Motivo |
|---|---|---|
| `fcc-mpe-se-2026-11-t001-q27` | Complementar | Art. 38 é do edital, mas o gabarito exige a vedação do MP (art. 128), fora do cargo A. |
| `fcc-trt-1-2025-r18-t001-q34` | Complementar | Partidos políticos (CF, art. 17, cap. V) não constam; o edital cita direitos políticos. |
| `fcc-al-ms-2026-25-t002-q29` | Complementar | Mesma ressalva (art. 17 e EC 133/2024). |
| `fcc-mpe-pi-2025-10-t002-q24` | Complementar | Mesma ressalva (art. 17, § 6º). |
| `fcc-trt-6-2025-f06-t005-q35` | Complementar | Mesma ressalva (art. 17, § 6º). |
| `fcc-al-ms-2026-25-t002-q26` | Fora do edital | CNJ (art. 103-B) está fora das disposições gerais do Judiciário (arts. 92–100). |
| `fcc-mpe-pi-2025-10-t002-q26` | Fora do edital | Mesmo motivo. |
| `fcc-al-ms-2026-25-t002-q35` | Fora do edital | Competências originárias de STF/STJ não constam. |
| `fcc-trt-1-2025-r18-t001-q36` | Fora do edital | Competência do STF (art. 102). |
| `fcc-mpe-ap-2026-a01-t003-q22` | Complementar | Núcleo é gestão por competências; avaliação é só uma etapa. |
| `fcc-trt-15-2025-25-t005-q45` | Complementar | QVT / modelo Walton não constam. |
| `fcc-trt-15-2025-25-t005-q48` | Complementar | Processos de gestão de pessoas: RH especializado. |
| `fcc-cpu-pe-2026-48-t004-q52` | Complementar | Gestão de conflitos; apoio a liderança. |
| `fcc-cpu-pe-2026-48-t004-q53` | Complementar | Processos de RH especializados. |
| `fcc-cpu-pe-2026-48-t004-q55` | Fora do edital | Custos de rotatividade. |
| `fcc-cpu-pe-2026-48-t004-q56` | Fora do edital | Gestão do conhecimento (tácito). |
| `fcc-trt-15-2025-25-t005-q40` | Fora do edital | Gestão de projetos. |
| `fcc-trt-1-2025-r18-t001-q47` | Fora do edital | PERT. |
| `fcc-mpe-pi-2025-10-t002-q53` | Fora do edital | PERT / gestão por projetos. |
| `fcc-mpe-se-2026-11-t001-q46` | Fora do edital | CPM/PERT. |
| `fcc-trt-6-2025-f06-t005-q45` | Fora do edital | CPM. |
| `fcc-mpe-ap-2026-a01-t003-q36` | Fora do edital | Servidão administrativa (intervenção na propriedade). |
| `fcc-mpe-pi-2025-10-t002-q36` | Complementar | Gabarito exige tipificação da LIA (art. 11, XI), fora do cargo A. |
| `fcc-mpe-al-2026-14-t004-q50` | Complementar | LINDB não é tópico próprio. |
| `fcc-mpe-se-2026-11-t001-q34` | Complementar | LINDB, art. 30. |
| `fcc-mpe-pi-2025-10-t002-q41` | Complementar | Crimes licitatórios do Código Penal não enumerados no cargo A. |
| `fcc-mpe-se-2026-11-t001-q33` | Complementar | Mesmo motivo. |
| `fcc-cpu-pe-2026-48-t004-q23` | Complementar | LAI literal não expressa. |
| `fcc-cpu-pe-2026-48-t004-q26` | Complementar | LAI, classificação de sigilo. |
| `fcc-cpu-pe-2026-48-t004-q28` | Complementar | LAI, conceitos. |
| `fcc-mpe-al-2026-14-t004-q46` | Complementar | Prazo de recurso depende da LAI. |
| `fcc-trt-6-2025-f06-t005-q22` | Complementar | Pessoas com deficiência está no edital, mas a questão cobra procedimento do Comitê. |
| `fcc-trt-6-2025-f06-t005-q25` | Fora do edital | Tratado específico (Protocolo de San Salvador). |
| `fcc-trt-1-2025-r18-t001-q25` | Fora do edital | Detalhes do PIDCP e do Comitê. |
| `fcc-trt-6-2025-f06-t005-q49` | Fora do edital | Cálculo da Lei 605/1949; além disso, EC 141/2026 mudou o repouso semanal (art. 7º, XV), então precisa de revisão legislativa antes de qualquer uso. |
| `fcc-trt-6-2025-f06-t005-q51` | Fora do edital | Detalhe da Lei 8.036/1990 (FGTS). |

"Complementar" e "fora do edital" têm o mesmo efeito no app hoje: a questão continua no acervo, fora do recorte DPE-AM e dos simulados.

## Verificação feita

- Filtro reproduzido em Node com o código de `index.html`: 301 antes, 308 depois; as 7 liberadas entram e nenhuma sai; nenhuma das 36 entrou.
- Cada liberada aparece no recorte DPE-AM, no bloco da trilha indicado e está apta a simulado (gabarito presente, não `pendente_revisao`). A q30 também aparece em Matérias comuns › Legislação da Defensoria.
- `dados/banco.json` válido; 540 IDs; 5 alternativas; `gabarito_original`, `a`, enunciados, alternativas e comentários idênticos aos da v16.
- App aberto em servidor local: carrega sem erro de script e abre as questões recuperadas.

## Próximo passo (item 7 da auditoria)

Importar as provas FCC da própria DPE-AM (2019, fev/2022, ago/2022, 2023) a partir do caderno e do gabarito oficiais, para preencher Legislação da Defensoria e Jurídicos/Institucionais. Não foi feito aqui: os cadernos não estão no repositório e os sites de origem não são acessíveis desta sessão.

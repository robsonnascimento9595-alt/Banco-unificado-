# Protocolo permanente — auditoria incremental FCC

Aprovado por Robson em 26/12/2026. Objetivo: reduzir espera e retrabalho, sem reduzir segurança, cobertura do edital ou revisão independente.

## 1. Base estável e escopo

- Começar lendo AGENTS.md, AUDITORIA.md e o protocolo DPE-AM. Usar a ponta atual da branch e identificar o último commit que efetivamente contém o lote validado. A versão candidata não pode servir como sua própria base.
- A base inicial deste procedimento é **d3e0e2675518c485b08492ebf4af991d0c14ca00**: 739 itens do banco (incluindo bloqueados/anulados) e oito cadernos de 60 autorais, dos quais os cadernos 03–08 foram liberados após revisão cruzada. Não reabrir a auditoria dessa versão sem fato novo.
- O escopo automático atual é dados/banco.json e dados/simulados/*.js. Os módulos legados com outro formato permanecem no fluxo de testes próprio; não afirmar que foram auditados por este verificador.
- A revisão incremental não significa ignorar efeitos indiretos: mudanças em texto de apoio reabrem todos os IDs ligados a ele. Mudança de lei, corte, matéria, fundamentação, alternativa, enunciado ou gabarito exige nova verificação pertinente. Não reabrir questões por mera alteração de formatação ou metadados administrativos.

## 2. Fluxo rápido entre ChatGPT e Claude

| Etapa | Responsável | Entrega |
|---|---|---|
| 1 | IA autora | Edição, fonte no corte, ID estável, comentários A–E, relatório das mudanças e pacote cego. Nova/reescrita ainda não validada fica bloqueada. |
| 2 | Outra IA | Resolver apenas novas ou materialmente alteradas, sem abrir gabarito; registrar resposta antes da comparação. Se só mudou comentário, auditar apenas os comentários e sua coerência com a questão. |
| 3 | IA autora ou integradora | Comparar, resolver divergências, deixar bloqueado o que não for confirmado. Se reescrever após a revisão, a outra IA confere somente a nova redação, não o lote inteiro. |
| 4 | Integradora | Registrar parecer, checar metadados e executar testes direcionados. Publicar as correções da rodada em um único commit após verificar se a branch avançou. |

Enquanto a revisora trabalha em uma rodada, a autora pode preparar outro lote independente, em arquivo/branch separado. Não editar concorrentemente os mesmos IDs ou arquivo. O protocolo permite dividir trabalho; não afirma que ChatGPT e Claude tenham comunicação automática.

## 3. Comandos e pacote gerado

Na raiz de um clone atualizado, execute:

```sh
node ferramentas/teste-auditoria-incremental.cjs
node ferramentas/auditoria-incremental.cjs --base <SHA-validado> --head WORKTREE --saida /tmp/bu-revisao
# Para comparar dois commits: substitua WORKTREE pelo SHA candidato.
```

O script lê a árvore anterior e a candidata. Sem baixar leis, executar JS dos cadernos ou modificar o banco. Produz:

- **REVISAO-CEGA.md**: apenas inéditas e questões com conteúdo/fundamento alterado (inclui texto de apoio), sem gabarito ou comentários. Envie somente este arquivo à revisora antes da resolução.
- **RELATORIO-TECNICO.json**: IDs, tipo de mudança (nova, conteúdo, comentários, liberação, metadados), campos, hash SHA-256 de conteúdo, erros, alertas, fontes modificadas, IDs candidatos à triagem legal e testes pertinentes. Abra após resolver o cego; a IA integradora usa o hash para identificar a versão analisada.

Não enviar os dois arquivos juntos à revisora. Mudança só em comentário dispensa nova prova cega, mas exige avaliação do comentário; se a revisão revelar nova interpretação do enunciado, reclassifique e resolva novamente.

## 4. Liberação segura e rastreável

- O verificador aponta IDs removidos, duplicidades novas, alternativas ou trechos inválidos, gabarito oficial divergente, comentários incompletos, matrizes e distribuição por letra. Questão oficial adaptada precisa de ID distinto e referência ao original. Nenhuma letra oficial é trocada.
- Para inéditas novas/alteradas ou um lote que sai de bloqueado para validado depois desta base, a aprovação deve conter **revisao_cruzada.status = aprovada**, revisor independente de responsavel_redacao, parecer (caminho de Markdown sob auditoria/simulados/), e **hash_conteudo** do relatório técnico correspondente. O parecer deve citar ID, hash, resposta independente, motivação e fontes. Preservar também os metadados que o app já exige. O hash não é um parecer, apenas vincula o parecer à redação; o revisor precisa realmente ler e aprovar.
- Se só mudou redação do comentário, o hash também muda; registrar a respectiva conferência. Se uma questão legal estava pendente, nunca reativar sem nova entrada no histórico, data, fundamento e conferência do corte.
- Legislação: o robô diário existente continua comparando as fontes oficiais e bloqueando pendências do banco. O incremental sinaliza fontes modificadas e possíveis questões atingidas por norma (também nos simulados), mas não decide vigência ou jurisprudência automaticamente. Conferir o dispositivo e a data de vigência no corte do edital; se a fonte oficial não estiver acessível, registrar limitação e manter dúvida pendente. Resolver triagem jurídica antes de liberar IDs atingidos. A ausência de candidato no relatório não garante ausência de impacto.
- A execução termina com erro se detectar quebra estrutural ou liberação indevida. Os testes não substituem análise semântica de plausibilidade, dificuldade, aderência ao edital e unicidade da resposta. Não atualizar regra de teste apenas para esconder regressões.

## 5. Automação, testes direcionados e publicação

O workflow "Auditoria incremental de questões" roda em alterações relevantes de push/PR, ou manualmente com SHA-base, gera artefato revisao-incremental por sete dias e roda os testes dos módulos alterados. Se a base anterior estiver bloqueada e a candidata for liberada, o teste exige parecer vinculado mesmo sem alteração de conteúdo.

- Dados de um caderno: teste desse caderno, matriz, gabarito, comentários e bloqueio. Se a rodada deixa intencionalmente um caderno bloqueado, adapte os testes para testar justamente esse bloqueio documentado; não enfraqueça a trava. O restante do lote permanece intacto.
- Motor do app/HTML ou cache: testes de regressão dos preditivos, sintaxe e teste de interface, de preferência no navegador. Alterações que não afetam interface não exigem reabrir toda a tela.
- Banco/lei: auditoria sem rede em cópia descartável + revisão normativa oficial dos IDs sinalizados. O robô diário permanece inalterado.
- Docs isolados, sem mudança de dados/código: não repetir revisão cega nem testes de conteúdo.
- Antes da publicação, confira a ponta da branch; se avançou, refaça a comparação com a base pertinente sem sobrescrever trabalho alheio. Envie um único commit por rodada, com descrição em português e resumo de novas, alteradas, pendentes, testes e limitações.

A automação é somente leitura em GitHub Actions, sem autorizar liberação por conta própria. Ela sinaliza falhas (e permite usar o check como condição de PR se o dono decidir); neste protocolo não são modificadas permissões, proteção de branch nem configuração do app. A publicação em main só deve ocorrer depois das conferências necessárias. Se um check falhar após push, corrigir/bloquear imediatamente.

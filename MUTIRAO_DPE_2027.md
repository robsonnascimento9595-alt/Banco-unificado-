# Mutirão DPE-AM 2027 — acompanhamento

Atualizado em 29/12/2026 pelo Claude. Corte legislativo: 30/10/2026. Leia antes: `AGENTS.md`, `PROTOCOLO-QUESTOES-DPE-AM-2027.md` e `auditoria/METODO-EXAMINADOR-FCC.md`.

## Concluído e verificado

| Entrega | Quantidade | Onde fica no app |
|---|---:|---|
| Questões inéditas comentadas | 282 | Simulados → Treinos por bloco do cronograma |
| Questões reais da FCC já do banco, reunidas nesses treinos | 23 | os mesmos treinos |
| Artigos com resumo e pegadinhas, a maioria com quadro | 63 | Lei Seca → artigo → botão Opções |
| Seção nova na aula de Planejamento | 1 | "Como identificar a função: ação × finalidade" |
| Matriz de cobertura do edital | 50 tópicos | `MATRIZ-COBERTURA.md` |

### Inéditas por disciplina

| Disciplina | Quantidade | Lotes |
|---|---:|---|
| Administração | 61 | podc-avancado (22), ciclo2-blocos-2-1-2-2 (22), gestao-dificil-1 (17) |
| Legislação da Defensoria | 76 | ciclo2-blocos-2-3-2-7 (42), legislacao-dpe-2 (18), reforco-matriz-2 (16) |
| Direito Administrativo | 41 | adm-dificil-1 (23), legislacao-dpe-2 (3, PPP), reforco-matriz-1 (8), reforco-matriz-2 (7) |
| Direito Constitucional | 36 | const-dificil-1 (21), reforco-matriz-1 (15) |
| Conhecimentos Jurídicos e Institucionais | 18 | ciclo2-blocos-2-8-2-10 (15), reforco-matriz-2 (3) |
| Língua Portuguesa | 50 | portugues-1 (33), portugues-2 (17), com três textos originais |
| **Total** | **282** | |

Antes do mutirão: 739 registros em `dados/banco.json` (não alterado), 480 inéditas em 8 simulados, 59 inéditas nos treinos do Ciclo 1 e 306 avulsas.

### Auditoria dos 360 itens

Já estava encerrada em 26/12/2026 e foi só confirmada: 353 itens aprovados pelo Claude e as 7 redações reescritas aprovadas pelo ChatGPT (`auditoria/simulados/PARECER-CHATGPT-LIBERACAO-03-08.md`). Os 6 cadernos estão liberados. Não foi refeita. Os 66 comentários reescritos não foram relidos um a um nesta rodada.

### Simulados preditivos

Os 5 pedidos não foram criados porque já existem 8 cadernos inéditos de 60 questões, liberados. As questões dos treinos novos não repetem as dos cadernos.

## Implementado e revisado

- As 282 inéditas passaram por resolução cega de uma segunda instância do Claude: 280 letras iguais na primeira tentativa e 2 confirmadas depois com o texto da lei (`auditoria/simulados/PARECER-INTERNO-LOTES-2026-12-29.md`). **Revisão cruzada concluída em 30/12/2026**; confira tabela de acompanhamento abaixo.
- As 59 inéditas do Ciclo 1 foram revisadas; pareceres por ID nos quatro lotes.

## Próximas tarefas, em ordem

1. Tópicos em vermelho na `MATRIZ-COBERTURA.md`: reforçados com oito revisões rápidas na Lei Seca, sem contar como novas questões. Para atingir dez questões por tópico, faltam uma de CE-AM, duas de EC 45 e cinco de EC 80, com origem e revisão cruzada comprovadas.
2. **Concluído em 30/12/2026:** quadros da CF (arts. 5º, 37 e 165 a 169) e da Lei 14.133 (arts. 74, 75 e 106 a 111). Acrescentados quadros às ECs 45 e 80 e ampliados os de CE-AM. Corrigida a presença indevida do inciso XLVI-A do art. 5º na camada de prova, inclusive aula temática. [Relatório de corte e verificações](auditoria/REVISAO-CORTE-2026-12-30.md).

## Como continuar a produção

1. Escreva `ferramentas/lotes/<id>.txt` no formato de `ferramentas/lotes/README.md` e registre o lote em `ferramentas/lotes/lotes.json`.
2. Rode `node ferramentas/gerar-lote.cjs <id>`. Ele recusa questão incompleta, destaque inexistente e correta longa demais, e gera o `.js` e os dois Markdown.
   Questão com texto de apoio: linha `X: t1` e o texto em `ferramentas/lotes/<id>.textos.json`.
3. Inclua o script em `index.html` e em `lei-offline.js` (duas listas) e o item em `BU_TREINO_BLOCOS`. Se o lote não pertencer a um bloco da trilha, use um nome `avulso-…` em `blocos`; lista vazia quebra a trilha.
4. Ao mudar um lote publicado, aumente o `?v=` nos dois arquivos. Não reordene nem apague questões: o ID segue a posição.
5. Rode `node ferramentas/teste-treino-blocos.cjs`.

## Testes

- 15 de 19 testes do repositório passam, entre eles treinos, preditivos, plano diário, layout e vídeos.
- 4 já falhavam antes do mutirão e continuam falhando: `teste-aula-tematica` (procura um trecho de código que mudou), `teste-caderno-video` (p2-direcao: lousa incompleta), `teste-navegacao-tematica` e `teste-pos-simulado` (causa não apurada). Não foram alterados porque o caderno de vídeo está em edição por outro trabalho.
- Navegador real, telas de celular e tablet: os treinos abrem, corrigem e mostram a explicação, sem erro de JavaScript. Não foi testado em aparelho físico.

## Não feito nesta rodada

- **Questões oficiais novas:** nenhuma importada. O protocolo exige caderno e gabarito conferidos e permissão de republicação.
- **Pesquisa ampla de provas FCC 2025 e 2026:** foi usado o acervo que já está no banco.
- **Funcionalidades:** nenhuma foi alterada, só acrescentada a lista de treinos em Simulados. Sincronização entre aparelhos, prints e gestos de vídeo não foram testados.
- **Desempenho individual:** fica no aparelho do Robson, fora do repositório. As prioridades vieram do que ele declarou.
- **Videoaulas:** sem transcrição disponível; nada foi produzido a partir delas.

## Fontes consultadas

- Textos do corte em `dados/lei-seca.json` e `dados/fontes/`: CF, LC 80/1994, LC-AM 01/1990, Leis-AM 4.077/2014 e 1.762/1986, Constituição do AM, EC 45/2004, EC 80/2014, Leis 14.133/2021, 11.079/2004 e 8.987/1995.
- Planalto: Leis 13.146/2015 e 12.288/2010 (resumo da página, não o texto literal).
- STF: ADO 26, ADI 4.275, RE 670.422 e RE 591.874 (Tema 130).

## Ponto de atenção para as duas IAs

A nomeação do Subdefensor muda conforme a lei: na LC 80, art. 99, § 1º, é o Defensor Público-Geral; na LC-AM 01/1990, art. 8º, § 2º, é o Governador, por indicação do DPG. A questão precisa citar a lei.

## Copiar erros para uma IA (29/12/2026, pedido do Robson)

- `buIaCard()` aparece no Mapa e no Resultado de qualquer bloco ou simulado corrigido; `buIaErrosCiclo(i)` junta os erros de todos os blocos do ciclo (botão dentro de cada ciclo, em "Meus ciclos e retomada da trilha").
- O texto leva o pedido pronto (`BU_IA_PEDIDO`), textos de apoio, enunciado, alternativa certa e a marcada. Não leva o que foi riscado. Só lê o progresso, não grava nada.

## Revisão cruzada ChatGPT — andamento (29/12/2026)

| Lote | Revisadas | Corrigidas | Pendentes | Parecer |
|---|---:|---:|---:|---|
| podc-avancado | 22 | 7 | 0 | [Parecer](auditoria/simulados/podc-avancado/PARECER-CHATGPT.md) |
| portugues-1 | 33 | 22 | 0 | [Parecer](auditoria/simulados/portugues-1/PARECER-CHATGPT.md) |
| portugues-2 | 17 | 12 | 0 | [Parecer](auditoria/simulados/portugues-2/PARECER-CHATGPT.md) |
| ciclo2-blocos-2-3-2-7 | 42 | 28 | 0 | [Parecer](auditoria/simulados/ciclo2-blocos-2-3-2-7/PARECER-CHATGPT.md) |
| legislacao-dpe-2 | 21 | 15 | 0 | [Parecer](auditoria/simulados/legislacao-dpe-2/PARECER-CHATGPT.md) |
| gestao-dificil-1 | 17 | 14 | 0 | [Parecer](auditoria/simulados/gestao-dificil-1/PARECER-CHATGPT.md) |
| ciclo2-blocos-2-1-2-2 | 22 | 14 | 0 | [Parecer](auditoria/simulados/ciclo2-blocos-2-1-2-2/PARECER-CHATGPT.md) |
| adm-dificil-1 | 23 | 22 | 0 | [Parecer](auditoria/simulados/adm-dificil-1/PARECER-CHATGPT.md) |
| const-dificil-1 | 21 | 19 | 0 | [Parecer](auditoria/simulados/const-dificil-1/PARECER-CHATGPT.md) |
| ciclo2-blocos-2-8-2-10 | 15 | 13 | 0 | [Parecer](auditoria/simulados/ciclo2-blocos-2-8-2-10/PARECER-CHATGPT.md) |
| reforco-matriz-1 | 23 | 21 | 0 | [Parecer](auditoria/simulados/reforco-matriz-1/PARECER-CHATGPT.md) |
| reforco-matriz-2 | 26 | 26 | 0 | [Parecer](auditoria/simulados/reforco-matriz-2/PARECER-CHATGPT.md) |

Mutirão: 282/282 revisadas, 213 corrigidas, 0 pendentes, 12 lotes com parecer. Ciclo 1: 59/59 revisadas, 44 corrigidas, 0 pendentes; pareceres nos quatro diretórios ciclo1-* em auditoria/simulados/. Preservados os IDs, a ordem, as letras e o banco oficial.

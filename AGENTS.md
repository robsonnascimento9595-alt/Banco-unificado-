# Instruções para IAs que editam este repositório (ChatGPT/Codex, Claude e outras)

Este repositório é o **Banco Unificado FCC**, o app de estudos do Robson para concursos (foco: Manausprev 2026, cargo 12, banca FCC). O dono tem a palavra final. Você tem liberdade para editar qualquer arquivo quando ele pedir, mas siga as regras abaixo, que são dele.

## Regras do dono (não quebre)

1. **Visual preservado:** laranja suave (#e8935c, cabeçalho #eda06e→#c66f3b), papel creme (#f6efe4) e verde só para acerto, com o mascote original (`mascote.webp` e `avatar.webp`). Não troque o mascote por emoji, outro personagem ou outra imagem. (O Robson trocou o verde-oliva/dourado pelo laranja em 12/12/2026.)
1b. **Letra de leitura:** enunciados, alternativas, textos de apoio, explicações, Lei Seca e cadernos usam Atkinson Hyperlegible Next (fonte local, com contraste de caracteres), com entrelinha existente e tamanho ajustável; menus e botões continuam em Nunito Sans. A opção de anotação serifada mantém Literata.
2. **Nenhum recurso existente pode ser removido, alterado ou substituído sem autorização expressa do Robson.** Se o pedido dele exigir isso, faça só o que ele pediu e diga o que mudou.
3. **Banco oficial: só questões de provas reais de bancas.** É proibido inserir questões inventadas em `dados/banco.json` ou atribuí-las à FCC. A elaboração de simulados autorais é permitida exclusivamente em coleções separadas, conforme o protocolo de revisão cruzada; não invente jurisprudência nem fontes.
4. **Lei atualizada:** questões com legislação desatualizada ficam bloqueadas (`status_legislativo` = `desatualizada` ou `alterada_por_lei`). As que estão `pendente_revisao` ficam fora dos simulados até alguém validar.
5. **Não apresente como funcionando um recurso que não funciona.**
6. **O progresso do aluno fica no aparelho** (localStorage, prefixo `bu3-`). Não mude as chaves nem apague esses dados.

## Protocolo permanente de trabalho ágil (26/12/2026)

Por determinação do Robson, seguir [PROTOCOLO-AGIL-AUDITORIA.md](PROTOCOLO-AGIL-AUDITORIA.md) em toda manutenção de questões/simulados. Começar pelo diff com a última versão validada. Executar `node ferramentas/auditoria-incremental.cjs --base <SHA-validado> --head WORKTREE --saida /tmp/bu-revisao` para gerar o caderno cego incremental e o relatório técnico. Enviar **só o caderno cego** antes da resolução; revisar comentários isoladamente quando só eles mudarem. Revisão cruzada, unicidade, rastreio do hash e corte legislativo continuam obrigatórios. Não reabrir itens inalterados, salvo impacto de lei/texto de apoio ou evidência nova. Dividir lotes independentes entre Claude e ChatGPT, sem editar os mesmos IDs ao mesmo tempo. Rodar apenas os testes afetados, registrar parecer por ID e publicar cada rodada num commit único depois de confirmar a ponta do repositório. A automação sinaliza problemas, mas não valida conteúdo nem libera por conta própria.

## Simulados — armazenamento obrigatório (determinação do dono em 20/12/2026)

- Todo simulado elaborado para o projeto, por ChatGPT, Claude ou outra IA, deve ser salvo no repositório e integrado à seção **Simulados** do Banco Unificado, não apenas entregue por chat, PDF ou arquivo avulso. Vale para simulados completos, parciais, preditivos e de revisão.
- Para inéditas, manter caderno, gabarito fundamentado e parecer em pasta própria sob `auditoria/simulados/`, com dados em `dados/simulados/` e IDs estáveis; usar o motor de resolução existente (selecionar e confirmar, excluir alternativas, anotações, explicações, professora onde disponível e retomada do progresso). Seguir o exemplo do Caderno 01 e o `PROTOCOLO-QUESTOES-DPE-AM-2027.md`.
- Publicar desde a elaboração com indicação de auditoria pendente, sem permitir resolução das inéditas ainda não validadas. Liberar somente após revisão cruzada real e documentada, correção das divergências e verificação dos requisitos do app. Não alegar auditoria do Claude sem parecer efetivamente recebido.
- Separar créditos, IDs e métricas de questões oficiais e autorais, ocultar gabarito até a confirmação e preservar os simulados anteriores e o histórico de respostas. Usar questões oficiais elegíveis quando o simulado for composto por questões reais, sem duplicá-las no banco.
- Concluir a tarefa verificando a integração e publicação, informando o caminho no app, o estado da revisão e eventuais limitações. Se não houver acesso ao repositório, indicar claramente que a integração está pendente e não dizer que foi salva.

## Método permanente de examinador FCC (20/12/2026)

- Antes de elaborar ou revisar qualquer simulado inédito, ler e aplicar [auditoria/METODO-EXAMINADOR-FCC.md](auditoria/METODO-EXAMINADOR-FCC.md), com base no padrão das provas reais DPE-AM de 2022 e 2023. Priorizar lei seca/comandos incompletos, conceitos clássicos, alternativas compactas, distratores de troca única e poucas questões I–III de três itens.
- Abrir o texto oficial no corte do edital antes de escrever; rastrear leis posteriores a 2025 e não confundir redação atual com redação de prova. Cobrir as cinco normas de Legislação da Defensoria ao longo dos cadernos; não limitar a LC 80.
- Além do teto de 20% de corretas mais longas (incluindo empate) do protocolo, impedir que uma correta seja pelo menos 8% mais longa que a segunda maior. Usar 12 respostas por letra, sem inventar padrões previsíveis. Provar por teste e revisar semanticamente cada distrator. Registrar autoria, revisão e correções; integrar ao `BU_PREDITIVOS` e manter bloqueio até revisão cruzada real.

## Estrutura

- `index.html`: o app inteiro (HTML, CSS e JS num arquivo só).
- `dados/banco.json`: o banco de questões.
- `pag/<PROVA>_<ANO>-NN.webp`: imagens das páginas dos cadernos originais.
- `mascote.webp`, `avatar.webp`: o mascote.

## Formato de `dados/banco.json`

Topo: `versao`, `gerado`, `provas`, `textos`, `questoes`, `relatorio`.

Cada questão tem os campos:

| Campo | O que é |
|---|---|
| `id` | identificador fixo. **Nunca mude.** |
| `prova`, `num` | prova e número da questão. **Nunca mude.** |
| `e` | enunciado |
| `o` | lista com 5 alternativas (A–E) |
| `a` | índice da correta (0 = A … 4 = E); `null` só se anulada |
| `gabarito_original` | letra do gabarito oficial. **Nunca mude.** |
| `m`, `t` | matéria e assunto |
| `txt` | id do texto de apoio em `textos` |
| `x` | 5 comentários, um por alternativa. Na correta: justificativa com a lei/artigo. Nas erradas: onde está o erro. |
| `err` | 5 trechos: a palavra ou expressão exata da alternativa onde está o erro (`""` na correta; `"*"` em cálculo) |
| `s` | "💡 Me explique simples" em HTML simples (`b`, `i`, `br`, `p`, `ul`, `li`, `table`…) |
| `status_legislativo` | `atualizada`, `desatualizada`, `alterada_por_lei`, `nao_se_aplica` ou `pendente_revisao` |
| `fundamentacao_legal`, `fonte_oficial`, `data_ultima_revisao` | revisão da lei (data `AAAA-MM-DD`; link só de fonte oficial) |
| `historico_revisoes` | lista de `{data, autor, campos, resumo}`. Acrescente uma entrada a cada mudança. |
| `seg`, `pg` | recorte da questão na imagem da página (não mexa) |

**Ao mudar o banco, suba `versao` em 1** e atualize `gerado`. O app troca o banco inteiro na versão nova e mantém o progresso do aluno.

## Como o Robson gosta das explicações

- Linguagem do dia a dia, com exemplo prático, curto e direto.
- **Cálculo e raciocínio lógico:** passos curtos que dá para fazer de cabeça, sem fórmulas abstratas (nada de "k", "2k−1"). Avise a pegadinha e teste num caso pequeno.
- **Sequências:** método da escadinha (número anterior → quanto avança → posição acumulada).
- **Português:** tabela-macete (Regra | Gatilho | Exemplo | Armadilha) e uma "Regra de ouro" no fim.
- **Questão com mais de uma situação:** um ponto para cada, com o assunto em negrito.
- **Exceção ou novidade de outra norma:** diga a norma e o dispositivo exatos e o que muda na resposta.
- **Improbidade:** Lei 8.429/1992 vigente e STF atualizado (ADIs 7.156 e 7.236, de 2026).

## Metodologia da professora — aula temática (20/12/2026)

- Robson aprovou usar como referência a metodologia didática de Herbert Almeida (perguntas introdutórias, exemplos concretos, comparações, sínteses, macetes), com a voz feminina e explicações próprias do Banco Unificado, sem copiar falas.
- Piloto no bloco **Organização do Estado (CF, arts. 18–33)**: uma aula única por grandes temas, sem leitura artigo por artigo. Priorizar diferenças entre competências, regras e exceções cobradas em concursos FCC, com base no texto de prova e nos dados reais do acervo. Nunca garantir o que cairá nem inventar incidência.
- Manter leitura literal como consulta opcional, lousa, dúvidas, pausa, retomada temática e progresso anterior; a prática usa a bateria do bloco já existente, preservando as questões e o fluxo de diagnóstico/fixação quando ativo. Robson aprovou a extensão para todos os blocos em 21/12/2026. Use o motor único e os módulos independentes de aula temática em dados/aulas-tematicas/; carregue apenas o bloco escolhido.
- Para adicionar ou revisar blocos, atualize ferramentas/roteiros-tematicos.txt e execute node ferramentas/gerar-aulas-tematicas.cjs; a geração valida cobertura dos dispositivos no acervo de prova. Execute também os testes de aula temática e interface. Não confunda roteiro de apoio com parecer jurídico independente.
- Ao concluir teoria, fazer síntese breve e encaminhar às questões; aprofundar a partir dos erros, sem afirmar domínio só por ouvir a aula.

## Aulas escritas (25/12/2026)

- Teoria completa como alternativa à videoaula. **Concluir pela leitura vale igual a concluir pelo vídeo**: as duas gravam `bu3-vtrilhaDone` (`1` = vídeo, `'leitura'` = leitura). Não crie outro progresso paralelo.
- Texto em `dados/aulas-escritas/<id>.md`; o `<id>` é o da etapa em `videos.json` (trilha principal). Metadados (edital, questões, materiais, referências) em `catalogo.json`.
- Prioridade de estudo (26/12/2026): em cada seção substantiva, use `!p alta`, `!p media` ou `!p baixa` logo após o título. Use `!m` imediatamente antes do trecho original que merece memorização (regra, tabela, lista ou macete), sem reescrever o parágrafo. Classificação didática conforme o edital, importância conceitual e questões reais já documentadas; nunca garantir cobrança ou inventar incidência. Não confundir apoio com matéria obrigatória.
- Sintaxe: `## Seção`; `!s` (explicar simples) e `!l` (explicar para leigo) logo abaixo; tabelas com `|`; caixas `>ex`, `>fcc`, `>peg`, `>mnem`, `>dout`, `>lei`, `>comp` (complementar), `>nc` (NÃO CONFIRMADO).
- Depois de editar: suba `versao` no catálogo, rode `node ferramentas/aulas-escritas.cjs` (valida e gera `indice.js`) e aumente o `?v=` de `indice.js` em `index.html` e `lei-offline.js`.
- Mudar um parágrafo apaga só as marcas de caneta e marca-texto daquele parágrafo. Evite reescrever texto sem necessidade.
- Só use `>fcc` para o que está em questão real do banco. Confira a vigência das leis na fonte oficial (corte 30/10/2026).
- Pedido do Robson (25/12/2026): **só teoria, e só dos assuntos sem lei para estudar**. Feito: Administração (11) e Direito Administrativo (atos, organização, serviços públicos, controle). Português: interpretação (bloco ptint). **Próximos:** Português (morfossintaxe, verbos, pontuação/crase, coesão) e Jurídicos (direito antidiscriminatório, inclusão).

## Vídeos do YouTube (`dados/videos.json`)

A página **Vídeos** (cartão na tela inicial) lê `dados/videos.json`. Para incluir um vídeo, acrescente um item na lista `videos`:

```json
{
  "id": "dQw4w9WgXcQ",
  "titulo": "Crase: quando usar",
  "canal": "Nome do canal",
  "materia": "Língua Portuguesa",
  "assunto": "Crase",
  "duracao": "12:30",
  "obs": "Opcional: por que vale assistir ou de que minuto a que minuto ver"
}
```

- `id` = os 11 caracteres depois de `v=` no link do YouTube (ou depois de `youtu.be/`). O app ignora ids inválidos.
- Use os mesmos nomes de matéria do banco (`m` das questões), para o filtro juntar certo.
- Só inclua vídeos que existem e que você conferiu (título e canal reais). Não invente id.
- Prefira aulas curtas, focadas no que a FCC cobra, e conteúdo com a lei atualizada.
- Mantenha o JSON válido: `python3 -m json.tool dados/videos.json > /dev/null`.

## Lei seca esquematizada (`dados/lei-seca.json`)

O leitor de Lei Seca abre no modo **Esquematizado**: o texto literal de cada artigo aparece organizado, com o caput em destaque, incisos em tópicos e palavras-chave e prazos em negrito. O texto em `texto` é **literal** e não pode ser resumido nem alterado.

Cada artigo (`normas[].prova[]`) aceita três campos opcionais, mostrados abaixo do texto:

```json
"funcao": "Uma frase dizendo para que serve o artigo",
"quadro": [["Tema", "Regra"], ["Mandato do Defensor-Geral", "2 anos, permitida uma recondução"]],
"pegadinhas": ["A FCC troca 'uma recondução' por 'reconduções ilimitadas'."]
```

- Só escreva o que está no texto da lei vigente (doutrina, só deixando claro que não é texto legal).
- Pegadinhas: o que a FCC costuma trocar (prazo, competência, "exceto", "privativamente").
- Mantenha o JSON válido.

## Antes de terminar uma mudança

1. Confira se `dados/banco.json` continua sendo JSON válido: `python3 -m json.tool dados/banco.json > /dev/null`.
2. Confira se continuam valendo: 5 alternativas por questão, mesmos `id`, nenhum `gabarito_original` alterado.
3. Abra `index.html` num servidor local (`python3 -m http.server`) e veja se carrega sem erro no console.
4. No commit, descreva em português o que mudou.

## Recursos que só funcionam dentro do Claude

O app também está publicado no Claude. Lá ele usa `window.claude.use(...)` para sincronizar na nuvem, ditado e leitura em voz alta. No GitHub Pages esses recursos respondem `null` e ficam escondidos. Isso é esperado, não é erro: não remova esse código.

## 🤖 Robô de auditoria diária (GitHub Actions)
- Arquivos: `.github/workflows/auditoria.yml`, `ferramentas/auditoria.mjs`, `ferramentas/fontes.json`.
- Todo dia baixa o texto oficial das leis (`fontes.json` + fontes do `dados/lei-seca.json`) para `dados/fontes/*.txt`, compara com o dia anterior e, se um artigo mudou, marca como `pendente_revisao` as questões cuja `fundamentacao_legal` cita aquela lei.
- Também confere erros das IAs: gabarito × gabarito oficial, alternativas iguais/vazias, OCR, trecho riscado inexistente, "Correta" na alternativa errada, recursos protegidos removidos, sintaxe do app.
- Resultado: `AUDITORIA.md`, `dados/auditoria.json` (aparece na página Avisos) e uma issue no GitHub quando há erro.
- **Antes de mexer no banco, leia `AUDITORIA.md` e corrija os 🔴.** Para ler lei, use `dados/fontes/<id>.txt` (texto oficial do dia), não a memória.
- Ao criar recurso novo que deve ser protegido, acrescente um texto único dele em `recursos` no `fontes.json`.


## Checagem pré-entrega de simulados (20/12/2026)
Siga a seção **Checagem obrigatória de qualidade pré-entrega** em `PROTOCOLO-QUESTOES-DPE-AM-2027.md` para todo simulado, quiz ou questão inédita. Exigir comentários A–E, destaques exatos, fontes e corte, cobertura, distratores equilibrados, teste de comprimento ≤20% e parecer cruzado real. Nunca marcar aprovação final sem validação independente da versão final.

## Macetes na correção — determinação de Robson (29/12/2026)

- Depois da confirmação e somente quando o gabarito puder ser exibido, mostrar na alternativa correta **Macete para não errar na prova**: associação curta, sonora, visual ou verbal, seguida da regra aplicável. Exemplo aprovado: **OA = O AR vem de fora** (oportunidades e ameaças externas); **FF = Ficam Fechadas dentro de casa** (forças e fraquezas internas).
- Cada conceito confundível recebe bloco próprio, separado por linha tracejada. Mostre o macete mesmo quando o aluno acerta. Nada de forçar trocadilho ou transformar pista em regra absoluta. Se não houver mnemônico confiável, oferecer uma técnica de resolução identificada como tal e manter macete específico pendente.
- Aplicar a todas as disciplinas, questões oficiais, treinos e simulados pelo motor compartilhado em `macetes-prova.js`; não alterar gabarito, enunciado, status legislativo, identificação, revisão, histórico nem sincronização. Para novo macete, conferir pertinência ao comando, conceitos, fundamento e corte; preferir exemplos que ajudem a resolver outra questão. Não atribuir os macetes à FCC.
- O padrão visual é universal, mas a cobertura de associações específicas deve ser medida e ampliada; não declarar revisão individual dos itens apenas por existir o componente. Executar `node ferramentas/teste-macetes-prova.cjs`.

## Apresentação compacta da correção (29/12/2026)

- Robson aprovou uma única correção principal dentro da alternativa correta, sem caixas repetidas. Mostrar o fundamento objetivo e os macetes específicos, com linha tracejada entre conceitos confundíveis; manter fundamentos longos e comentários complementares recolhidos para consulta sob demanda.
- Quando não houver associação específica, mostrar somente o fundamento disponível, sem preencher a tela com técnicas genéricas. Não inventar mnemônicos nem duplicar a resolução na alternativa errada; manter o comentário de erro específico quando disponível. O conteúdo completo permanece consultável, e a regra de ocultar o gabarito até a confirmação continua válida.


## Correção enxuta — determinação de Robson (01/01/2027)

- Em toda questão com correção liberada, inclusive acertos, mostrar sob o enunciado **O que a banca quer?** seguido de uma única frase que identifique o comando e o conhecimento realmente exigido. Em simulados com correção ao final, manter o campo oculto até o encerramento. Não exibir para questões anuladas ou com correção legislativa bloqueada.
- Na alternativa correta, usar **Por quê?** com fundamento curto disponível e **Macete:** quando houver associação específica pertinente. Manter os fundamentos, macetes comparativos e comentários longos completos recolhidos; não inventar respostas, fundamento ou macete para preencher a tela.
- O motor compartilhado em `macetes-prova.js` calcula intenções didáticas localmente com o assunto e o enunciado; os objetivos editoriais por ID têm precedência. Ao cadastrar questões novas, preferir uma frase explícita no campo opcional `objetivo` (até 160 caracteres), sem antecipar a letra do gabarito. Não atribuir suposições a examinadores nem usar a classificação automática como prova de revisão individual.
- Conferir o resultado em `node ferramentas/teste-macetes-prova.cjs`, incluindo cobertura, ocultação e imutabilidade dos dados; rode também `node ferramentas/teste-correcao-enxuta.cjs` para testar a renderização de acerto, erro e correção ao final. Preserve todo progresso, gabarito, revisão cruzada e corte legislativo.

- Ajuste visual aprovado em 01/01/2027: após responder, manter a letra alinhada à primeira linha do texto da alternativa. O fundamento, status e macetes ficam em bloco neutro separado (irmão da alternativa, fora da área clicável), sem alterar respostas ao interagir com os comentários.

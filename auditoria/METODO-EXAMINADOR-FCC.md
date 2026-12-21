# Método do examinador FCC — como elaborar questões para a DPE-AM

Escrito pelo Claude em 20/12/2026 para orientar qualquer IA que elabore questões inéditas para o Banco Unificado. A base são as provas reais da FCC para Assistente Técnico Administrativo da DPE-AM (agosto/2022 e outubro/2023) que estão em `dados/banco.json`. Os números abaixo foram medidos por script nessas provas, não estimados.

## 1. Como a FCC realmente pergunta na DPE-AM (o que os dados mostram)

| Traço | DPE-AM 2023 | DPE-AM ago/2022 | Consequência para quem elabora |
|---|---:|---:|---|
| Enunciado que termina sem ponto (a alternativa completa a frase) | 46 de 60 | 47 de 60 | A frase de comando é **incompleta**: "…denomina-se", "…compete ao", "…é vedado instituir". |
| Questões "considere I, II, III" | 0 | 3 | Usar **pouco** (0 a 3 por caderno) e sempre com **3 itens**, não 4. |
| Caso concreto com nome ou "Suponha que" | 1 | 6 | Usar alguns (Mauro, Carina, "Suponha que…"), mas a maioria é conceito ou lei seca. |
| "NÃO / EXCETO / VEDADA" em maiúsculas | 1 | 2 | Raro. Quando usar, sempre em MAIÚSCULAS. |
| Tamanho mediano da alternativa | 26 caracteres | 29 caracteres | Alternativas **curtas**: muitas vezes uma palavra ou um nome ("da presunção de inocência.", "à Corregedoria Geral."). |
| Correta é a mais longa | 23 de 60 | 11 de 60 | Varia. Não deixe a correta ser a única "completa" ou com ressalva. |
| Gabarito | 11 a 15 por letra | 11 a 14 por letra | Distribuir quase igual: **12 por letra** num caderno de 60. |

**Conclusão:** a FCC da DPE-AM cobra **texto literal de lei e conceito clássico**, com alternativas curtas que trocam **uma peça** (prazo, órgão, número, nome do instituto). A dificuldade vem da troca fina, não de enunciados longos.

## 2. Matriz do caderno (edital 01/2026)

- **Oficial (edital):** 12 Português, 4 Legislação da Defensoria, 4 Conhecimentos Jurídicos e Institucionais, 40 específicas, 3 h.
- **Estimativa (variar entre cadernos):** 13/16/11 ou 13/17/10 para Administrativo/Constitucional/Administração. Diga sempre que é estimativa.
- **Legislação da Defensoria:** espalhe pelas normas do edital: LC 80/1994, LC-AM 01/1990, Lei-AM 4.077/2014, **Lei-AM 1.762/1986**, **Constituição do AM**. Não repita só a LC 80.

## 3. As 7 técnicas de distrator que a FCC usa

Cada alternativa errada precisa ter **um erro só**, plausível para quem estudou pela metade.

| # | Técnica | Exemplo real ou do Caderno 02 |
|---|---|---|
| 1 | **Trocar o número** (prazo, idade, percentual) | posse em 30 dias → "quinze dias"; iniciativa popular 1% / 5 Estados / 0,3% → "três Estados" |
| 2 | **Trocar o órgão ou a autoridade** | Corregedoria → Conselho Superior / Subdefensor / DPG; DPG nomeia → "Governador" |
| 3 | **Trocar o instituto vizinho** (o "primo" do correto) | fase de habilitação × adjudicatória × homologatória; progressão horizontal × vertical; LDO × LOA × PPA |
| 4 | **Puxar a regra de outro inciso ou artigo** | racismo (XLII: imprescritível) × hediondos (XLIII: sem graça ou anistia) |
| 5 | **Trocar a exceção** ("salvo lei" → "salvo decreto"; "salvo má-fé" → "ainda que comprovada má-fé") | art. 170, p.u.; Lei 9.784, art. 54 |
| 6 | **Trocar a categoria** (fundamento × objetivo × princípio de relações internacionais; garantia do membro × princípio da instituição) | asilo político (art. 4º) × dignidade (art. 1º) |
| 7 | **Usar a lei velha** (só se a nova mudou) | contrato contínuo 60 meses (Lei 8.666) × 5 + 10 anos (Lei 14.133) |

**Proibido:** distrator absurdo que ninguém marcaria ("pode ser exercido com o uso de violência"), palavra absoluta óbvia só para entregar o erro, e duas alternativas que podem estar certas.

## 4. Passo a passo para elaborar uma questão

1. **Escolha o dispositivo** no edital e **abra o texto oficial** (`dados/fontes/<lei>.txt` ou `dados/lei-seca.json`, campo `prova`, que traz a redação de 30/10/2026). Nunca confie na memória.
2. **Confira se mudou** depois de 2025 (EC 138/2025, EC 141/2026, Lei-AM 8.345/2026, LC-AM 288/2026 etc.). Se mudou, a questão deve cobrar o texto novo, e o comentário precisa dizer qual norma mudou e o que mudou.
3. **Escreva o comando incompleto** com a fonte: "Nos termos da Lei nº …, …" / "Segundo a Constituição Federal, …".
4. **Escreva a correta** com as palavras da lei (paráfrase mínima).
5. **Faça 4 erradas**, cada uma com uma técnica da tabela 3, mantendo o mesmo tamanho e a mesma estrutura da correta.
6. **Teste de tamanho:** a correta não pode ser visivelmente maior (≥ 8%) que a segunda maior; no lote, no máximo 20% das corretas podem ser as mais longas, inclusive empates.
7. **Teste de dupla resposta:** leia cada errada e pergunte "existe algum dispositivo que a torna certa?" (ex.: "renda básica" é direito no art. 6º, p.u. — não serve como distrator de direitos sociais).
8. **Preencha os campos:** `x` (5 comentários: correta com artigo; erradas dizendo onde está o erro), `err` (trecho exato da alternativa), `s` (macete curto, tabela em Português), `fundamentacao_legal`, `fontes_de_revisao`, `status_legislativo`, `historico_revisoes`.
9. **Equilibre o gabarito** trocando a correta de lugar, salvo em questões com ordem lógica (I–III, números).

## 5. Português (12 questões)

- 1 ou 2 textos **originais** (a FCC usa crônica ou texto literário/jornalístico; não copie texto protegido).
- Tipos que caem na DPE-AM: interpretação (o que o narrador/autor quis dizer), sentido de expressão, referência de pronome, pontuação (justificar a vírgula), transposição de voz, valor de tempo/modo verbal, troca de conectivo mantendo o sentido, concordância ("A correção gramatical se mantém em:"), regência e pronome relativo, crase, colocação pronominal.
- Na interpretação, o melhor distrator é a **opinião que o narrador tinha antes e mudou** (ver Caderno 02, Q01).

## 6. Exemplo comentado (Caderno 02, Q13)

> Segundo a LC 80/1994, é prerrogativa dos membros da Defensoria Pública do Estado receber… intimação pessoal…, contando-se-lhes
> (A) em triplo todos os prazos. — técnica 1 (número)
> (B) em dobro apenas os prazos recursais. — técnica 5 (restringe a regra)
> (C) em quádruplo todos os prazos. — técnica 1
> (D) **em dobro todos os prazos.** — texto do art. 128, I
> (E) em dobro somente os prazos criminais. — técnica 5

Por que funciona: comando incompleto, correta com as palavras da lei, todas as alternativas com o mesmo formato, e cada errada com uma única troca.

## 7. Antes de entregar

- Rode `node ferramentas/teste-preditivo-02.cjs` (ou o teste do caderno) e confira 60 questões, matriz, 12 por letra, `err` e `x` completos.
- Salve em `dados/simulados/` + `auditoria/simulados/<caderno>/` e integre na lista `BU_PREDITIVOS` do `index.html`, trancado até a revisão cruzada.
- Nunca marque `aprovada` ou `validado` sem parecer real da outra IA.

# 🤖 Auditoria diária — 2026-12-17

🔴 2 erros · 🟡 11 alertas · ⚪ 0 avisos

> Feito por robô, sem IA: confere fatos (lei oficial mudou? trecho riscado existe? gabarito bate? recurso sumiu?). Ele NÃO julga se uma explicação está juridicamente certa — isso continua sendo leitura humana/IA.

## ⚖️ Mudou: Constituição Federal
Fonte: https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm

**Linhas novas:**
+ XV - repouso semanal remunerado de 2 (dois) dias, um dos quais preferencialmente aos domingos; (Redação dada pela Emenda Constitucional nº 141, de 2026) (Vigência)

**Linhas que saíram:**
− XV - repouso semanal remunerado, preferencialmente aos domingos; (Vide Emenda Constitucional nº 141, de 2026) (Vigência)

## 🔴 Erros (2)

- **Leis** · `Constituição Federal` — O texto oficial MUDOU (1 linhas novas, 1 saíram). Conferir questões e Lei Seca. Fonte: https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm
- **Leis** · `Constituição Federal` — 91 questão(ões) que citam essa lei foram marcadas como "pendente de revisão" e saíram dos simulados até a conferência.

## 🟡 Alertas (11)

- **Leis** · `LC Federal 80/1994 (fonte da Lei Seca)` — Não consegui baixar (fetch failed). Fonte: https://www2.camara.leg.br/legin/fed/leicom/1994/leicomplementar-80-12-janeiro-1994-363035-normaatualizada-pl.html
- **Leis** · `LC Estadual 01/1990 (fonte da Lei Seca)` — Não consegui baixar (fetch failed). Fonte: https://sapl.al.am.leg.br/norma/796
- **Leis** · `Lei AM 4.077/2014 (fonte da Lei Seca)` — Não consegui baixar (fetch failed). Fonte: https://sapl.al.am.leg.br/norma/8531
- **Leis** · `Lei AM 1.762/1986 (fonte da Lei Seca)` — Não consegui baixar (fetch failed). Fonte: https://sapl.al.am.leg.br/norma/6213
- **Leis** · `Constituição Federal (fonte da Lei Seca)` — Não consegui baixar (fetch failed). Fonte: https://www2.camara.leg.br/atividade-legislativa/legislacao/constituicao1988/arquivos/copy_of_constituicaotextoatualizado_ec-142
- **Leis** · `EC 45/2004 (fonte da Lei Seca)` — Não consegui baixar (fetch failed). Fonte: https://legis.senado.leg.br/norma/540648/publicacao/15713656
- **Leis** · `EC 80/2014 (fonte da Lei Seca)` — Não consegui baixar (fetch failed). Fonte: https://www2.camara.leg.br/legin/fed/emecon/2014/emendaconstitucional-80-4-junho-2014-778857-publicacaooriginal-144316-pl.html
- **Leis** · `Constituição do Amazonas (fonte da Lei Seca)` — Não consegui baixar (fetch failed). Fonte: https://sapl.al.am.leg.br/norma/10048
- **Leis** · `Lei 14.133/2021 (fonte da Lei Seca)` — Não consegui baixar (fetch failed). Fonte: https://www2.camara.leg.br/legin/fed/lei/2021/lei-14133-1-abril-2021-791222-normaatualizada-pl.html
- **Leis** · `Normas complementares (fonte da Lei Seca)` — Não consegui baixar (fetch failed). Fonte: https://transparencia.defensoria.am.def.br/atos-normativos/leis/
- **OCR** · `fcc-trt-6-2025-f06-t005-q30` — enunciado: espaço duplo → ""

## 📋 Comando para as IAs (Claude e ChatGPT)

```
Corrija os itens 🔴 e 🟡 desta AUDITORIA.md no repositório Banco-unificado-, seguindo o AGENTS.md:
1. Antes de mexer: git pull. Se outra IA já corrigiu o item, pule.
2. OCR, alternativas iguais e texto de prova: confira na imagem da prova (pasta pag/, campo "pg" e "seg" da questão) e copie EXATAMENTE o que está lá. Nunca invente nem "melhore" o texto.
3. Lei que mudou: leia a redação nova em dados/fontes/<id>.txt, confira gabarito, correções (CORRECOES_ALTERNATIVAS) e explicações (NOTAS_ALTERNATIVAS). Se continuar certa, volte status_legislativo para "atualizada" e registre em historico_revisoes; se ficou errada, deixe "pendente_revisao" e explique em fundamentacao_legal.
4. Não remova nem troque nenhum recurso, cor ou o mascote.
5. O que não der para confirmar: não altere; anote no fim do commit.
6. Teste (node ferramentas/auditoria.mjs --sem-rede deve ficar sem os itens corrigidos), faça commit e push.
```

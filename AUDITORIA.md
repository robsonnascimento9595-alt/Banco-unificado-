# 🤖 Auditoria diária — 2026-12-15

🔴 3 erros · 🟡 2 alertas · ⚪ 0 avisos

> Feito por robô, sem IA: confere fatos (lei oficial mudou? trecho riscado existe? gabarito bate? recurso sumiu?). Ele NÃO julga se uma explicação está juridicamente certa — isso continua sendo leitura humana/IA.

## ⚖️ Mudou: Constituição Federal
Fonte: https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm

**Linhas novas:**
+ II  serão extintas as contribuições previstas na alínea b do inciso I e no inciso IV do caput do art. 195 e a contribuição para o Programa de Integração Social de que trata o art. 239, todos da Constituição Federal , desde que instituída a contribuição referida no inciso I deste caput ; (Redação dada pela Emenda Constitucional nº 143, de 2026)
+ b) enquadrados nas hipóteses de bens considerados prejudiciais à saúde ou ao meio ambiente para fins de incidência do imposto previsto no inciso VIII do caput do art. 153 da Constituição Federal , nos termos da lei complementar que o instituiu, observado o disposto no inciso II do caput do art. 126-A deste Ato das Disposições Constitucionais Transitórias. (Redação dada pela Emenda Constitucional nº 143, de 2026)
+ I  será cobrado o imposto previsto no inciso VIII do caput do art. 153 da Constituição Federal ; e (Incluído pela Emenda Constitucional nº 143, de 2026)

**Linhas que saíram:**
− II  serão extintas as contribuições previstas na alínea b do inciso I e no inciso IV do caput do art. 195 e a contribuição para o Programa de Integração Social de que trata o art. 239, todos da Constituição Federal, desde que instituída a contribuição referida no inciso I deste caput ; (Redação dada pela Emenda Constitucional nº 143, de 2026)
− b) enquadrados nas hipóteses de bens considerados prejudiciais à saúde ou ao meio ambiente para fins de incidência do imposto previsto no inciso VIII do caput do art. 153 da Constituição Federal, nos termos da lei complementar que o instituiu, observado o disposto no inciso II do caput do art. 126-A deste Ato das Disposições Constitucionais Transitórias . (Redação dada pela Emenda Constitucional nº 143, de 2026)
− I  será cobrado o imposto previsto no inciso VIII do caput do art. 153 da Constituição Federal; e (Incluído pela Emenda Constitucional nº 143, de 2026)

## 🔴 Erros (3)

- **Leis** · `Constituição Federal` — O texto oficial MUDOU (3 linhas novas, 3 saíram). Conferir questões e Lei Seca. Fonte: https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm
- **Leis** · `Constituição Federal` — 91 questão(ões) que citam essa lei foram marcadas como "pendente de revisão" e saíram dos simulados até a conferência.
- **Banco** · `fcc-mpe-se-2026-11-t001-q06` — Duas alternativas iguais (se a prova diferencia por sublinhado/negrito, o destaque se perdeu na digitação).

## 🟡 Alertas (2)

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

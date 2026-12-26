# 🤖 Auditoria diária — 2026-12-26

🔴 0 erros · 🟡 4 alertas · ⚪ 0 avisos

> Feito por robô, sem IA: confere fatos (lei oficial mudou? trecho riscado existe? gabarito bate? recurso sumiu?). Ele NÃO julga se uma explicação está juridicamente certa — isso continua sendo leitura humana/IA.

## 🟡 Alertas (4)

- **Leis** · `LC Estadual 01/1990 (fonte da Lei Seca)` — Não consegui baixar (HTTP 429). Fonte: https://sapl.al.am.leg.br/norma/796
- **Leis** · `Lei AM 4.077/2014 (fonte da Lei Seca)` — Não consegui baixar (HTTP 429). Fonte: https://sapl.al.am.leg.br/norma/8531
- **Leis** · `Lei AM 1.762/1986 (fonte da Lei Seca)` — Não consegui baixar (HTTP 429). Fonte: https://sapl.al.am.leg.br/norma/6213
- **Leis** · `Constituição do Amazonas (fonte da Lei Seca)` — Não consegui baixar (HTTP 429). Fonte: https://sapl.al.am.leg.br/norma/10048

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

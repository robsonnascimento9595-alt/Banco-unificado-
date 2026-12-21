# 🤖 Auditoria diária — 2026-12-21

🔴 0 erros · 🟡 17 alertas · ⚪ 4 avisos

> Feito por robô, sem IA: confere fatos (lei oficial mudou? trecho riscado existe? gabarito bate? recurso sumiu?). Ele NÃO julga se uma explicação está juridicamente certa — isso continua sendo leitura humana/IA.

## 🟡 Alertas (17)

- **OCR** · `fcc-acervo-csv-2018-csv-administrativo-0003-adapt-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-acervo-csv-2018-csv-administrativo-0011-adapt-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-acervo-csv-2018-csv-administrativo-0013-adapt-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-acervo-csv-2018-csv-administrativo-0025-adapt-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-acervo-csv-2018-csv-administrativo-0041-adapt-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-acervo-csv-2018-csv-administrativo-0051-adapt-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-acervo-csv-2018-csv-administrativo-0061-adapt-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-acervo-csv-2018-csv-administrativo-0064-adapt-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-acervo-csv-2018-csv-administrativo-0071-adapt-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-acervo-csv-2017-csv-administrativo-0077-adapt-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-acervo-csv-2017-csv-administrativo-0126-adapt-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-acervo-csv-2017-csv-administrativo-0240-adapt-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-acervo-csv-2017-csv-administrativo-0274-adapt-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-acervo-gran-2022-pdf-0327-adapt-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-acervo-gran-2022-pdf-0392-adapt-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-acervo-csv-2017-csv-constitucional-0265-adapt-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-acervo-gran-2022-pdf-0347-adapt-v1` — enunciado: espaço duplo → ""

## ⚪ Avisos (4)

- **Leis** · `LC Estadual 01/1990 (fonte da Lei Seca)` — Mudança só de formatação da página (nenhum artigo afetado).
- **Leis** · `Lei AM 4.077/2014 (fonte da Lei Seca)` — Mudança só de formatação da página (nenhum artigo afetado).
- **Leis** · `Lei AM 1.762/1986 (fonte da Lei Seca)` — Mudança só de formatação da página (nenhum artigo afetado).
- **Leis** · `Constituição do Amazonas (fonte da Lei Seca)` — Mudança só de formatação da página (nenhum artigo afetado).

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

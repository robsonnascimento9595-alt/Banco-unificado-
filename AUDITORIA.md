# 🤖 Auditoria diária — 2026-12-19

🔴 0 erros · 🟡 12 alertas · ⚪ 0 avisos

> Feito por robô, sem IA: confere fatos (lei oficial mudou? trecho riscado existe? gabarito bate? recurso sumiu?). Ele NÃO julga se uma explicação está juridicamente certa — isso continua sendo leitura humana/IA.

## 🟡 Alertas (12)

- **Leis** · `Constituição Federal (fonte da Lei Seca)` — Não consegui baixar (HTTP 404). Fonte: https://www2.camara.leg.br/atividade-legislativa/legislacao/constituicao1988/arquivos/copy_of_constituicaotextoatualizado_ec-142
- **Leis** · `Normas complementares (fonte da Lei Seca)` — Não consegui baixar (fetch failed). Fonte: https://transparencia.defensoria.am.def.br/atos-normativos/leis/
- **OCR** · `fcc-dpe-am-2022-ago-b-t004-q21-l14133-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-dpe-am-2022-fev-b01-t001-q30-l14133-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-dpe-am-2023-b-t001-q26-l14133-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-dpe-am-2022-ago-b-t004-q60-l14133-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-dpe-am-2022-ago-b-t004-q42-ec131-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-dpe-am-2023-b-t001-q43-ec138-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-dpe-am-2023-b-t001-q35-cf6-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-dpe-am-2023-b-t001-q18-l8429-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-dpe-am-2022-ago-b-t004-q25-l8987-v1` — enunciado: espaço duplo → ""
- **OCR** · `fcc-al-ms-2026-25-t002-q49-l14133-v1` — enunciado: espaço duplo → ""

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

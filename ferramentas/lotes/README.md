# Fonte dos lotes de inéditas
Cada `.txt` gera `dados/simulados/<id>.js` e os Markdown de `auditoria/simulados/<id>/` com `node ferramentas/gerar-lote.cjs <id>`. Edite o `.txt`, nunca o `.js` gerado.
Formato: `# bloco | tema | prioridade | dificuldade`, `E:` enunciado, `+ certa || comentário`, `- errada || trecho do erro || comentário`, `L:` fundamento, `F:` fontes, `T:` pegadinha e técnica, `S:` explicação simples. `O` sozinho numa linha mantém a ordem escrita. Para trocar a letra de uma questão, mude a ordem no `.txt`; IDs seguem a posição, então só acrescente questões no fim.

## Registrar a revisão cruzada
Depois de salvar o parecer real, acrescente ao lote em `lotes.json`:
`"revisao":{"revisor":"ChatGPT","data":"AAAA-MM-DD","parecer":"auditoria/simulados/<id>/PARECER-CHATGPT.md","pendentes":[]}`
Em `pendentes` vão os IDs não aprovados; eles continuam com o aviso de revisão pendente. Rode o gerador: sem o arquivo do parecer ele recusa. O app troca o aviso para revisado sozinho. Só registre parecer efetivamente feito.

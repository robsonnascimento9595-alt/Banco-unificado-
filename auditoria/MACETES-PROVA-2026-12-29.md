# Macetes para não errar na prova — primeira rodada

Base: ab24cea340cd42c6d8c2d5e629eb6949225bf85a. Pedido de Robson: associação visual/sonora, comentário diretamente na alternativa correta, separação tracejada de conceitos. Aplicação pelo motor compartilhado de correção, sem modificar dados das questões, gabaritos, revisões ou histórico.

## Cobertura medida em teste local
- 83 regras associativas por conceito.
- Banco oficial: 739 itens; 470 recebem associação temática, 214 recebem estratégia de resolução explicitamente marcada como pendente de macete específico, 55 foram ocultados por ausência de gabarito válido/anulação ou situação legislativa.
- Soma técnica dos arquivos oficiais, cadernos JS e 306 itens da coleção CF: 1.750 registros testados; 1.005 correspondências temáticas, 690 estratégias, 55 ocultos pelo componente. Este número é inventário de registros, não quantidade de questões liberadas nem auditoria individual. O motor existente continua decidindo quando pode corrigir. Não houve aprovação semântica independente de cada correspondência.
- A seleção de macete usa apenas o comando, tópico e texto da alternativa correta. Nenhuma regra garante resposta pelo tamanho ou aparência de alternativa.
- Conteúdo geral de estratégia é explicitamente identificado; é necessário ampliar a cobertura com associações específicas por questão, em lotes separados, sem forçar mnemônicos.

## Testes
`node ferramentas/teste-macetes-prova.cjs` passou: separadores, precedência da resposta interna/externa SWOT, HTML seguro, ocultação antes da confirmação, bloqueio de itens não aptos, sintaxe dos scripts do index e imutabilidade das questões. Teste visual local não executado: o binário Chromium não está instalado neste executor. A rodada permanece em branch/PR, para conferência da interface e revisão de conteúdo antes de integrar à versão principal. Não é parecer independente.

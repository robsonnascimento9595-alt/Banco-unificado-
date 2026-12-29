# Gemini no Banco Unificado FCC

Siga as regras de [AGENTS.md](AGENTS.md) e responda em português. O foco atual é a DPE-AM, Assistente Técnico Administrativo. O acervo Manausprev continua disponível. A configuração do ambiente fica em `.agents/environment.json`.

## Ao receber uma tarefa

- Confira `git status --short --branch` e anote o SHA de `git rev-parse HEAD`. Use a versão mais recente da base antes de editar. Preserve edições do Robson, do Claude e do ChatGPT. Coordene pelo histórico do GitHub e pelo diff. Não presuma acesso às conversas ou alterações locais dos outros.
- Quando o pedido for implementar, edite o projeto no escopo solicitado. Para questões e simulados, leia a auditoria e os protocolos indicados em AGENTS.md. Registre a autoria real como Gemini. Preserve os critérios de revisão independente e os bloqueios.
- Mantenha as chaves de progresso, a sincronização privada e os recursos de `window.claude`. Teste com perfil limpo e dados de teste. Não grave credenciais ou progresso real no repositório.

## Verificação e entrega

1. Execute `python3 ferramentas/ambiente-gemini.py --base <SHA-inicial>` e `git diff --check`. A verificação compara o banco em disco com o commit indicado, inclusive depois de criar commits locais.
2. Rode os testes afetados. Para plano diário, use `node ferramentas/teste-plano-diario.cjs`. Para o player e a lousa, use `node ferramentas/teste-trechos-teoria.cjs` e `node ferramentas/teste-caderno-video.cjs`. Os demais ficam em `ferramentas/teste-*.cjs`.
3. Confira a tela alterada e o console em http://localhost:8000/ no celular e no tablet. Se o terminal automático estiver inativo, execute `python3 ferramentas/ambiente-gemini.py --servir`. O servidor lista arquivos do Git ao iniciar. Para incluir arquivos novos na prévia, adicione somente os arquivos desejados ao índice e reinicie o servidor.
4. Antes de enviar, confira a ponta remota novamente e integre eventuais mudanças sem sobrescrever trabalho de outras pessoas. Não force o envio. Diferencie na resposta o que está local, em uma proposta de alteração e em `main`. Informe os testes, o link do commit ou da proposta e qualquer pendência.

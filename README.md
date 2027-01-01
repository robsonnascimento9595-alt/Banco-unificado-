# Banco Unificado FCC

App de estudos com 540 questões reais de 9 provas da FCC: uma questão por tela, cronômetro, marca-texto, riscos, rascunho, simulados, Revisão Relâmpago, caderno de erros e painel de desempenho.

- **Abrir o app:** https://robsonnascimento9595-alt.github.io/Banco-unificado-/
- **Regras para quem edita (pessoas e IAs):** veja [AGENTS.md](AGENTS.md).

Seu progresso (respostas, marcações, erros) fica salvo no seu aparelho, no navegador.

## Usar o Gemini no celular ou tablet

1. Entre no [Google Antigravity](https://antigravity.google.com/) com uma conta Google pessoal. Crie um projeto remoto e escolha **Adicionar recurso → GitHub**. No aplicativo, escolha **Remote → From GitHub repo**.
2. Confira o alcance do acesso **antes de autorizar**. A permissão OAuth `repo` pode incluir leitura e escrita em outros repositórios, inclusive privados. Selecionar um repositório no projeto não restringe essa permissão. Para manter o acesso exclusivo ao Banco, interrompa a conexão se a permissão for ampla. Se optar por prosseguir, selecione no projeto `robsonnascimento9595-alt/Banco-unificado-`, com base em `main`. Selecione um modelo Gemini e **Request Review** para revisar ações antes do envio.
3. Para testar a conexão, peça ao Gemini que confira o último commit, rode `python3 ferramentas/ambiente-gemini.py` e abra a prévia sem editar arquivos. Para testar escrita, peça uma mudança pequena em uma branch separada e confira o resultado no GitHub.

O ambiente inicia uma prévia local e lê as [instruções do projeto](GEMINI.md). A autorização da conta é feita no Google e no GitHub. O projeto dispensa chave de API no app de estudos. [Guia de agentes remotos do Google](https://antigravity.google/docs/remote-agents/?hl=pt-br).


## Mesa Digitalizadora (app separado)

- No tablet, abra o Banco Unificado e toque em **Mesa digitalizadora**. No primeiro pareamento, leia o QR no celular. Não é necessário ler um segundo QR no modo automático.
- No celular, abra [Mesa Digitalizadora](https://robsonnascimento9595-alt.github.io/Banco-unificado-/mesa/) no Chrome e use **Instalar aplicativo** (ou o menu do Chrome → Adicionar à tela inicial / Instalar app). O app não carrega o banco de questões.
- Depois, abra a Mesa no celular e o Banco no tablet; o vínculo fica salvo no navegador e a conexão é refeita automaticamente. Os dois devem estar no mesmo Wi-Fi. O modo automático usa um serviço público PeerServer (0.peerjs.com) para trocar os dados de conexão cifrados com AES-GCM. Os traços e as questões não são enviados ao serviço; o desenho usa WebRTC direto. Se a sinalização não estiver disponível, escolha **Conectar por 2 QRs (sem internet)** nos dois aparelhos.
- A barra compacta oferece mouse, caneta, marca-texto, borracha, desfazer/refazer e navegação. A faixa lateral faz a rolagem. Em Configurações há formas, cores, suavização e pressão. A pressão é opcional e depende do sensor; se não funcionar, deixe desativada. A área do toque ocupa toda a tela por padrão; a proporção do tablet pode ser preservada em Configurações.
- Para trocar de aparelho, use **Esquecer aparelho** nos dois. Não compartilhe o QR ou o link de pareamento.
- Testes: `node ferramentas/teste-prancha-qr.cjs` e `node ferramentas/teste-prancha-salva.cjs` (sinalização e WebRTC simulados).

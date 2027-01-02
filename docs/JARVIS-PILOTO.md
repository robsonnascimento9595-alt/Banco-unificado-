# Piloto Jarvis — 02/01/2027

Atende exclusivamente às questões corrigidas da missão diária do Modo Aprovação e às baterias do plano diário. A aplicação oferece um único botão de conversa, sem avatar, painel de professora ou leitura automática. A nova sessão termina ao navegar para outra questão ou aba, ao ocultar a página ou após nove minutos.

## Implementação

- Cliente independente: `gemini-jarvis.js`, com captura em `gemini-jarvis-worklet.js` e fallback de captura para navegadores sem AudioWorklet.
- Referência de arquitetura e protocolo: [exemplos oficiais do Gemini Live, WebSocket](https://github.com/google-gemini/gemini-live-api-examples/tree/main/gemini-live-ephemeral-tokens-websocket). Implementação própria, sem copiar arquivos do exemplo nem utilizar o motor antigo da professora.
- Usa áudio nativo bidirecional, detecção de atividade de voz do próprio Gemini, interrupção da reprodução ao receber sinal do servidor e contexto de questão enviado como dados, sem sequência didática obrigatória.
- Usa exclusivamente o serviço de tokens temporários já autorizado do Banco Unificado; não expõe chave de API nem grava áudio/transcrições no Banco. A senha existente é reutilizada se estiver disponível; uma senha nova fica somente nesta aba. Áudio e contexto são transmitidos ao Gemini durante a conversa.
- Em Android, envia o texto da questão e as figuras incorporadas renderizadas (quando disponíveis), não captura a tela inteira. Não garante reconhecimento de formatação ou imagens externas.
- Conserva o motor anterior para as aulas e ferramentas existentes; o botão Jarvis não o aciona. Nenhuma questão, gabarito, chave de progresso ou histórico foi modificado.

## Testes

`node ferramentas/teste-jarvis.cjs`: conversão PCM, reamostragem, VAD nativa configurada, transmissão simulada de figura/contexto e áudio, resposta interrompida e desligamento do microfone ao navegar. `node ferramentas/teste-correcao-enxuta.cjs`: escopo da interface e proteção de gabarito.

A conexão e qualidade reais dependem do token emitido pelo serviço, do modelo ativo, da rede e das permissões de microfone do VAIO TL10. Os testes simulados não certificam latência, resposta pedagógica, suporte do modelo a vídeo ou publicação no dispositivo. Se o navegador bloquear o áudio ou o serviço rejeitar o token, o botão apresenta um erro e não inicia a conversa.

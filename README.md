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

- No tablet, abra o Banco Unificado e toque em **Mesa digitalizadora**. Na primeira conexão, digite **1234567** no celular. Confira se os símbolos coincidem nas duas telas e toque em **Autorizar celular** no tablet.
- No celular, abra [Mesa Digitalizadora](https://robsonnascimento9595-alt.github.io/Banco-unificado-/mesa/) no Chrome e use **Instalar aplicativo** (ou o menu do Chrome → Adicionar à tela inicial / Instalar app). O app não carrega o banco de questões.
- Depois, abra a Mesa no celular e o Banco no tablet; o vínculo fica salvo no navegador e a conexão é refeita automaticamente. Os dois devem estar no mesmo Wi-Fi. O modo automático usa o serviço HTTPS próprio Conexão do Controle FCC para trocar apenas envelopes WebRTC de curta duração (45s); depois do pareamento, esses dados são cifrados com uma chave privada AES-GCM. Os traços e as questões não são enviados ao serviço; o desenho usa WebRTC direto. O código fixo é apenas uma sala temporária de descoberta (expira após dois minutos), sem controle antes da autorização. A comparação dos símbolos verifica as identidades DTLS; após autorização, um novo segredo aleatório fica salvo nos dois aparelhos. Como o código é fixo, só autorize ao conferir os símbolos. Se o serviço HTTPS não responder, verifique a internet e tente novamente. Após autorização, o mesmo canal WebRTC é mantido, sem uma segunda conexão.
- A barra compacta oferece mouse, caneta, marca-texto, borracha, desfazer/refazer e navegação. A faixa lateral faz a rolagem. Em Configurações há formas, cores, suavização e pressão. A pressão é opcional e depende do sensor; se não funcionar, deixe desativada. A área do toque ocupa toda a tela por padrão; a proporção do tablet pode ser preservada em Configurações.
- Para trocar de aparelho, use **Esquecer aparelho** nos dois. O código de descoberta não precisa ser mantido em segredo; nunca autorize um aparelho desconhecido.
- O modo rápido usa um canal WebRTC não ordenado, sem retransmissão, só para os movimentos ao vivo; início, fim e traço completo são enviados pelo canal confiável. O indicador de latência em ms mede o tempo de ida e volta na conexão, não inclui a renderização. Se aparecer “compatibilidade”, atualize e reabra os dois apps.
- Testes: `node ferramentas/teste-prancha-qr.cjs`, `node ferramentas/teste-prancha-salva.cjs` e `node ferramentas/teste-prancha-latencia.cjs` (sinalização e WebRTC simulados, incluindo perda e reordenação de pacotes).

### Controle remoto de questões
- O app abre no modo **Questões**: selecione A–E, elimine/restaure uma letra, informe certeza/dúvida/chute, confirme, deslize o dedo na área Rolagem que ocupa toda a metade direita inferior da tela para mover a questão, toque na barra de zoom (ou use A−/A+) para ajustar o tamanho do texto e avance/volte. A seleção não confirma automaticamente. A última questão não encerra o simulado pelo controle.
- Os botões usam as funções do Banco, com feedback do tablet. Cada ação é um comando confiável e vinculado à questão visível; não há envio de rabiscos, gabarito nem enunciado. **Caneta** continua disponível como modo alternativo na mesma conexão.

- A Mesa solicita que a tela do celular e do tablet permaneça ligada enquanto o controle estiver conectado e o aplicativo visível. A proteção é liberada ao sair da tela ou desconectar e retomada na reconexão. O navegador ou o Android podem recusá-la em caso de economia de energia; nesse caso o controle indica “tela pode apagar”.

## Modo Aprovação DPE-AM 2027

Na tela inicial, abra **Estudar agora** ou **Meu painel**. A missão diária usa o
motor de questões existente: selecione 10, 20 ou 30 antes de começar. A meta
padrão é 20, com aproximadamente duas questões específicas para cada geral
(se houver acervo elegível). O algoritmo local prioriza revisões vencidas,
erros, acertos inseguros e lacunas por assunto; não faz chamadas a modelos de IA
e não estima probabilidade de aprovação.

- A missão conserva sua seleção e posição nas chaves de estado existentes
  (uma rota por dia). Acertos em revisões vencidas avançam em 3, 7, 15 e 30 dias;
  erros e acertos inseguros retornam em 1 dia. Comentários e macetes são os
  mesmos já revisados no banco. A meta diária não é alterada durante a missão.
- O painel apresenta a última resposta registrada por questão distinta,
  separado por matéria e peso, sem misturar autorais com FCC. O filtro
  de conteúdos lidos, quando ativado, também é respeitado.
- Os controles de mouse, teclado, anotações e Prancha continuam disponíveis.
  Na questão, **Theo · comando de voz** ouve um comando por vez: próxima questão,
  anterior, explique simples ou modo aprovação. O microfone depende do
  navegador e permissão; o reconhecimento pode usar serviço do navegador.
  Não confirma respostas por voz. A voz de vídeo continua no player.
- A sincronização usa o backup privado já existente e depende de ele estar
  configurado. Não foram modificadas questões, gabaritos, anotações ou
  credenciais. Teste do módulo: `node ferramentas/teste-modo-aprovacao.cjs`.

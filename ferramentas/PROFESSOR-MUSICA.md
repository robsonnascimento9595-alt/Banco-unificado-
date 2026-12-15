# Ativação do mnemônico musical

O painel da professora já chama a rota HTTPS `/music` do Worker de voz existente (`professor-ao-vivo.robsson305.workers.dev`). A rota não está implantada automaticamente por este commit. Não substitua o Worker de voz pelo arquivo musical.

1. No projeto do Worker existente, adicione o módulo `professor-musica-worker.mjs` e importe `handleMusic`.
2. No início do manipulador fetch existente, antes da lógica de voz, adicione:
   ```js
   import { handleMusic } from './professor-musica-worker.mjs';
   // dentro de fetch(request, env, ctx):
   if (new URL(request.url).pathname === '/music') {
     return handleMusic(request, env);
   }
   // mantenha as rotas de voz atuais intactas
   ```
3. Configure os segredos no Cloudflare: `GEMINI_API_KEY` (chave com acesso ao Lyria e faturamento adequado) e `MUSIC_PASSWORD` (a mesma senha privada de acesso à professora, de pelo menos 32 caracteres). Nunca coloque segredos no GitHub ou HTML. Se o domínio de publicação não for https://robsonnascimento9595-alt.github.io, configure `MUSIC_ORIGIN` com a origem exata, sem barra final. Configure um limite de geração na conta Google e, de preferência, um binding de rate limit `MUSIC_LIMITER` no Cloudflare.
4. Implante o Worker atualizado, mantendo a rota de voz. Confirme que OPTIONS /music retorna CORS para a origem do app, que a chamada sem senha retorna 401 (sem cobrar) e que a voz segue funcionando.
5. No app, abra um artigo e toque em ♫ Mnemônico musical, selecione um trecho completo e um ritmo e confirme uma geração. O modelo `lyria-3-clip-preview` produz um clipe de 30 s. A letra e o áudio podem ser salvos localmente no IndexedDB, um clipe por artigo/aula. Confira a letra com a fonte: o modelo pode errar. Não há sincronização do áudio entre aparelhos nem geração automática paga. O microfone é silenciado durante a reprodução quando a sessão admite o controle de mudo.

Documentação: https://ai.google.dev/gemini-api/docs/music-generation

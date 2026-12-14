# Nuvem privada experimental — Banco Unificado

**Estado:** código implementado, servidor não implantado. Não modificar o Worker professor-ao-vivo que já funciona.

1. Cloudflare: criar um D1 database chamado banco-unificado-sync, no plano gratuito se disponível. Execute no console SQL o conteúdo de ferramentas/sync-schema.sql.
2. Criar um Worker separado chamado banco-unificado-sync, na conta cujo subdomínio workers.dev é robsson305. Colar ferramentas/sync-worker.mjs e publicar.
3. Vincular o D1 ao Worker usando o nome DB. Em Settings > Variables and Secrets, criar SYNC_ACCESS_TOKEN como Secret com senha aleatória forte (mínimo 32 caracteres). Não copiar a senha do Gemini nem usar a senha do professor.
4. Gerar uma segunda senha de criptografia aleatória forte, distinta da primeira. Guardar as duas em um gerenciador de senhas. A segunda fica apenas com o usuário; perder essa senha torna o backup indecifrável.
5. No tablet (origem), exportar o backup normal antes de testar. No Perfil > Nuvem privada, informar as duas senhas e conectar; se a nuvem estiver vazia, escolher Publicar este aparelho.
6. No computador, exportar o backup local, conectar com as mesmas duas senhas, verificar e escolher Restaurar cópia da nuvem se desejar substituir os dados locais. A restauração pede confirmação e baixa um backup local antes de aplicar.
7. O envio automático opera com o aplicativo aberto, conectado, depois de alinhar a versão. Em caso de divergência, interrompe e exige escolha manual. Receber outra versão exige confirmação; não há mesclagem automática de conflitos. Após recarregar, reconectar.

## Segurança e limites
- Dados criptografados no navegador com AES-GCM 256, PBKDF2 SHA-256 e IV aleatório por envio. A senha de criptografia não é transmitida ao servidor; a senha de acesso é enviada por HTTPS somente ao Worker.
- D1 recebe apenas blob criptografado e revisão. Escrita condicional por revisão evita sobrescrever uma versão concorrente. Ao substituir explicitamente uma cópia, o aplicativo solicita o download das duas versões.
- Não publicar credenciais em commits, prints ou mensagens. O GitHub público não armazena progresso pessoal.
- Limite de payload 1,55 MB em base64; compressão gzip quando suportada. Se ultrapassar, o envio falha sem alterar a nuvem.
- Não testado com um D1 real nem com o tablet; conferir CORS, limites, autenticação, recuperação após erro e dois aparelhos usando dados de teste antes de usar o histórico real.
- Não é sincronização em segundo plano quando o app está fechado.

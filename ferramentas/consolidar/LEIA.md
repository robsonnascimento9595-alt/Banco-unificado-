# Consolidação de leis estaduais (ALEAM não publica texto compilado)

Modelo usado na LC 01/1990 (Lei Seca → `dados/lei-seca.json`, norma `lc01`):

1. `node ferramentas/baixar-estaduais.mjs` (roda no GitHub Actions, workflow "Baixar leis estaduais") baixa para `dados/fontes/estaduais/<id>/` o texto original e cada lei que alterou a norma (`alt_<n>_*.txt`).
2. `lc01_base.py` → parágrafos do texto original; `lc01_parse.py` → artigos e dispositivos (caput, incisos, §§, alíneas).
3. `lc01_consol.py` aplica, em ordem cronológica, cada alteração copiada LITERALMENTE da lei alteradora, anotando "(Redação dada pela LC nº X)", "(Incluído…)", "(Revogado…)". Divergências de numeração da própria lei alteradora ficam anotadas no dispositivo.
4. IDs dos artigos: só minúsculas, números e hífen (o app recusa o acervo inteiro se houver maiúscula).

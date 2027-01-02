# Memória inteligente — FSRS-4.5

Implementação local e independente das equações publicadas em https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm/467cf22440315503002496dd49a3f57e937da99c (seções FSRS-4.5 e v4 para as equações herdadas). Parâmetros padrão de 17 pesos, curva de potência, estabilidade, dificuldade, atualização por sucesso/falha e meta de 90% de retenção. Não usa otimizador personalizado, serviços externos ou novas permissões.

## Adaptação DPE-AM

- Cada ID de questão FCC elegível é um cartão. Usa o histórico existente bu3-log, em ordem de data; agrupa a pior avaliação por dia para não aumentar artificialmente a estabilidade. Erro/chute = Again; dúvida ou confiança ausente = Hard; certeza com acerto = Good. Não há avaliação Easy explícita. Não altera a taxa de acertos histórica.
- Retenção é estimativa pós-revisão por cartão, não domínio. Domínio é a proporção de questões distintas respondidas corretamente com certeza declarada (a pior avaliação do último dia não pode ser erro/chute/dúvida). O Modo Mestre continua com critério adicional de três questões distintas em dois dias.
- A prioridade é ponderada pelo edital (gerais 1, específicas 2) e pela presença relativa do assunto no banco FCC elegível da matéria; tamanho da amostra não equivale à incidência na próxima prova. Erros/chutes recorrentes e risco de esquecimento hoje e em 07/03/2027 elevam a prioridade. Missão mantém cota 2:1 e seleção já iniciada.
- Revisões usam a chave bu3-srs existente; o campo fsrs identifica o novo prazo. Leituras derivam o estado do histórico sem migração destrutiva; preservam registros legados e antecipam, nunca postergam, seus prazos na primeira leitura. Após nova resposta FCC elegível, o prazo é recalculado. Questões fora da seleção elegível continuam no fluxo original.
- Antes de 06/03, prazos posteriores à véspera são antecipados. No dia da prova o calendário normal é retomado. O histórico é limitado aos últimos 8.000 registros pelo app existente; datas sem hora e respostas históricas sem confiança exigem interpretação conservadora. Nenhuma garantia de nota ou aprovação. O modelo não calibra parâmetros pessoais nesta versão.
- A sincronização usa o histórico existente; pontuação por assunto e calendário são reconstruídos localmente, sem criar um segundo histórico.

## Licença da referência

Referência conferida: https://github.com/open-spaced-repetition/fsrs4anki/blob/main/LICENSE

```
MIT License

Copyright (c) 2022 open-spaced-repetition

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

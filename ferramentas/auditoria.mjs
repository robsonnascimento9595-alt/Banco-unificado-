// Robô de auditoria diária do Banco Unificado.
// Roda no GitHub Actions (internet liberada). Não usa IA: só confere fatos verificáveis.
// 1) baixa o texto oficial das leis e detecta mudanças;
// 2) procura erros deixados pelas IAs (Claude e ChatGPT) no banco e no app;
// 3) escreve AUDITORIA.md e dados/auditoria.json.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';

const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ler = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');
const lerJson = f => JSON.parse(ler(f));
const gravar = (f, t) => { fs.mkdirSync(path.dirname(path.join(RAIZ, f)), { recursive: true }); fs.writeFileSync(path.join(RAIZ, f), t); };
const hoje = new Date().toISOString().slice(0, 10);
const SEM_REDE = process.argv.includes('--sem-rede');

const achados = []; // {nivel:'erro'|'alerta'|'info', area, onde, msg}
const add = (nivel, area, onde, msg) => achados.push({ nivel, area, onde, msg });

const cfg = lerJson('ferramentas/fontes.json');
const banco = lerJson('dados/banco.json');
const leiSeca = lerJson('dados/lei-seca.json');
const html = ler('index.html');
const L = 'ABCDE';
const Q = new Map(banco.questoes.map(q => [q.id, q]));

// ---------- 1. Leis: baixar e comparar ----------
function htmlParaTexto(h) {
  return h.replace(/\s+/g, ' ').replace(/<(script|style|head)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<(strike|s|del)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ') // texto riscado no Planalto = redação revogada
    .replace(/<(br|p|div|tr|li|h\d)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(l => l.length > 2).join('\n');
}
async function baixar(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (robo-auditoria Banco Unificado; estudo pessoal)' }, signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const buf = Buffer.from(await r.arrayBuffer());
  const tipo = r.headers.get('content-type') || '';
  if (/pdf/i.test(tipo) || buf.slice(0, 4).toString() === '%PDF') return { pdf: true, hash: crypto.createHash('sha256').update(buf).digest('hex') };
  let cs = (tipo.match(/charset=([\w-]+)/i) || [])[1];
  if (!cs) cs = (buf.slice(0, 3000).toString('latin1').match(/charset=["']?([\w-]+)/i) || [])[1] || 'utf-8';
  let txt; try { txt = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { try { txt = new TextDecoder(/utf-?8/i.test(cs) ? 'windows-1252' : cs.toLowerCase()).decode(buf); } catch { txt = new TextDecoder('windows-1252').decode(buf); } }
  return { texto: htmlParaTexto(txt) };
}
const fontes = [...cfg.fontes];
for (const n of leiSeca.normas || []) if (n.fonte && !fontes.some(f => f.url === n.fonte)) fontes.push({ id: 'ls-' + n.id, nome: n.nome + ' (fonte da Lei Seca)', url: n.fonte, busca: null });

const mudancas = [];
if (SEM_REDE) add('info', 'Leis', '-', 'Rodado sem internet: leis não foram baixadas.');
else for (const f of fontes) {
  const arq = `dados/fontes/${f.id}.txt`;
  const antigo = fs.existsSync(path.join(RAIZ, arq)) ? ler(arq) : null;
  try {
    const r = await baixar(f.url);
    const novo = r.pdf ? `PDF sha256 ${r.hash}\n` : r.texto + '\n';
    if (!r.pdf && novo.length < 500) { add('alerta', 'Leis', f.nome, `Página muito curta (${novo.length} caracteres): o site pode ter bloqueado o robô. Fonte: ${f.url}`); continue; }
    if (antigo === null) { gravar(arq, novo); add('info', 'Leis', f.nome, 'Primeira cópia salva (vira a base de comparação).'); continue; }
    if (antigo === novo) continue;
    // Ignore only whitespace immediately before punctuation, not substantive legal changes.
    const normalizar = linha => linha.replace(/[ \t]+(?=[,.;:])/g, '');
    const a = new Set(antigo.split('\n').map(normalizar)), b = new Set(novo.split('\n').map(normalizar));
    const entrou = [...b].filter(l => !a.has(l)), saiu = [...a].filter(l => !b.has(l));
    const FORMATO_VERSAO = 2;
    const juridico = l => /\b(Art\.|§|Par[áa]grafo|inciso|al[íi]nea|reda[çc][ãa]o dada|inclu[íi]do|revogad|vig[êe]ncia)|^[IVXLC]+\s*[-–]/i.test(l);
    gravar(arq, novo);
    if (r.pdf || entrou.some(juridico) || saiu.some(juridico)) {
      mudancas.push({ ...f, entrou: entrou.slice(0, 25), saiu: saiu.slice(0, 25) });
      add('erro', 'Leis', f.nome, `O texto oficial MUDOU (${entrou.length} linhas novas, ${saiu.length} saíram). Conferir questões e Lei Seca. Fonte: ${f.url}`);
    } else add('info', 'Leis', f.nome, 'Mudança só de formatação da página (nenhum artigo afetado).');
  } catch (e) { add('alerta', 'Leis', f.nome, `Não consegui baixar (${e.message}). Fonte: ${f.url}`); }
}

// Questões ligadas a leis que mudaram → pendente de revisão (saem dos simulados, regra do Robson)
let bancoMudou = false;
for (const m of mudancas) {
  if (!m.busca) continue;
  const re = new RegExp(m.busca, 'i'); let n = 0;
  for (const q of banco.questoes) {
    if (q.status_legislativo !== 'atualizada' || !re.test(q.fundamentacao_legal || '')) continue;
    q.status_legislativo = 'pendente_revisao';
    (q.historico_revisoes ||= []).push({ data: hoje, por: 'robô de auditoria', motivo: `O texto oficial da ${m.nome} mudou; conferir se o gabarito continua certo.` });
    n++; bancoMudou = true;
  }
  if (n) add('erro', 'Leis', m.nome, `${n} questão(ões) que citam essa lei foram marcadas como "pendente de revisão" e saíram dos simulados até a conferência.`);
}
if (bancoMudou) gravar('dados/banco.json', JSON.stringify(banco, null, 1) + '\n');

// ---------- 2. Banco de questões ----------
const ids = new Set();
const enunciados = new Map();
const OCR = [[/(^|\s)[&~¬](?=\s|[a-zà-ú])/i, 'símbolo solto (provável erro de OCR)'], [/[a-zà-ú][0-9][a-zà-ú]/i, 'número no meio da palavra'], [/\b(liver|brasilgira|ﬁ|ﬂ)\b|ﬁ|ﬂ/i, 'palavra deformada pelo OCR'], [/[ \t]{2,}/, 'espaço duplo'], [/\b(\w{3,})\s+\1\b/i, 'palavra repetida']];
for (const q of banco.questoes) {
  const onde = q.id;
  if (ids.has(q.id)) add('erro', 'Banco', onde, 'ID repetido.'); ids.add(q.id);
  if (!/^(fcc|cesgranrio|cebraspe|fgv|vunesp)-/i.test(q.id)) add('alerta', 'Banco', onde, 'ID fora do padrão banca-órgão-ano: confirmar que é questão de prova real.');
  if (!q.fonte_oficial || !q.fonte_oficial.prova) add('erro', 'Banco', onde, 'Sem fonte oficial da prova (regra: só questões reais).');
  if (!banco.provas.some(p => p.id === q.prova)) add('erro', 'Banco', onde, `Prova "${q.prova}" não existe na lista de provas.`);
  if (q.txt && !banco.textos[q.txt]) add('erro', 'Banco', onde, `Texto de apoio "${q.txt}" não existe.`);
  if (!q.e || q.e.trim().length < 5) add('erro', 'Banco', onde, 'Enunciado vazio.');
  if (!Array.isArray(q.o) || q.o.length !== 5) add('erro', 'Banco', onde, `Tem ${q.o?.length} alternativas (FCC usa 5).`);
  else {
    q.o.forEach((o, k) => { if (!o || !o.trim()) add('erro', 'Banco', onde, `Alternativa ${L[k]} vazia.`); });
    if (new Set(q.o.map(o => o.trim())).size < q.o.length) add('erro', 'Banco', onde, 'Duas alternativas iguais (se a prova diferencia por sublinhado/negrito, o destaque se perdeu na digitação).');
  }
  if (!q.anulada && !(Number.isInteger(q.a) && q.a >= 0 && q.a < (q.o?.length || 5))) add('erro', 'Banco', onde, 'Gabarito inválido.');
  if (q.gabarito_original && !q.anulada && L[q.a] !== q.gabarito_original && !(q.historico_revisoes || []).length) add('erro', 'Banco', onde, `Gabarito (${L[q.a]}) diferente do gabarito oficial (${q.gabarito_original}) sem registro de alteração.`);
  const chave = (q.e + (q.o || []).join('|')).toLowerCase().replace(/\W+/g, '');
  if (enunciados.has(chave)) add('alerta', 'Banco', onde, `Questão duplicada de ${enunciados.get(chave)}.`); else enunciados.set(chave, q.id);
  for (const [txt, nome] of [[q.e, 'enunciado'], ...(q.o || []).map((o, k) => [o, 'alternativa ' + L[k]])])
    for (const [re, msg] of OCR) if (re.test((txt || '').replace(/https?:\/\/\S+/g, 'endereçoweb'))) { add('alerta', 'OCR', onde, `${nome}: ${msg} → "${(txt.match(re) || [''])[0].trim()}"`); break; }
  if (q.status_legislativo === 'atualizada' && !q.fundamentacao_legal) add('alerta', 'Banco', onde, 'Marcada como "conferida" mas sem fundamentação legal.');
  if (/n[ãa]o conferido|fica fora dos simulados/i.test(q.fundamentacao_legal || '') && q.status_legislativo !== 'pendente_revisao') add('erro', 'Banco', onde, 'Fundamentação diz que não foi conferida, mas a questão está liberada para simulados.');
}

// ---------- 3. App (index.html) ----------
const scripts = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
scripts.forEach((s, i) => { try { new vm.Script(s); } catch (e) { add('erro', 'App', `script ${i + 1}`, `Erro de sintaxe: o app pode não abrir. ${e.message}`); } });
function pegarObjeto(nome) {
  const i = html.indexOf('const ' + nome);
  if (i < 0) { add('erro', 'App', nome, 'Objeto não encontrado (recurso removido?).'); return {}; }
  const ini = html.indexOf('{', i); let d = 0, j = ini, str = null;
  for (; j < html.length; j++) {
    const c = html[j];
    if (str) { if (c === '\\') j++; else if (c === str) str = null; continue; }
    if (c === '"' || c === "'" || c === '`') str = c; else if (c === '{') d++; else if (c === '}' && --d === 0) break;
  }
  try { return vm.runInNewContext('(' + html.slice(ini, j + 1) + ')'); } catch (e) { add('erro', 'App', nome, 'Não consegui ler: ' + e.message); return {}; }
}
const COR = pegarObjeto('CORRECOES_ALTERNATIVAS'), NOT = pegarObjeto('NOTAS_ALTERNATIVAS');
for (const [id, lista] of Object.entries(COR)) {
  const q = Q.get(id); if (!q) { add('erro', 'Correções', id, 'Correção para questão que não existe no banco.'); continue; }
  lista.forEach((par, k) => {
    if (!par || !par.length) return;
    if (k === q.a) add('erro', 'Correções', id, `Alternativa ${L[k]} é o GABARITO, mas tem riscado de "erro".`);
    for (const [errado] of par) if (!(q.o[k] || '').includes(errado)) add('erro', 'Correções', id, `Alternativa ${L[k]}: o trecho riscado "${errado}" não existe no texto (não vai aparecer).`);
  });
}
for (const [id, notas] of Object.entries(NOT)) {
  const q = Q.get(id); if (!q) { add('erro', 'Explicações', id, 'Explicação para questão que não existe no banco.'); continue; }
  if (notas.length !== q.o.length) add('alerta', 'Explicações', id, `Tem ${notas.length} explicações para ${q.o.length} alternativas.`);
  notas.forEach((n, k) => {
    if (!n) return;
    if (k !== q.a && /^\s*Correta/i.test(n)) add('erro', 'Explicações', id, `Alternativa ${L[k]} diz "Correta", mas o gabarito é ${L[q.a]}.`);
    if (k === q.a && /^\s*O erro est[áa]/i.test(n)) add('erro', 'Explicações', id, `O gabarito ${L[k]} está explicado como errado.`);
  });
}
// Recursos protegidos podem morar no index.html ou nos módulos JS locais que ele carrega (ex.: pos-simulado.js).
const appTexto = html + ['pos-simulado.js', 'lei-offline.js'].filter(f => fs.existsSync(path.join(RAIZ, f))).map(f => '\n' + ler(f)).join('');
for (const r of cfg.recursos) if (!appTexto.includes(r)) add('erro', 'Recursos', r, 'Recurso protegido sumiu do app (regra: nada é removido sem autorização do Robson).');
for (const f of ['mascote.webp', 'avatar.webp', 'manifest.webmanifest', 'lei-offline.js']) if (!fs.existsSync(path.join(RAIZ, f))) add('erro', 'Arquivos', f, 'Arquivo sumiu do repositório.');
for (const p of new Set(banco.questoes.map(q => q.pg).filter(Boolean))) if (!fs.readdirSync(path.join(RAIZ, 'pag')).some(f => f.startsWith(p))) add('alerta', 'Arquivos', p, 'Imagens da prova não encontradas na pasta pag/.');
const dias = d => d ? (Date.now() - new Date(d)) / 864e5 : 999;
for (const n of leiSeca.normas || []) if (dias(n.conferida) > 30) add('alerta', 'Lei Seca', n.nome, `Última conferência há ${Math.round(dias(n.conferida))} dias.`);

// ---------- 4. Relatório ----------
const cont = { erro: 0, alerta: 0, info: 0 }; achados.forEach(a => cont[a.nivel]++);
gravar('dados/auditoria.json', JSON.stringify({ data: hoje, ...cont, mudancas: mudancas.map(m => ({ id: m.id, nome: m.nome, url: m.url, entrou: m.entrou, saiu: m.saiu })), achados }, null, 1) + '\n');
const ic = { erro: '🔴', alerta: '🟡', info: '⚪' };
let md = `# 🤖 Auditoria diária — ${hoje}\n\n🔴 ${cont.erro} erros · 🟡 ${cont.alerta} alertas · ⚪ ${cont.info} avisos\n\n`;
md += `> Feito por robô, sem IA: confere fatos (lei oficial mudou? trecho riscado existe? gabarito bate? recurso sumiu?). Ele NÃO julga se uma explicação está juridicamente certa — isso continua sendo leitura humana/IA.\n\n`;
for (const m of mudancas) md += `## ⚖️ Mudou: ${m.nome}\nFonte: ${m.url}\n\n**Linhas novas:**\n${m.entrou.map(l => '+ ' + l).join('\n') || '(nenhuma)'}\n\n**Linhas que saíram:**\n${m.saiu.map(l => '− ' + l).join('\n') || '(nenhuma)'}\n\n`;
for (const nivel of ['erro', 'alerta', 'info']) {
  const g = achados.filter(a => a.nivel === nivel); if (!g.length) continue;
  md += `## ${ic[nivel]} ${{ erro: 'Erros', alerta: 'Alertas', info: 'Avisos' }[nivel]} (${g.length})\n\n`;
  for (const a of g) md += `- **${a.area}** · \`${a.onde}\` — ${a.msg}\n`;
  md += '\n';
}
const pendentes = achados.filter(a => a.nivel !== 'info');
if (pendentes.length) md += `## 📋 Comando para as IAs (Claude e ChatGPT)\n\n\`\`\`\nCorrija os itens 🔴 e 🟡 desta AUDITORIA.md no repositório Banco-unificado-, seguindo o AGENTS.md:\n1. Antes de mexer: git pull. Se outra IA já corrigiu o item, pule.\n2. OCR, alternativas iguais e texto de prova: confira na imagem da prova (pasta pag/, campo "pg" e "seg" da questão) e copie EXATAMENTE o que está lá. Nunca invente nem "melhore" o texto.\n3. Lei que mudou: leia a redação nova em dados/fontes/<id>.txt, confira gabarito, correções (CORRECOES_ALTERNATIVAS) e explicações (NOTAS_ALTERNATIVAS). Se continuar certa, volte status_legislativo para "atualizada" e registre em historico_revisoes; se ficou errada, deixe "pendente_revisao" e explique em fundamentacao_legal.\n4. Não remova nem troque nenhum recurso, cor ou o mascote.\n5. O que não der para confirmar: não altere; anote no fim do commit.\n6. Teste (node ferramentas/auditoria.mjs --sem-rede deve ficar sem os itens corrigidos), faça commit e push.\n\`\`\`\n`;
gravar('AUDITORIA.md', md);
console.log(`Auditoria ${hoje}: ${cont.erro} erros, ${cont.alerta} alertas, ${cont.info} avisos.`);

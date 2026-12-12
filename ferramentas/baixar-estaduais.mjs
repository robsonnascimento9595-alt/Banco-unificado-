// Baixa, da ALEAM (SAPL), o texto original, o texto compilado e as leis que alteraram
// cada norma estadual do edital. Roda no GitHub Actions (precisa de pdftotext).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const BASE = 'https://sapl.al.am.leg.br';
const NORMAS = { lc01: 796, l4077: 8531, l1762: 6213, ceam: 10048 };
const UA = { 'User-Agent': 'Mozilla/5.0 (robo-auditoria Banco Unificado; estudo pessoal)' };
const pasta = 'dados/fontes/estaduais';
fs.mkdirSync(pasta, { recursive: true });
const txt = h => h.replace(/\s+/g, ' ').replace(/<(script|style|head)[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<(br|p|div|tr|li|h\d)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
  .split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
async function get(url) { const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(90000) }); if (!r.ok) throw new Error(r.status + ' ' + url); return Buffer.from(await r.arrayBuffer()); }
async function pdfTexto(url, destino) {
  const b = await get(url); fs.writeFileSync('/tmp/x.pdf', b);
  execFileSync('pdftotext', ['-layout', '/tmp/x.pdf', destino]);
}
const log = [];
for (const [id, n] of Object.entries(NORMAS)) {
  const d = `${pasta}/${id}`; fs.mkdirSync(d, { recursive: true });
  try {
    const pag = (await get(`${BASE}/norma/${n}`)).toString('utf8');
    fs.writeFileSync(`${d}/ficha.txt`, txt(pag) + '\n');
    const pdf = (pag.match(/href="([^"]+\.pdf)"/i) || [])[1];
    if (pdf) { await pdfTexto(new URL(pdf, BASE).href, `${d}/original.txt`); log.push(`${id}: original ok`); }
    try { const ta = (await get(`${BASE}/norma/${n}/ta`)).toString('utf8'); fs.writeFileSync(`${d}/compilado.txt`, txt(ta) + '\n'); log.push(`${id}: compilado ok`); } catch (e) { log.push(`${id}: compilado falhou ${e.message}`); }
    const rel = [...pag.matchAll(/Alterad[^<]{0,40}<\/[^>]+>\s*<a[^>]*href="\/norma\/(\d+)"[^>]*>([^<]+)</gi)];
    const rel2 = rel.length ? rel : [...pag.matchAll(/href="\/norma\/(\d+)"[^>]*>\s*([^<]*(Lei|Emenda)[^<]*)</gi)];
    for (const m of rel2) {
      const alvo = m[1]; if (+alvo === n) continue;
      const nome = m[2].trim().replace(/[^\w\dº ,.-]+/g, '').replace(/\s+/g, '_').slice(0, 80);
      try {
        const p2 = (await get(`${BASE}/norma/${alvo}`)).toString('utf8');
        const pdf2 = (p2.match(/href="([^"]+\.pdf)"/i) || [])[1];
        fs.writeFileSync(`${d}/alt_${alvo}_${nome}.ficha.txt`, txt(p2) + '\n');
        if (pdf2) await pdfTexto(new URL(pdf2, BASE).href, `${d}/alt_${alvo}_${nome}.txt`);
        log.push(`${id}: alteração ${alvo} ${nome} ok`);
      } catch (e) { log.push(`${id}: alteração ${alvo} falhou ${e.message}`); }
    }
  } catch (e) { log.push(`${id}: falhou ${e.message}`); }
}
fs.writeFileSync(`${pasta}/LOG.txt`, log.join('\n') + '\n');
console.log(log.join('\n'));

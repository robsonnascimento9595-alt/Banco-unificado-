const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname,'..');
const read = p => JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const d=read('dados/lei-seca.json'), artigo=(n,a,c='prova')=>d.normas.find(x=>x.id===n)[c].find(x=>x.id==='art-'+a);
assert.equal(d.corte,'2026-10-30');
const p=artigo('cf',5), a=artigo('cf',5,'atual'), mod=read('dados/aulas-tematicas/cf5.json');
assert.equal(p.texto.length,108);
assert(!p.texto.some(x=>x.startsWith('XLVI-A')));
assert(a.texto.some(x=>x.startsWith('XLVI-A')));
const linhas=mod.themes.flatMap(t=>t.devices.flatMap(x=>x.linhas));
assert.deepEqual(linhas,p.texto,'aula temática deve cobrir todo o artigo de prova, na ordem, sem duplicação');
assert.equal(mod.cut,d.corte);
for (const [n, arts] of Object.entries({cf:[5,37,165,166,167,168,169],l14133:[74,75,106,107,108,109,110,111],ec45:[1,2],ec80:[1,2],ceam:[102,103]})) for (const a of arts) {
 const x=artigo(n,a); assert(x.funcao && x.quadro.length && x.pegadinhas.length,n+' art. '+a);
}
let cards=0;
for (const n of ['ceam','ec45','ec80']) for(const a of d.normas.find(x=>x.id===n).prova) cards+=(a.quadro||[]).filter(x=>x[0].startsWith('Fixação:')).length;
assert.equal(cards,8);
console.log('OK: corte EC 142, 108 linhas em lei e aula temática, 21 artigos com quadros e 8 revisões rápidas.');

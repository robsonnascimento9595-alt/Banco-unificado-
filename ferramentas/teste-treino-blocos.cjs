/* Treino dos blocos 1.1 e 1.2: 24 questões reais da FCC + 16 inéditas identificadas. */
const fs=require('fs'),path=require('path'),assert=require('assert'),root=path.join(__dirname,'..');
global.window={};eval(fs.readFileSync(path.join(root,'dados/simulados/ciclo1-blocos-1-1-1-2.js'),'utf8'));
const d=window.BU_TREINO_CICLO1_1112,banco=new Map(JSON.parse(fs.readFileSync(path.join(root,'dados/banco.json'),'utf8')).questoes.map(q=>[q.id,q]));
const ids=d.ordem.flatMap(t=>t.ids),ia=new Map(d.questoes.map(q=>[q.id,q]));
assert.equal(ids.length,40);assert.equal(new Set(ids).size,40);assert.equal(ids.filter(id=>banco.has(id)).length,24);assert.equal(ids.filter(id=>ia.has(id)).length,16);
for(const id of ids){const q=banco.get(id);if(q){assert(Number.isInteger(q.a)&&!q.anulada&&['atualizada','nao_se_aplica'].includes(q.status_legislativo),id)}}
let maior=0;
for(const q of d.questoes){
 assert(!banco.has(q.id)&&q.origem==='autoral'&&q.autoria==='Claude'&&q.o.length===5&&q.x.length===5&&q.s&&q.fundamentacao_legal,q.id);
 q.err.forEach((t,k)=>assert(k===q.a?t==='':t&&q.o[k].includes(t),q.id));
 const outra=Math.max(...q.o.filter((_,k)=>k!==q.a).map(o=>o.length));assert(q.o[q.a].length<outra*1.08,q.id);if(q.o[q.a].length>=outra)maior++;
}
assert(maior<=3);
console.log('OK: 40 questões distintas, 24 reais elegíveis, 16 inéditas completas e identificadas; correta mais longa em '+maior+'/16.');

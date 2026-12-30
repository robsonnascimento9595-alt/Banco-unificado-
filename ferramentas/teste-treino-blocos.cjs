/* Baterias dos colchetes do Ciclo 1: questões reais da FCC + inéditas identificadas. */
const fs=require('fs'),path=require('path'),assert=require('assert'),root=path.join(__dirname,'..'),ler=p=>fs.readFileSync(path.join(root,p),'utf8');
global.window={};
const banco=new Map(JSON.parse(ler('dados/banco.json')).questoes.map(q=>[q.id,q])),html=ler('index.html'),vistos=new Set();
const linha=html.slice(html.indexOf('const BU_TREINO_BLOCOS='),html.indexOf('\n',html.indexOf('const BU_TREINO_BLOCOS=')));
const cfgs=new Function(linha+'return BU_TREINO_BLOCOS')();
const elegivel=id=>{const q=banco.get(id);assert(q&&Number.isInteger(q.a)&&!q.anulada&&['atualizada','nao_se_aplica'].includes(q.status_legislativo),id)};
const unica=id=>{assert(!vistos.has(id),'repetida: '+id);vistos.add(id)};
const casos=[['ciclo1-blocos-1-1-1-2','BU_TREINO_CICLO1_1112',24,16],['ciclo1-bloco-1-3','BU_TREINO_CICLO1_13',17,8],['ciclo1-blocos-1-4-1-5','BU_TREINO_CICLO1_1415',27,8],['ciclo1-blocos-1-6-1-9','BU_TREINO_CICLO1_1619',8,27]];
let total=0;
for(const [arq,dado,reais,ineditas] of casos){
 eval(ler('dados/simulados/'+arq+'.js'));assert(html.includes('dados/simulados/'+arq+'.js')&&cfgs.some(c=>c.dado===dado),arq);
 const d=window[dado],ids=d.ordem.flatMap(t=>t.ids),ia=new Map(d.questoes.map(q=>[q.id,q]));
 assert.deepEqual([ids.filter(id=>banco.has(id)).length,ids.filter(id=>ia.has(id)).length,ids.length],[reais,ineditas,reais+ineditas]);
 ids.forEach(unica);ids.filter(id=>!ia.has(id)).forEach(elegivel);total+=ids.length;
 let maior=0;
 for(const q of d.questoes){
  assert(!banco.has(q.id)&&q.origem==='autoral'&&q.autoria==='Claude'&&new Set(q.o).size===5&&q.x.length===5&&q.s&&q.fundamentacao_legal,q.id);
  q.err.forEach((t,k)=>assert(k===q.a?t==='':t&&q.o[k].includes(t),q.id));
  q.x.forEach((t,k)=>assert(t.startsWith(k===q.a?'Correta':'Errada'),q.id));
  const outra=Math.max(...q.o.filter((_,k)=>k!==q.a).map(o=>o.length));assert(q.o[q.a].length<outra*1.08,q.id);if(q.o[q.a].length>=outra)maior++;
 }
 assert(maior/ineditas<=.2,arq+' '+maior);
}
const pt=cfgs.find(c=>c.ids).ids;assert.equal(pt.length,25);pt.forEach(unica);pt.forEach(elegivel);total+=pt.length;
assert.equal(total,160);
/* Lotes gerados por ferramentas/lotes: mesmas regras, mais selo, prioridade, letras equilibradas e sincronia com a fonte. */
const {ler:lerLote,LOTES}=require('./gerar-lote.cjs');let novas=0,reaisNovas=0;
for(const [id,cfg] of Object.entries(LOTES)){
 eval(ler('dados/simulados/'+id+'.js'));const d=window[cfg.dado],f=lerLote(id,cfg);assert.deepEqual(f.erros,[],id);
 assert.equal(JSON.stringify(d.questoes),JSON.stringify(f.qs),id+': rode node ferramentas/gerar-lote.cjs');
 assert(html.includes('dados/simulados/'+id+'.js')&&ler('lei-offline.js').includes('dados/simulados/'+id+'.js')&&cfgs.some(c=>c.dado===cfg.dado),id);
 const ia=new Set(d.questoes.map(q=>q.id));d.ordem.flatMap(t=>t.ids).forEach(x=>{unica(x);if(ia.has(x))novas++;else{elegivel(x);reaisNovas++}});
 assert.equal(d.ordem.flatMap(t=>t.ids).filter(x=>ia.has(x)).length,ia.size,id);
 assert(Math.max(...f.letras)-Math.min(...f.letras)<=2&&f.maior/f.qs.length<=.2,id);
 for(const q of d.questoes)assert(!banco.has(q.id)&&/^Questão inédita — IA/.test(q.identificacao)&&/^P[1-4]$/.test(q.prioridade),q.id);
}
console.log('OK: 5 baterias iniciais (160 questões) e '+Object.keys(LOTES).length+' lotes novos ('+novas+' inéditas e '+reaisNovas+' reais elegíveis), sem repetição.');

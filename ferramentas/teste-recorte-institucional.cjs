// Teste do recorte por conteúdo, com o acervo publicado e funções reais do app.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),bank=JSON.parse(fs.readFileSync(path.join(root,'dados/banco.json'),'utf8'));
const part=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i+1);assert(i>=0&&j>i,a);return html.slice(i,j)};
const today=()=> '2027-01-02',target='fcc-mpe-al-2026-14-t004-q51',good='fcc-al-ms-2026-25-t002-q75';
const log=[{q:target,m:'Administração Pública',ok:false,d:today()},{q:good,m:'Administração Pública',ok:true,d:today()}],errors=[{q:target,day:today(),k:0}];
const saved=new Map([['bu3-log',log],['bu3-err',errors],['bu3-srs',{[target]:{due:today(),l:0}}]]);
const ctx=vm.createContext({P:'bu3-',LS:{get:(k,d)=>saved.get(k)??d,set:(k,v)=>(saved.set(k,v),true)},today,errAll:()=>errors,PROVAS:Object.fromEntries(bank.provas.map(p=>[p.id,p])),QL:bank.questoes,QB:Object.fromEntries(bank.questoes.map(q=>[q.id,q])),window:{},simOk:q=>!!q&&Number.isInteger(q.a)&&!q.anulada&&!['pendente_revisao','desatualizada','alterada_por_lei'].includes(q.status_legislativo),canCorrect:q=>!!q&&Number.isInteger(q.a),buCfFundamental:q=>q.t==='Princípios fundamentais',BU_TREINO_BLOCOS:[],console});
vm.runInContext([
 part('const DPE_TOPICOS','const estudoSoLidos'),
 part('const DPE_AM_IDS','const REFERENCIAS_TREINO'),
 part('const BU_TRILHA=','/* Prioridade DPE-AM:'),
 'const buTrilhaBlocos=()=>BU_TRILHA.flatMap(g=>g.blocos);',
 part('const BU_CF_QUESTOES_CRUZADAS','/* Escada:'),
 part('function buPilotPool(','function buPilotRoute('),
 part('const BU_CYCLE_SUBJECTS','function buCycleQuestionsButton('),
 part('function stats()','function matStatus(')
].join('\n'),ctx);
const result=vm.runInContext(`(()=>{
 const ids=Object.keys(DPE_DEPENDENCIA_EXTERNA),q=QB['${target}'];
 const good=QB['${good}'],dpe=QB['fcc-dpe-am-2023-b-t001-q51'],context=QB['fcc-cpu-pe-2026-48-t004-q38'];
 const leaks=ids.filter(id=>!QB[id]||noEscopo(QB[id]));
 const savedRound=BU_DPE_VINCULOS_ADICIONAIS.gpodc;
 BU_DPE_VINCULOS_ADICIONAIS.gpodc=[...savedRound,q.id];
 const linkedLeak=buTrilhaSet('trilha-q-gpodc').qs.includes(q.id);
 BU_DPE_VINCULOS_ADICIONAIS.gpodc=savedRound;
 const stale=buCycleQuestionsSet('ciclo-q-gest',[{x:{set:{qs:[q.id,good.id]}}}]);
 const training=BU_TRILHA.flatMap(g=>g.blocos.flatMap(b=>buPilotPool(b)));
 return {count:ids.length,leaks,linkedLeak,staleLeak:stale.qs.includes(q.id),trainingLeak:training.some(id=>ids.includes(id)),
  general:training.includes(good.id),kept:[good,dpe,context].every(noEscopo),
  copied:!noEscopo({...q,id:'copia-importada'}),
  preserved:LS.get(P+'log',[]).some(x=>x.q===q.id)&&LS.get(P+'err',[]).some(x=>x.q===q.id),
  poolLeak:pool().some(x=>ids.includes(x.id)),scopedErrors:errosEscopo().length,tn:stats().tn,tok:stats().tok};
})()`,ctx);
assert.equal(result.count,8);assert.equal(result.leaks.length,0);
for(const k of ['linkedLeak','staleLeak','trainingLeak','poolLeak'])assert.equal(result[k],false,k);
for(const k of ['general','kept','copied','preserved'])assert.equal(result[k],true,k);
assert.equal(result.scopedErrors,0);assert.equal(result.tn,1);assert.equal(result.tok,1);
assert.deepEqual(saved.get('bu3-log'),log);assert.deepEqual(saved.get('bu3-err'),errors);
console.log('OK: oito exclusões, cópia importada, vínculos e ciclos, treino diário, meta e histórico preservado.');

// Gera arquivos independentes por bloco, usando apenas a edição de prova do acervo.
// Executar de qualquer diretório: node ferramentas/gerar-aulas-tematicas.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('index.html'),prof=read('professor-lei.js'),acervo=JSON.parse(read('dados/lei-seca.json'));
const catalog=vm.runInNewContext(html.slice(html.indexOf('const BU_TRILHA='),html.indexOf('/* Prioridade DPE-AM:'))+'\nBU_TRILHA');
const pilot=vm.runInNewContext(html.slice(html.indexOf('const BU_CF18_TEMAS='),html.indexOf('function buTemaProgress'))+'\nBU_CF18_TEMAS');
const pilotBoard=vm.runInNewContext(prof.slice(prof.indexOf('const boardThemesCF18='),prof.indexOf('let boardThemeLive='))+'\nboardThemesCF18');
const plans=new Map();
for(const line of read('ferramentas/roteiros-tematicos.txt').split(/\r?\n/)){
 if(!line||line.startsWith('#'))continue;
 const [id,range,title,focus,trap,...rest]=line.split('|');if(rest.length||!trap)throw Error(line);
 if(!plans.has(id))plans.set(id,[]);plans.get(id).push({range,title,focus,trap});
}
plans.set('cf18',pilot.map((t,i)=>({range:t.inicio+'-'+t.fim,title:t.titulo,focus:t.foco,trap:pilotBoard[i].trap,board:pilotBoard[i]})));
const output=path.join(root,'dados/aulas-tematicas');fs.mkdirSync(output,{recursive:true});
const normal=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const keywords=s=>[...new Set(normal(s).match(/[a-z0-9]{5,}/g)||[])].filter(w=>!['conforme','compare','texto','regras','regra','condicoes','dispositivos','diferencie','confira','quando','artigo','artigos','previstos','aplicavel'].includes(w)).slice(0,10).join('|')||'tema';
const max=27000;
let total=0,parts=0,largest=0,bytes=0;
for(const g of catalog)for(const b of g.blocos){
 const [id,title,,nid,start,end,scope]=b,n=acervo.normas.find(n=>n.id===nid);
 const desired=n&&id!=='jigual'?n.prova.filter(a=>{const num=Number(/^art-(\d+)/.exec(a.id)?.[1]);return num>=start&&(!end||num<=end)||!end&&a.id==='anexos'}):[];
 const segments=[],expected=desired.flatMap(a=>a.texto.map((_,i)=>a.id+':'+i)),covered=[];
 for(const p of plans.get(id)||[]){
  let records=[];
  if(n&&id!=='jigual'){
   if(p.range.startsWith('@')){
    const [s,e]=p.range.slice(1).split('-').map(Number);records=[{...desired[0],lines:desired[0].texto.slice(s,e+1),offset:s}];
   }else{
    const [s,e]=p.range.split('-').map(Number);
    records=desired.filter(a=>{const k=Number(/^art-(\d+)/.exec(a.id)?.[1]);return k>=s&&k<=e||e===999&&a.id==='anexos'}).map(a=>({...a,lines:a.texto,offset:0}));
   }
   if(!records.length)throw Error(id+' faixa vazia '+p.range);
  }
  const batches=[[]];let size=0;
  for(const rec of records){
   const len=rec.lines.join('\n').length+rec.rotulo.length+5;
   if(id!=='cf18'&&size&&size+len>max){batches.push([]);size=0;}
   if(len>45000)throw Error(id+' dispositivo grande '+rec.id);
   batches.at(-1).push(rec);size+=len;
  }
  for(const [i,arr] of batches.entries()){
   const refs=arr.length?arr.map(a=>a.rotulo):[];
   const ref=refs.length?(refs[0]===refs.at(-1)?refs[0]:refs[0]+' – '+refs.at(-1)):'Conceitos e aplicação';
   const name=p.title+(batches.length>1?' · '+(i+1)+'/'+batches.length:'');
   const body=arr.map(a=>a.rotulo+(a.offset?' (continuação)':'')+'\n'+a.lines.join('\n')).join('\n\n');
   const cards=p.board?.cards||[
    [ref,'Entenda a diferença',p.focus,keywords(p.title+' '+p.focus)],
    [ref,'Armadilha de prova',p.trap,keywords(p.trap)]
   ];
   const devices=arr.map(a=>({id:a.id,ref:a.rotulo,linhas:a.lines,offset:a.offset}));
   for(const a of arr)covered.push(...a.lines.map((_,i)=>a.id+':'+(i+a.offset)));
   segments.push({id:id+'-'+segments.length,title:name,ref,focus:p.focus,trap:p.trap,cards,devices});
  }
 }
 if(!segments.length)throw Error('Sem aula: '+id);
 if(n&&id!=='jigual'&&(new Set(covered).size!==expected.length||covered.length!==expected.length||expected.some(k=>!covered.includes(k))))throw Error('Cobertura divergente '+id+' '+expected.filter(k=>!covered.includes(k)).slice(0,20));
 const version=crypto.createHash('sha256').update(JSON.stringify(segments)).digest('hex').slice(0,12);
 const lesson={schema:1,id,title,subject:g.nome,scope,cut:acervo.corte,source:n?.fonte||null,version,themes:segments};
 const json=JSON.stringify(lesson);fs.writeFileSync(path.join(output,id+'.json'),json+'\n');
 total++;parts+=segments.length;largest=Math.max(largest,Buffer.byteLength(json));bytes+=Buffer.byteLength(json);
}
console.log(total+' blocos; '+parts+' temas; '+bytes+' bytes totais; maior módulo '+largest+' bytes.');

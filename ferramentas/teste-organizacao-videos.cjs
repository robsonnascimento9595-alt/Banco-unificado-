/* Regressão da trilha de vídeos: agrupamento pelo cronograma e conclusão individual. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const videos=JSON.parse(fs.readFileSync(path.join(root,'dados/videos.json'),'utf8'));
const section=(a,b)=>{const start=html.indexOf(a),end=html.indexOf(b,start+1);assert(start>=0&&end>start,a);return html.slice(start,end)};
const line=a=>{const start=html.indexOf(a);assert(start>=0,a);return html.slice(start,html.indexOf('\n',start));};
const ctx=vm.createContext({
 VIDS:videos,URL,console,
 esc:v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'),
 vidTrailLink:(u,t)=>'<a href="'+u+'">'+t+'</a>',
});
vm.runInContext("const buTreinoBlocosSet=()=>({qs:Array(40).fill('q')});"+line('const BU_TREINO_BLOCOS='),ctx);
vm.runInContext([
 section('const BU_TRILHA=[','/* Prioridade DPE-AM:'),
 section('const BU_CICLO_SEMANAS=[','/* Ciclos da tela inicial.'),
 line('const BU_CICLO_AULAS='),
 line('function buGuideFind('),
 line('const vidTrailGroups='),
 line('const vidTrailId='),
 section('function buPrincipalVideoGroups(){','function buHubVideoRender('),
].join('\n'),ctx);
const groups=vm.runInContext('buPrincipalVideoGroups()',ctx);
const blocks=groups.flatMap(g=>g.blocks),flat=groups.flatMap(g=>g.entries),b=id=>blocks.find(x=>x.id===id);
const keys=flat.map(x=>x.key);
const equalArray=(a,b)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)));
assert.equal(new Set(keys).size,keys.length,'nenhuma aula duplicada');
equalArray(blocks.slice(0,5).map(x=>x.number),['1.1','1.2','1.3','1.4','1.5']);
const titles=b('gpodc').entries.map(x=>x.title);
assert.equal(titles.length,4);
assert.match(titles[0],/PODC.*parte 1/);
assert.match(titles[3],/BSC.*parte 3/);
assert.equal(b('gmod').entries.length,1);
assert.equal(b('gpess').entries.length,5);
assert.equal(b('gqual').entries.length,6);
assert.equal(b('gmat').entries.length,5);
equalArray(b('gqual').entries.map(x=>x.stageKey),['principal:governanca','principal:governanca',...Array(4).fill('principal:qualidade')]);
for(const i of videos.trilhas.principal.grupos.flatMap(g=>g.items)){
 const rows=flat.filter(x=>x.stageKey==='principal:'+i.id);
 assert(rows.length>0,i.id+' ausente');
 assert.equal(rows[0].key,'principal:'+i.id,'chave anterior preservada');
 assert.equal(rows.length,1+(i.sequencia||[]).length,i.id);
 equalArray(rows.slice(1).map(x=>x.url),i.sequencia||[]);
 equalArray(rows.flatMap(x=>x.extra).map(a=>a[1]),(i.extra||[]).filter(a=>!(i.sequencia||[]).includes(a[1])).map(a=>a[1]));
}
const rows=b('gpodc').entries,done={'principal:governanca':'leitura','principal:modelos':1},set=ctx.buPrincipalVideoSet;
set(rows[0],true,done,flat);
assert.equal(done['principal:planejamento'],undefined);
assert.equal(done[rows[0].progressKey],1);
assert.equal(ctx.buPrincipalVideoWatched(rows[1],done),false);
for(const r of rows.slice(1))set(r,true,done,flat);
assert.equal(done['principal:planejamento'],1);
set(rows[3],false,done,flat);
assert.equal(done['principal:planejamento'],undefined);
assert.equal(done[rows[0].progressKey],1);
assert.equal(done['principal:modelos'],1);
assert.equal(done['principal:governanca'],'leitura');
const legacy={'principal:planejamento':1};
assert.equal(ctx.buPrincipalVideoMarker(rows[3],legacy),'✓ etapa');
assert.equal(ctx.buPrincipalVideoMarker(rows[3],{'principal:planejamento':'leitura'}),'✓ leitura');
const list=ctx.buPrincipalVideoList(groups,groups[0],rows[0],done);
assert.match(list,/Bloco 1\.1 · Funções administrativas e planejamento/);
assert.match(list,/Bloco 1\.2 · Modelos de Administração Pública/);
assert.match(list,/Materiais de apoio \/ opcionais/);
assert.match(list,/Aula 04/);
assert.equal((list.match(/data-hub-video-pick=/g)||[]).length,keys.length);
console.log('OK: '+blocks.length+' blocos, '+keys.length+' aulas/leituras, sequência de 13 partes, links anteriores, progresso e renderização da lista.');

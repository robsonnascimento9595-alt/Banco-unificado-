/* Verifica os painéis após a compactação solicitada pelo aluno, sem rede. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),videos=JSON.parse(fs.readFileSync(path.join(root,'dados/videos.json'),'utf8'));
const section=(a,b)=>{const start=html.indexOf(a),end=html.indexOf(b,start+1);assert(start>=0&&end>start);return html.slice(start,end)};
const line=a=>{const n=html.indexOf(a);assert(n>=0);return html.slice(n,html.indexOf('\n',n))};
let state={gpodc:{lido:true,aulaTematicaV2:{schema:1,version:'old',next:2,total:5},artigosLidos:{x:true}}},practice={onclick:null},opened=null,quizEntry='';
const esc=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const ctx=vm.createContext({VIDS:videos,URL,console,esc,P:'bu3-',LS:{get:()=>state},window:{BUAulaEscrita:{has:()=>true}},vidTrailLink:(u,t,cls)=>u?'<a class="'+cls+'" href="'+u+'">'+t+'</a>':'',vidTrailApoios:()=>'<button data-go="trilha/gest/gpodc">Aula própria do Banco</button>',document:{getElementById:()=>({querySelector:k=>k==='#bu-tematica-pratica'?practice:null})},buPilotStep:()=>null,buTrilhaStatus:()=>({set:{qs:[1]},r:'trilha-q-gpodc',v:state.gpodc}),buGuideOpen:next=>opened=next,buGuideQuizEntry:quizEntry});
vm.runInContext("const buTreinoBlocosSet=()=>({qs:Array(40).fill('q')});"+line('const BU_TREINO_BLOCOS='),ctx);
vm.runInContext([
 section('const BU_TRILHA=[','/* Prioridade DPE-AM:'),
 section('const BU_CICLO_SEMANAS=[','/* Ciclos da tela inicial.'),
 line('const BU_CICLO_AULAS='),
 line('function buGuideFind('),
 line('const vidTrailGroups='),
 line('const vidTrailId='),
 section('function buPrincipalVideoGroups(){','function buHubVideoRender('),
 section('const BU_CF18_TEMAS=','function buGuideStep(')
].join('\n'),ctx);
const groups=ctx.buPrincipalVideoGroups(),g=groups[0],first=g.blocks[0],e=first.entries[0],topic=ctx.buGuideFind(first.id);
assert.equal(ctx.buBlockTone('1.1'),ctx.buBlockTone('2.1'));
assert.equal(new Set(['1.1','1.2','1.3','1.4','1.5'].map(ctx.buBlockTone)).size,5);
const list=ctx.buPrincipalVideoList(groups,g,e,{});
for(let i=1;i<=5;i++)assert.match(list,new RegExp('class="bu-video-block" data-bu-block-tone="'+i+'"'));
assert.match(list,/data-bu-block-tone="1" open><summary>[\s\S]*?Aula 01[\s\S]*?Aula 04[\s\S]*?Materiais de apoio \/ opcionais/);
const info=ctx.buVideoInfoHTML(e,{principal:true,yt:{id:'DP01U65Gntk'},topic,guideTopic:topic,check:'<input id="bu-hub-video-done">',extra:'OPTIONAL_LIST_ON_RIGHT',legacyNote:'NOTA_ANTIGA'});
assert.match(info,/bu-video-main-actions[\s\S]*?>Teoria<.*?>YouTube<.*?data-etapa="questoes" aria-label="Questões do bloco">Questões</);
assert.match(info,/id="bu-hub-video-done"/);assert.match(info,/data-id="gpodc"/);
assert.match(info,/<details class="bu-video-more"><summary>Materiais e atalhos/);
assert.match(info,/data-go="material-especifico"/);assert.match(info,/data-go="material-basico"/);assert.match(info,/NOTA_ANTIGA/);
assert(!info.includes('OPTIONAL_LIST_ON_RIGHT'),'os complementos não se repetem abaixo do vídeo');
const before=JSON.stringify(state);
const course=ctx.buTemaHTML(topic.b,{estudo:'TEORIA ESCRITA',pratica:'<!--BU_PRACTICE-->',rodape:'RODAPÉ'});
assert(!course.includes('class="bu-course-theme"'));assert(!course.includes('id="bu-tematica-start"'));
assert(course.includes('TEORIA ESCRITA')&&course.includes('id="bu-tematica-pratica"')&&course.includes('RODAPÉ'));
ctx.buTemaBind(topic.b);assert.equal(typeof practice.onclick,'function');practice.onclick();assert.equal(opened.r,'trilha-q-gpodc');assert.equal(opened.block,'gpodc');
assert.equal(JSON.stringify(state),before,'histórico intacto');
assert(ctx.buTemaHTML(topic.b,{mostrarTematica:true}).includes('id="bu-tematica-start"'),'motor antigo preservado, fora da interface padrão');
assert(!section('function buGuideProgressHTML','function buGuideProgressSlot').includes('Concluir os temas restantes'));
console.log('OK: cores consistentes, aulas e apoio no mesmo bloco, painel compacto, rota de questões do bloco, trilha sem aula temática e histórico preservado.');

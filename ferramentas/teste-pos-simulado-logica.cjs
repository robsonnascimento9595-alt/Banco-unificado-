const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const dir=path.join(__dirname,'..'),bank=JSON.parse(fs.readFileSync(path.join(dir,'dados/banco.json'),'utf8'));
const q=vm.runInNewContext(fs.readFileSync(path.join(dir,'dados/simulados/dpe-am-2027-02.js'),'utf8')+'\nwindow.BU_PREDITIVO_DPE_2027_02',{window:{}}).questoes;
const proof=Object.fromEntries(bank.provas.map(p=>[p.id,p]));
const state={fin:true,sent:{},confSent:{},why:{}};
const weak=new Set([7,13,20,25,43,51]);
for(const x of q){state.sent[x.id]=weak.has(x.num)?(x.a+1)%5:x.a;state.confSent[x.id]='certeza';if(weak.has(x.num))state.why[x.id]='Não sabia o conteúdo';}
state.confSent[q[13].id]='chute';state.confSent[q[9].id]='duvida';delete state.confSent[q[57].id];
const saved={'bu3-st-preditivo-dpe-am-2027-02':state},original=JSON.stringify(state),requests=[],launches=[];
const node=()=>({innerHTML:'',textContent:'',isConnected:true,disabled:false,onclick:null,events:{},addEventListener(k,f){this.events[k]=f;}});
let nodes={},html='';
const ctx=vm.createContext({window:{BU_PREDITIVO_DPE_2027_02:{questoes:q},BUProfessor:{close(){},lesson:(ctx,meta,start)=>launches.push({ctx,meta,start}),showLessonBoard(){}}},P:'bu3-',LS:{get:(k,d)=>structuredClone(saved[k]??d),set(k,v){saved[k]=structuredClone(v);return true;}},QL:bank.questoes,PROVAS:proof,SK:r=>'bu3-st-'+r,simOk:q=>['atualizada','nao_se_aplica'].includes(q.status_legislativo),canCorrect:q=>Number.isInteger(q.a),noEscopo:()=>true,buPreditivoSet:()=>({qs:q.map(x=>x.id)}),esc:String,pageWrap:(tab,title,h)=>{html=h;nodes={};},document:{getElementById:k=>nodes[k]??=node()},location:{hash:'#pos-simulado',protocol:'https:',hostname:'robsonnascimento9595-alt.github.io'},navigator:{onLine:true},fetch:async url=>{requests.push(url);return {ok:true,json:async()=>JSON.parse(fs.readFileSync(path.join(dir,url.split('?')[0]),'utf8'))}},AbortController,Response,console});
vm.runInContext(fs.readFileSync(path.join(dir,'pos-simulado.js'),'utf8'),ctx);const api=ctx.window.BUPosSimInit(ctx);
(async()=>{
 assert(api.ready());assert(api.card().includes('Minha aula pós-simulado'));
 api.page('pos-simulado');assert.match(html,/6 erros · 1 acertos por chute · 1 com dúvida · 1 sem confiança/);
 for(const key of ['gest','inst','jur','adm','cf','port']){
  api.dispose();ctx.location.hash='#pos-simulado/'+key;const n=requests.length;api.page('pos-simulado/'+key);assert.equal(requests.length,n);
  assert(html.includes('Aula dinâmica'));assert(html.includes('Videoaulas dos seus assuntos'));assert(!html.includes('youtube.com/watch'));
  await nodes['bu-pos-video-load'].onclick();
  const videoHTML=nodes['bu-pos-video-list'].innerHTML;
  assert.match(videoHTML,/youtube\.com\/watch\?v=/);assert.match(videoHTML,/títulos e descrições conferidos/);
  const expected={gest:'F-LxP4u5xe4',inst:'c-Q_b0VPWmo',jur:'pbZyWVIurIE',adm:'pdAEuiH0Rt4',cf:'fsPThkVglu8',port:'y7U0pH9p4OY'}[key];
  assert(videoHTML.includes(expected),key+' não mostrou tema correspondente');
  if(key==='gest')assert(!videoHTML.includes('SVLgpfVGkJQ'),'Tema sem dificuldade não deve aparecer');
  if(key==='inst')assert(videoHTML.includes('Conferência legislativa pendente'));
  assert.equal(requests.filter(x=>x.startsWith('dados/videos.json')).length,1);
  await nodes['bu-pos-board'].onclick();
  assert.equal(launches.at(-1).start,false);
  assert(launches.at(-1).meta.blockThemes.length>=1);
  assert(launches.at(-1).meta.blockThemes.every(t=>t.cards.some(c=>c[0]==='Exemplo prático')));
  const set=api.practiceSet('pos-q-'+key);assert(set.qs.every(id=>bank.questoes.some(q=>q.id===id)));
 }
 api.dispose();ctx.location.hash='#pos-simulado/gest';api.page('pos-simulado/gest');await nodes['bu-pos-start'].onclick();let l=launches.at(-1);assert.equal(l.start,true);assert.equal(l.meta.blockStart,0);
 nodes['bu-basic-board-slot'].events['bu-block-lesson-progress']({detail:{id:l.meta.id,next:1}});assert.equal(saved['bu3-pos-simulado-aula-v1'].gest.next,1);
 await nodes['bu-pos-restart'].onclick();assert.equal(saved['bu3-pos-simulado-aula-v1'].gest.next,0);
 assert.equal(JSON.stringify(saved['bu3-st-preditivo-dpe-am-2027-02']),original);
 const missing=structuredClone(state);for(const x of q){missing.sent[x.id]=x.a;missing.confSent[x.id]='certeza';}
 const q15=q.find(x=>x.num===15);missing.confSent[q15.id]='chute';saved['bu3-st-preditivo-dpe-am-2027-02']=missing;
 api.dispose();ctx.location.hash='#pos-simulado/inst';api.page('pos-simulado/inst');await nodes['bu-pos-video-load'].onclick();
 assert.match(nodes['bu-pos-video-list'].innerHTML,/Sem videoaula específica localizada:.*Q15/);
 assert(!nodes['bu-pos-video-list'].innerHTML.includes('youtube.com/watch'));
 saved['bu3-st-preditivo-dpe-am-2027-02']=state;assert.equal(JSON.stringify(state),original);
 console.log('OK: seis matérias, classificação, conteúdo sob demanda, seleção FCC, lousa, reinício e progresso; respostas intactas.');
})().catch(e=>{console.error(e);process.exitCode=1});

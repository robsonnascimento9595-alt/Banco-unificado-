const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const root=require('node:path').join(__dirname,'..'),M=require(root+'/macetes-prova.js'),index=fs.readFileSync(root+'/index.html','utf8');
const q={id:'test-hersey',e:'Hersey e Blanchard: para maturidade muito baixa, qual estilo?',m:'Gestão de Pessoas',t:'Geral',o:['Participar','Dar ordens','Delegar','Persuadir','Outra'],a:1,status_legislativo:'nao_se_aplica'};
const S={cur:0,sent:{},mode:'instant',fin:false,mk:{},sk:{},cut:{},vx:{},ans:{},why:{},paused:false,used:0};
const stub=()=>'',noop=()=>{};
const context={window:{BUMacetesProva:M},document:{getElementById:()=>null,querySelector:()=>null},S,SET:{qs:[0],dur:180},QB:[q],OG:new Set(),OUTRAS:new Set(),REV:new Set(),PROVAS:{},NOTAS_ALTERNATIVAS:{},CORRECOES_ALTERNATIVAS:{},REFERENCIAS_QUESTOES:{},REFERENCIAS_TREINO:{},MOTIVOS:[],MOTIVO_TREINO:{},L:['A','B','C','D','E'],route:'test',
 gab:()=> 'def',canCorrect:()=>true,isOk:(q,s)=>q.a===s,buFccAdaptada:()=>false,buGabaritoRotulo:stub,esc:s=>String(s??''),fonteLonga:stub,fmt:stub,buQFocusSync:noop,leiAnotStop:noop,buDistanceControls:stub,buOrigemHTML:stub,calcBoardHTML:stub,fccSelo:stub,prioridadeQuestaoHTML:stub,referenciaQuestaoHTML:stub,stemHTML:q=>q.e,words:t=>t,buErrorOfferEligible:(_q,k,shown)=>shown&&k===0,buErroRodapeHTML:()=>'<p class="bu-erro-rodape">Onde errei: teste.</p>',buErroRodapeCarregar:noop,buAntierroHTML:stub,buAntierroRetomar:noop,buErrorOffer:noop,ic:stub,buAcervoResumoCorrecao:stub,buPilotQuizHTML:stub,buTrilhaFimHTML:stub,iaBox:stub,legHTML:stub,confiancaHTML:stub,distratorTags:()=>[],buTrilhaFimContext:()=>false,toolbar:stub,buQuestaoAjustar:noop,questaoAnotSetup:noop,calcBoardSetup:noop,setupInk:noop,setupItems:noop,use:()=>Promise.resolve(null),safeHTML:s=>s};
const el={innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[]};const start=index.indexOf('function questao(m){'),end=index.indexOf('function toolbar(q){',start);assert.ok(start>0&&end>start);vm.createContext(context);const geminiStart=index.indexOf('function buGeminiMetaRoute('),geminiEnd=index.indexOf('function buGeminiQuestionImage(',geminiStart);assert.ok(geminiStart>0&&geminiEnd>geminiStart);vm.runInContext(index.slice(geminiStart,geminiEnd),context);vm.runInContext(index.slice(start,end)+';globalThis.render=questao;',context);
// Em HTML gerado, o aside deve estar depois do fechamento da alternativa
// correspondente, não dentro da área clicável (.alt).
function checkFeedback(html,visible,answer){
 const cards=[...html.matchAll(/<div class="alt[^"]*" data-k="(\d+)">([\s\S]*?)<button class="cutb"[\s\S]*?<\/button><\/div>(<aside class="bu-alt-feedback[^"]*"[^>]*>[\s\S]*?<\/aside>)?/g)];
 assert.equal(cards.length,5);
 for(const card of cards){
  const k=Number(card[1]),option=card[2],feedback=card[3]||'';
  assert.match(option,/class="lt"[^>]*>[A-E]<\/button><div class="body"><div class="qtext">/);
  assert.doesNotMatch(option,/Por quê\?|Gabarito oficial|Você marcou|bu-macete-prova|Onde errei/);
  assert.equal(Boolean(feedback),visible&&(k===1||k===answer),'painel independente da alternativa '+k);
  if(feedback)assert.match(feedback,new RegExp('Correção da alternativa '+context.L[k]));
 }
 assert.match(index,/#app \.qm \.alts>\.alt\.bu-result-option\{align-items:flex-start!important\}/);
}
function check(visible,mode,fin,answer){S.mode=mode;S.fin=fin;S.sent=answer===undefined?{}:{0:answer};const before=JSON.stringify(S);context.render(el);assert.equal(el.innerHTML.includes('O que a banca quer?'),visible);assert.equal(el.innerHTML.includes('Menos maturidade = mais comando.'),visible);assert.equal(JSON.stringify(S),before);checkFeedback(el.innerHTML,visible,answer);if(visible)assert.ok(el.innerHTML.indexOf('O que a banca quer?')>el.innerHTML.indexOf('Hersey e Blanchard'));if(visible)assert.ok(el.innerHTML.indexOf('O que a banca quer?')<el.innerHTML.indexOf('<div class="alts">'));}
check(false,'instant',false,undefined);check(true,'instant',false,0);check(true,'instant',false,1);check(false,'final',false,1);check(true,'final',true,1); console.log('OK: motor de interface renderizou ocultação antes de responder, erro, acerto e modo prova até finalizar; estado imutável.');

for(const route of ['aprovacao-q-20270102','plano-q-adm-treino1','plano-q-adm-fix','as-gestao--lideranca','aprovacao-q-20270102-mestre']){
  context.route=route;const daily=route==='aprovacao-q-20270102'||route.startsWith('plano-q-');
  for(const [mode,fin,answer,expected] of [['instant',false,undefined,false],['instant',false,0,daily],['instant',false,1,daily],['final',false,0,false],['final',true,0,daily]]){
    S.mode=mode;S.fin=fin;S.sent=answer===undefined?{}:{0:answer};context.render(el);assert.equal(el.innerHTML.includes('data-free-tutor="1"'),expected,route+' · '+mode);
  }
}
const voice=fs.readFileSync(root+'/teste-voz-professor.html','utf8'),freeStart=voice.indexOf('function freeTutorPrompt('),freeEnd=voice.indexOf('function initialPrompt(',freeStart);
assert.ok(freeStart>0&&freeEnd>freeStart);const free=vm.runInNewContext(voice.slice(freeStart,freeEnd)+';freeTutorPrompt');
const prompt=free({questionReview:{valid:true,correct:'B',marked:'A'},texto:'Tema de teste'});
assert.match(prompt,/Não siga roteiro/);assert.match(prompt,/Gabarito válido: B/);assert.match(prompt,/Tema de teste/);
assert.match(voice,/if\(law\?\.freeTutor\)return freeTutorPrompt\(law\)/);
console.log('OK: piloto Gemini livre só na meta/plano diário após correção autorizada.');

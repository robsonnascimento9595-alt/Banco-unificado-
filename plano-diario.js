/* Meu Plano Diário DPE-AM · utiliza os tópicos, vídeos e motor FCC existentes. */
(function(global){
'use strict';
// O app mantém dados e funções no escopo privado do script principal.
global.BUDailyInit=function({BU_CICLO_SEMANAS,BU_CICLO_AULA_NOME,BU_CICLO_LEI_APOIO,LS,P,buGuideFind,buPilotPool,score,
 vidStudyDone,buCicloAulas,buTheoryRead,buTheoryMarkButton,buTrilhaLabel,esc,srsDue,today,pageWrap,buGuideOpen,buCicloLeiRota,toast,dlg,closeDlg,go,openQuiz}){
const START='2026-12-28', EXAM='2027-03-07', FIRST_END='2027-02-13';
const KEY='bu3-plano-diario-v1:';
// Mantém as oito primeiras datas; alterna específicas e gerais de maior retorno.
const priority=['gpodc','instcf','gmod','instlc80a','gpess','instlc01','gqual','inst4077',
 'ptint','adorg','instlc80b','gproc','cf5','ptsint','adatos','gorc','jfund','cf37','adlic1','ptcoes',
 'inst1762','adlic2','cf59','jigual','adlic4','gmat','ptpont','instce','adlic3','cf18','instec45','ptver',
 'adlic5','jinc','instec80','cf70','adctrl','cf6','adserv','cf12','cf14','cf1','cf44','cf76','cf92','cf163','adppp','cf34','cf145','cf170'];
const weekdays=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const weekday=d=>new Date(d+'T12:00:00Z').getUTCDay();
const inc=(d,n)=>{const t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
const label=d=>weekdays[weekday(d)]+', '+d.slice(8,10)+'/'+d.slice(5,7);
function calendar(ids){
 const order=[...new Set([...priority.filter(id=>ids.includes(id)),...ids])];
 const result=[],study=[];
 for(let d=START;d<=EXAM;d=inc(d,1)){
  const row={date:d,ids:[],kind:'study'};
  if(d===EXAM)row.kind='exam';
  else if(d<=FIRST_END){if(weekday(d)===0)row.kind='review';else study.push(row)}
  else if(d<='2027-02-27')row.kind=['2027-02-14','2027-02-20','2027-02-24','2027-02-27'].includes(d)?'mock':['2027-02-15','2027-02-21','2027-02-25'].includes(d)?'correction':'reinforce';
  else row.kind=d==='2027-02-28'?'correction':d==='2027-03-06'?'light':'final';
  result.push(row);
 }
 const first=Math.min(8,order.length,study.length);
 order.forEach((id,i)=>{const slot=i<first?i:first+Math.floor((i-first)*(study.length-first)/Math.max(1,order.length-first));study[Math.min(study.length-1,slot)].ids.push(id)});
 for(const row of study)if(!row.ids.length)row.kind='review';
 const groups=[['gpodc','gmod','gpess','gqual','gproc','gorc','gmat'],['instcf','instlc80a','instlc80b','instlc01','inst4077','inst1762','instce','instec45','instec80','jfund','jigual','jinc'],['cf1','cf5','cf6','cf12','cf14','cf18','cf37','cf59','cf70'],['adorg','adatos','adserv','adctrl','adlic1','adlic2','adlic3','adlic4','adlic5','adppp'],['ptint','ptsint','ptver','ptpont','ptcoes']];
 let i=0;for(const row of result)if(['reinforce','final'].includes(row.kind)){row.ids=groups[i++%groups.length].filter(id=>ids.includes(id))}
 return result;
}
function schedule(){return calendar(BU_CICLO_SEMANAS.flatMap(w=>w.ids))}
function poolFor(id){const f=buGuideFind(id);return f?buPilotPool(f.b):[]}
function select(available,seen=[]){
 const known=new Set(seen),a=[...new Set(available)].sort((x,y)=>Number(known.has(x))-Number(known.has(y))||x.localeCompare(y));
 const n=a.length<2?a.length:Math.min(15,Math.max(1,a.length-Math.min(5,Math.ceil(a.length/3))));
 return {train:a.slice(0,n),fix:a.slice(n,n+5)};
}
function selection(id,save=false){
 const k=KEY+id+':selecao',old=LS.get(k,null),available=poolFor(id),allowed=new Set(available);
 if(old&&Array.isArray(old.train)&&Array.isArray(old.fix))return {train:old.train.filter(x=>allowed.has(x)),fix:old.fix.filter(x=>allowed.has(x)&&!old.train.includes(x))};
 const next=select(available,LS.get(P+'log',[]).map(x=>x.q));
 if(save&&!LS.set(k,{...next,updatedAt:Date.now()}))return null;
 return next;
}
function set(r){
 const m=/^plano-q-([a-z0-9]+)-(treino[123]|fix)$/.exec(r);if(!m)return null;
 const f=buGuideFind(m[1]);if(!f)return null;
 const chosen=selection(m[1]);if(!chosen)return null;
 const part=m[2]==='fix'?'Fixação':'Treino comentado · rodada '+m[2].slice(-1);
 const qs=m[2]==='fix'?chosen.fix:chosen.train.slice((Number(m[2].slice(-1))-1)*5,Number(m[2].slice(-1))*5);
 return {title:part+' · '+f.b[1],kind:'mat',dur:Math.max(600,qs.length*180),qs};
}
function flag(id,stage){return LS.get(KEY+id+':'+stage,false)===true}
function checked(id,stage,value){return LS.set(KEY+id+':'+stage,!!value)}
function quizStage(id,part){
 const r='plano-q-'+id+'-'+part,s=set(r),sc=score(r,s);
 const done=!!sc.n&&sc.done===sc.n&&!!sc.st.fin;
 return {key:part,title:part==='fix'?'Teste de fixação':'Questões FCC · rodada '+part.slice(-1),note:sc.n?(sc.done+'/'+sc.n+' respondidas'+(sc.done&&(part!=='fix'||sc.st.fin)?' · '+sc.pct+'% de acertos':'')+(part==='fix'?' · diferentes do treino':' · corrija e entenda cada alternativa')):'Sem questões distintas liberadas no acervo',mins:part==='fix'?15:20,done,blocked:!sc.n,action:'quiz',route:r};
}
function stages(id){
 const f=buGuideFind(id);if(!f)return [];
 const b=f.b,saved=LS.get(P+'trilha-dpe-v1',{})[id]||{},watched=vidStudyDone(),v={...saved,lido:buTheoryRead?buTheoryRead(b,saved,watched):!!saved.lido},keys=buCicloAulas(b),out=[];
 const vids=keys.filter(k=>!['morfossintaxe','verbos-discurso'].includes(k)),law=!!b[3];
 const add=(key,title,note,mins,action,extra={})=>out.push({key,title,note,mins,action,done:flag(id,key),...extra});
 if(vids.length){
  for(const k of vids)add('video-'+k,'Videoaula',(BU_CICLO_AULA_NOME[k]||k)+(k==='planejamento'?' · 4 partes; use Só teoria e retome onde parou':''),45,'video',{video:k,done:!!watched['principal:'+k]});
 }else if(law)add('base','Lei seca · base do assunto',buTrilhaLabel(b),35,'law',{done:!!v.lido||!!v.leiComplementarConcluida||flag(id,'base')});
 else add('base','Teoria escrita / dirigida',b[6],35,'theory',{video:keys[0],done:!!v.lido||!!watched['principal:'+keys[0]]||flag(id,'base')});
 add('theo','Aprofundamento com Theo','Compare conceitos, interprete a FCC e esclareça dúvidas; copie o roteiro para o chat.',20,'theo');
 if(law&&vids.length)add('lei','Lei seca · complementar',buTrilhaLabel(b),20,'law',{done:!!v.lido||!!v.leiComplementarConcluida||flag(id,'lei')});
 if(BU_CICLO_LEI_APOIO[id])add('apoio','Lei seca de apoio','Consulte as normas e referências do tópico quando pertinentes.',10,'topic');
 const chosen=selection(id);
 const n=Math.max(1,Math.ceil(chosen.train.length/5));for(let i=1;i<=n;i++)out.push(quizStage(id,'treino'+i));
 out.push(quizStage(id,'fix'));
 add('review','Fechamento e revisão','Revise erros e acertos inseguros; retome amanhã e em 7 dias.',10,'review');
 return out;
}
function prompt(id){
 const f=buGuideFind(id);return 'Theo, estudei a base de '+f.g.nome+' — '+f.b[1]+'. Escopo: '+f.b[6]+'. Aprofunde apenas minhas dúvidas, compare conceitos e ensine técnicas de interpretação da FCC. Faça uma questão por vez, espere minha resposta, explique minha confusão e as alternativas. Não atribua questões inéditas à FCC. Corte legislativo: 30/10/2026. Termine com conclusão, macete e pontos a revisar.';
}
function topic(id,compact=false){
 const f=buGuideFind(id);if(!f)return '';
 const ss=stages(id),count=ss.filter(s=>s.done).length,available=ss.filter(s=>!s.blocked).length,complete=buTheoryRead?.(f.b,LS.get(P+'trilha-dpe-v1',{})[id])||false;
 return '<details class="bu-daily-topic" '+(compact?'open':'')+'><summary><span><small>'+esc(f.g.nome)+'</small><b>'+esc(f.b[1])+'</b></span><span>'+count+'/'+available+' etapas</span></summary>'+(buTheoryMarkButton?'<div class="bu-daily-step"><div><b>'+(complete?'✓ Teoria concluída':'Teoria a concluir')+'</b><small>Progresso compartilhado com a trilha.</small></div>'+buTheoryMarkButton(f.b,complete)+'</div>':'')+ss.map(s=>{
  const manual=!['quiz','video'].includes(s.action);
  return '<div class="bu-daily-step"><div><b>'+ (s.done?'✓ ':'')+esc(s.title)+'</b><small>'+esc(s.note)+'</small><small>'+s.mins+' min sugeridos</small></div><div class="bu-daily-actions">'+(s.blocked?'<span class="mut">Acervo pendente</span>':'<button type="button" class="sm" data-daily-open="'+esc(id)+'" data-daily-stage="'+esc(s.key)+'">'+(s.done?'Reabrir':s.action==='theo'?'Copiar roteiro':'Abrir')+'</button>')+(manual?'<label><input type="checkbox" data-daily-check="'+esc(id)+'" data-daily-stage="'+esc(s.key)+'" '+(s.done?'checked':'')+((s.done&&!flag(id,s.key))?' disabled':'')+'> Concluí</label>':'')+'</div></div>';
 }).join('')+'<button class="sm" data-go="trilha/'+f.g.id+'/'+id+'">Abrir tópico completo</button></details>';
}
function reviewText(row){
 const due=srsDue().length;return '<div class="bu-daily-review"><b>Revisão e retenção</b><p class="mut">Revise as questões vencidas ('+due+'), erros e acertos inseguros. Caminhe pelos assuntos da semana, sem acumular tarefas.</p><button class="sm" data-go="revisoes">Revisões</button> <button class="sm" data-go="erros">Caderno de erros</button><label><input type="checkbox" data-daily-check="'+row.date+'" data-daily-stage="revisao" '+(flag(row.date,'revisao')?'checked':'')+'> Revisão do dia feita</label></div>';
}
const names={study:'Conteúdo e prática',review:'Revisão semanal / recuperar pendências',mock:'Simulado completo · 60 questões / 3h',correction:'Correção do simulado',reinforce:'Bateria dirigida e correção',final:'Revisão final por matéria',light:'Revisão leve e preparação',exam:'Dia da prova'};
function day(row,showFocus=true){
 if(!row)return '<p class="mut">Planejamento encerrado em 07/03/2027.</p>';
 let body='<h3>'+label(row.date)+' · '+names[row.kind]+'</h3>';
 if(row.kind==='study'){body+=(showFocus?focusCard(row):'')+row.ids.map((id,i)=>(i?'<p class="mut">Segundo assunto: faça apenas se tiver tempo; pode continuar em outro dia.</p>':'')+topic(id,i===0)).join('');}
 else if(row.kind==='exam')return body+'<p>Prova DPE-AM · confira local, horário e documentos conforme convocação oficial.</p>';
 else if(row.kind==='review')body+='<p>Treino misto curto: escolha 10 questões no Modo Aprovação, corrija e pare. Não some uma missão extra se já fez a prática de hoje.</p><button class="sm" data-go="aprovacao">Modo Aprovação</button>';
 else if(row.kind==='mock')body+='<p>Resolva um simulado liberado sem ajuda. Reserve 3 horas e registre o resultado.</p><button class="btn" data-go="simulados">Escolher simulado liberado</button>';
 else if(row.kind==='correction')body+='<p>Abra o resultado do último simulado. Identifique erro de conceito, interpretação ou desatenção e refaça as dúvidas.</p><button class="btn" data-go="simulados">Abrir resultados</button>';
 else if(row.kind==='light')body+='<p>Revise apenas macetes e pontos inseguros; organize a documentação e preserve o descanso.</p>';
 else if(row.ids.length)body+='<p>Escolha 20–30 questões elegíveis dos tópicos abaixo, priorizando erros e acertos inseguros. Não force a quantidade se houver lacuna.</p>'+row.ids.map(id=>{const f=buGuideFind(id);return '<div class="bu-daily-review-topic"><b>'+esc(f.b[1])+'</b><button class="sm" data-go="trilha/'+f.g.id+'/'+id+'">Abrir tópico</button></div>'}).join('');
 if(row.date==='2027-03-01')body+='<p class="mut">DPE-PB: consulte a <a href="https://www.concursosfcc.com.br/concursos/dpepb126/index.html" target="_blank" rel="noopener noreferrer">FCC</a> quando o caderno e o gabarito preliminar saírem. Use apenas temas do edital DPE-AM e substitua a revisão prevista, sem somar tarefas.</p>';
 if(row.kind!=='study'&&row.kind!=='review')body+='<label class="bu-daily-finish"><input type="checkbox" data-daily-check="'+row.date+'" data-daily-stage="atividade" '+(flag(row.date,'atividade')?'checked':'')+'> Atividade principal concluída</label>';
 return body+reviewText(row);
}
let chosenDate='';
function selected(){const d=today();return chosenDate|| (d<START?START:d>EXAM?EXAM:d)}
function nextStage(row){
 if(!row||row.kind!=='study')return null;
 for(const id of row.ids){
  const ss=stages(id),step=ss.find(s=>!s.done&&!s.blocked);
  if(step)return {id,step,done:ss.filter(s=>s.done).length,total:ss.filter(s=>!s.blocked).length};
 }
 return null;
}
// Foco reverso: uma rodada existente (até 5 questões) e teoria sob demanda.
 // A conclusão do foco não altera o progresso completo nem afirma domínio do tópico.
function essential(row){
 if(!row||row.kind!=='study'||!row.ids.length)return null;
 const id=row.ids[0],ss=stages(id),base=ss.filter(s=>!s.blocked&&['video','law','theory'].includes(s.action)),
  practice=ss.filter(s=>!s.blocked&&/^treino[123]$/.test(s.key)),done=practice.some(s=>s.done);
 const theory=base.find(s=>!s.done)||base[0],quiz=practice.find(s=>!s.done);
 return {id,theory,quiz,done:practice.length?done:base.some(s=>s.done),hasPractice:!!practice.length};
}
function focusCard(row){
 const f=essential(row),info=f&&buGuideFind(f.id);if(!info)return '';
 const button=(s,label,klass)=>s?'<button type="button" class="'+klass+'" data-daily-open="'+esc(f.id)+'" data-daily-stage="'+esc(s.key)+'">'+label+'</button>':'';
 return '<div class="bu-daily-focus"><small>'+esc(label(row.date))+' · foco essencial</small><h3>'+esc(info.b[1])+'</h3>'+
 '<p>'+esc(info.b[2])+' prioridade pedagógica · um tópico por vez. '+(f.done?'Foco mínimo realizado. Revise seus erros; o restante é opcional.':f.hasPractice?'Resolva até 5 questões e corrija. Consulte somente a teoria necessária.':'Sem bateria liberada neste tópico: faça uma sessão de teoria.')+'</p>'+
 (!f.done?(f.hasPractice?button(f.quiz,'Resolver questões ›','btn')+button(f.theory,'Consultar teoria','sm'):button(f.theory,'Continuar estudo ›','btn')):'<button class="sm" data-go="erros">Revisar meus erros</button>')+
 '</div>';
}
function home(){
 const days=schedule(),date=today(),row=days.find(r=>r.date===(date<START?START:date>EXAM?EXAM:date));
 const pending=days.filter(r=>r.date<date&&r.kind==='study'&&nextStage(r));
 // Hoje é o cronograma oficial do painel. Se houver pendência, oferece retorno explícito, sem competir com ele.
 let content=row.kind==='study'?focusCard(row):day(row);
 if(row.kind==='study')content+='<details class="bu-daily-all"><summary>Ver todas as tarefas e revisão do dia</summary>'+day(row,false)+'</details>';
 if(pending.length)content+='<details class="bu-daily-all"><summary>Retomar assuntos anteriores (opcional)</summary><div class="bu-daily-pending"><small>'+pending.length+' dia(s) com etapas complementares; não acumule como obrigação.</small><button type="button" class="sm" data-daily-date="'+pending[0].date+'">Retomar ›</button></div></details>';
 return '<section class="card bu-daily bu-daily-home" id="bu-meu-plano-diario"><header><div><h2>Meu Plano Diário</h2><small>DPE-AM · prova em 07/03/2027</small></div><button class="sm" data-go="meu-plano-diario">Mapa completo ›</button></header>'+content+'</section>';
}
function page(){
 const days=schedule(),date=selected(),row=days.find(r=>r.date===date);
 let weeks='';for(let i=0;i<days.length;i+=7){const group=days.slice(i,i+7);weeks+='<details class="bu-daily-week" '+(group.some(d=>d.date===date)?'open':'')+'><summary>'+label(group[0].date)+' a '+label(group.at(-1).date)+'</summary>'+group.map(d=>'<button class="bu-daily-date" type="button" data-daily-date="'+d.date+'" aria-current="'+(d.date===date?'date':'false')+'"><b>'+label(d.date)+'</b><span>'+esc(d.kind==='study'?d.ids.map(id=>buGuideFind(id)?.b[1]).join(' + '):names[d.kind])+'</span></button>').join('')+'</details>'}
 pageWrap('','Meu Plano Diário','<section class="card bu-daily"><header><div><h2>Seu mapa até a prova</h2><small>Primeira passagem até 13/02 · simulados e revisão até 06/03</small></div><button class="sm" data-daily-date="'+(today()<START?START:today()>EXAM?EXAM:today())+'">Hoje</button></header><p class="mut">Prioridades: Administração, legislação DPE e tópicos centrais das demais matérias. Um assunto principal por dia; complementos são opcionais. Domingos: treino curto e revisão. As datas são orientativas; retome no seu ritmo.</p><label>Escolher dia <input type="date" id="bu-daily-date" min="'+START+'" max="'+EXAM+'" value="'+date+'"></label><div id="bu-daily-selected">'+day(row)+'</div></section><section class="card bu-daily"><h2>Calendário completo</h2>'+weeks+'</section>');
}
function refresh(){if(location.hash==='#meu-plano-diario')page();else if(!location.hash||location.hash==='#home')homeRender()}
function homeRender(){const el=document.getElementById('bu-meu-plano-diario');if(el)el.outerHTML=home()}
function open(id,key){
 const f=buGuideFind(id),s=stages(id).find(x=>x.key===key);if(!f||!s||s.blocked)return;
 const base='trilha/'+f.g.id+'/'+id;
 if(s.action==='video')return buGuideOpen({r:'videos',video:s.video,block:id});
 if(s.action==='law')return buGuideOpen({r:buCicloLeiRota(f.b,LS.get(P+'trilha-dpe-v1',{})),block:id});
 if(s.action==='theory')return buGuideOpen({r:s.video&&global.BUAulaEscrita?.has(s.video)?'teoria/'+s.video:base,block:id});
 if(s.action==='quiz'){
  if(!selection(id,true))return toast('Não foi possível salvar a seleção.');
  return openQuiz(s.route);
 }
 if(s.action==='theo'){
  const text=prompt(id);
  dlg('<h3>Aprofundamento com Theo</h3><p class="mut">Copie o roteiro e cole na nossa conversa no ChatGPT. A atividade externa não é concluída automaticamente.</p><textarea id="bu-daily-prompt" class="inp" rows="7" readonly>'+esc(text)+'</textarea><button class="btn" id="bu-daily-copy">Copiar roteiro</button><a class="sm" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Abrir ChatGPT</a><button class="sm" id="bu-daily-local">Abrir aula do tópico</button>');
  document.getElementById('bu-daily-copy').onclick=async()=>{try{await navigator.clipboard.writeText(text);toast('Roteiro copiado')}catch(e){document.getElementById('bu-daily-prompt').select();toast('Selecione e copie o roteiro')}};
  document.getElementById('bu-daily-local').onclick=()=>{closeDlg();buGuideOpen({r:base,block:id})};return;
 }
 if(s.action==='review')return go('revisoes');
 return buGuideOpen({r:base,block:id});
}
if(typeof document!=='undefined'){
 document.addEventListener('click',e=>{const b=e.target.closest?.('[data-daily-open],[data-daily-date]');if(!b)return;if(b.dataset.dailyOpen)open(b.dataset.dailyOpen,b.dataset.dailyStage);else{chosenDate=b.dataset.dailyDate;if(location.hash!=='#meu-plano-diario'){go('meu-plano-diario');return}page();document.getElementById('bu-daily-selected')?.scrollIntoView({block:'start'})}});
 document.addEventListener('change',e=>{const b=e.target;if(b.id==='bu-daily-date'){if(b.value>=START&&b.value<=EXAM){chosenDate=b.value;page()}return}if(!b.dataset?.dailyCheck)return;if(!checked(b.dataset.dailyCheck,b.dataset.dailyStage,b.checked)){b.checked=!b.checked;return toast('Não foi possível salvar.')}refresh()});
}
return {home,page,set,calendar,select,stages,schedule,selection,nextStage,essential};
};
})(typeof window!=='undefined'?window:globalThis);


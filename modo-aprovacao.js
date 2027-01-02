/* Modo Aprovação DPE-AM: planejamento local, sem serviço de IA nem histórico paralelo. */
(function(root){
'use strict';
const EXAM='2027-03-07', INTERVALS=[1,3,7,15,30];
const insecure=a=>!!a?.ok&&['duvida','chute'].includes(a.conf);
const dayPlus=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const eligible=(q,p)=>!!q&&p?.banca==='FCC'&&q.origem!=='autoral'&&!q.anulada&&Number.isInteger(q.a)&&q.a>=0&&q.a<5&&Array.isArray(q.o)&&q.o.length===5&&['atualizada','nao_se_aplica'].includes(q.status_legislativo);
/* FSRS-4.5: implementação das equações públicas, parâmetros padrão.
 * Referência e aviso MIT: docs/FSRS.md. Sem dependências ou chamadas remotas.
 * O histórico contém apenas datas, então agrupa tentativas do mesmo dia
 * pela pior avaliação (não confunde repetição imediata com retenção).
 */
const W=[0.4872,1.4003,3.7145,13.8206,5.1618,1.2298,0.8975,0.031,1.6474,0.1367,1.0461,2.1072,0.0793,0.3246,1.587,0.2272,2.8755];
const FACTOR=19/81, DAY=86400000, clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const validDay=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const daysBetween=(a,b)=>Math.max(0,(Date.parse(b)-Date.parse(a))/DAY);
const rating=a=>!a.ok||a.conf==='chute'?1:a.conf==='certeza'?3:2;
const recall=(s,t)=>Math.pow(1+FACTOR*Math.max(0,t)/s,-.5);
function fsrsStep(card,g,day){
 if(!card)return {s:W[g-1],d:clamp(W[4]-(g-3)*W[5],1,10),day,g,reps:1,lapses:+(g===1)};
 const {s,d}=card,r=recall(s,daysBetween(card.day,day));
 const next=g===1?Math.min(s,W[11]*Math.pow(d,-W[12])*(Math.pow(s+1,W[13])-1)*Math.exp(W[14]*(1-r))):s*(1+Math.exp(W[8])*(11-d)*Math.pow(s,-W[9])*Math.expm1(W[10]*(1-r))*(g===2?W[15]:g===4?W[16]:1));
 return {s:clamp(next,.01,36500),d:clamp(W[7]*W[4]+(1-W[7])*(d-W[6]*(g-3)),1,10),day,g,reps:card.reps+1,lapses:card.lapses+(g===1?1:0)};
}
function fsrsCards(pool,log,day){
 const ids=new Set(pool.map(q=>q.id)),events=new Map(),cards=new Map();
 for(const a of log){if(!ids.has(a.q)||![0,1,true,false].includes(a.ok)||!validDay(a.d)||a.d>day)continue;
  if(!events.has(a.q))events.set(a.q,new Map());
  const ds=events.get(a.q),g=rating(a);ds.set(a.d,Math.min(g,ds.get(a.d)??4));
 }
 for(const [id,ds] of events){let c;for(const [d,g] of [...ds].sort(([a],[b])=>a.localeCompare(b)))c=fsrsStep(c,g,d);cards.set(id,c)}
 return cards;
}
function fsrsDueDate(c,day){
 const target=.90,interval=c.g===1?1:Math.max(1,Math.round(c.s/FACTOR*(Math.pow(target,-2)-1)));
 const due=dayPlus(c.day,interval);
 // Antes da prova, nenhuma revisão devida depois dela é perdida.
 // Última revisão no máximo em 06/03; no dia da prova e depois, calendário normal.
 const cap=dayPlus(EXAM,-1);
 return day<EXAM&&c.day<cap&&due>cap?cap:due;
}
function fsrsReviews(pool,log,legacy,day){
 const cards=fsrsCards(pool,log,day),out={...legacy};
 for(const [id,c] of cards){
  let due=fsrsDueDate(c,day);
  const old=legacy[id];
  // Migração não posterga revisões já cadastradas. Novas respostas
  // passam a gravar o calendário FSRS na chave existente.
  if(old&&!old.fsrs&&validDay(old.due)&&old.due<due)due=old.due;
  out[id]={l:c.g===1?0:Math.min(4,c.reps-1),due,fsrs:true};
 }
 return out;
}
function memoryProfile(pool,log,day,group){
 const cards=fsrsCards(pool,log,day),topics=new Map(),last=new Map();
 const key=q=>q.m+' / '+(q.t||'Geral');
 const valid=log.filter(a=>[0,1,true,false].includes(a.ok)&&validDay(a.d)&&a.d<=day).sort((a,b)=>a.d.localeCompare(b.d));
 for(const a of valid)last.set(a.q,a);
 for(const q of pool){
  const k=key(q),t=topics.get(k)||{name:k,total:0,reviewed:0,secure:0,wrong:0,insecure:0,retentionSum:0,examSum:0,lapses:0,weight:group(q)==='especificas'?2:1,distinctDays:new Set(),due:0};
  t.total++;const c=cards.get(q.id),a=last.get(q.id);
  if(c&&a){t.reviewed++;t.retentionSum+=recall(c.s,daysBetween(c.day,day));t.examSum+=recall(c.s,daysBetween(c.day,day<EXAM?EXAM:day));t.lapses+=c.lapses;t.due+=+(fsrsDueDate(c,day)<=day);
   if(!a.ok)t.wrong++;else if(a.conf==='certeza'&&c.g===3){t.secure++;t.distinctDays.add(a.d)}else t.insecure++;
  }
  topics.set(k,t);
 }
 const max=new Map();for(const t of topics.values()){const m=t.name.split(' / ')[0];max.set(m,Math.max(max.get(m)||0,t.total))}
 for(const t of topics.values()){
  t.retention=t.reviewed?t.retentionSum/t.reviewed:null;t.examRetention=t.reviewed?t.examSum/t.reviewed:null;
  t.mastery=t.reviewed?t.secure/t.reviewed:null;
  // Incidência relativa observada no acervo elegível, não frequência futura.
  t.incidence=t.total/(max.get(t.name.split(' / ')[0])||1);
  t.priority=t.weight*(.5+.5*t.incidence);
 }
 return {cards,topics};
}

function history(pool,log,group){
 const ids=new Map(pool.map(q=>[q.id,q])),last=new Map(),attempts=new Map();
 for(const a of log){if(!ids.has(a.q)||![0,1,true,false].includes(a.ok))continue;last.set(a.q,a);attempts.set(a.q,(attempts.get(a.q)||0)+1)}
 const topics=new Map(),subjects=new Map(),groups=new Map();
 for(const q of ids.values()){
  const a=last.get(q.id);
  for(const [map,key] of [[topics,q.m+' / '+(q.t||'Geral')],[subjects,q.m],[groups,group(q)]]){
   const s=map.get(key)||{name:key,total:0,n:0,ok:0,uncertain:0};s.total++;if(a){s.n++;s.ok+=Number(!!a.ok);s.uncertain+=Number(insecure(a))}map.set(key,s);
  }
 }
 const assessed=[...last.values()];
 return {last,attempts,topics,subjects,groups,n:last.size,ok:assessed.filter(a=>a.ok).length,uncertain:assessed.filter(insecure).length,available:ids.size};
}
function plan(pool,log,srs,day,group,count=20){
 const h=history(pool,log,group),mem=memoryProfile(pool,log,day,group),buckets=new Map(),chosen=[],used=new Set();
 const reason=q=>{const a=h.last.get(q.id);return srs[q.id]?.due<=day?'Revisão vencida':a&&!a.ok?'Erro anterior':insecure(a)?'Acerto inseguro':!a?'Questão nova':'Manutenção'};
 const topic=q=>q.m+' / '+(q.t||'Geral');
 const rank=q=>{const a=h.last.get(q.id),t=h.topics.get(topic(q)),r=reason(q);
  const base={'Revisão vencida':100,'Erro anterior':75,'Acerto inseguro':65,'Questão nova':45,'Manutenção':10}[r];
  const weak= t.n?20*(1-(t.ok-t.uncertain*.5)/t.n):12;
  const priority=/administra[cç][ãa]o p[úu]blica|gest[ãa]o|legisla[cç][ãa]o institucional|defensoria/i.test(q.m)?6:0;
  const recent=a?.d===day&&r!=='Revisão vencida'?25:0;
  const tmem=mem.topics.get(topic(q)),c=mem.cards.get(q.id);
  const forgetting=c?1-recall(c.s,daysBetween(c.day,day)):0;
  const examRisk=c&&day<EXAM?1-recall(c.s,daysBetween(c.day,EXAM)):0;
  return base+weak+priority-recent+12*tmem.priority+18*forgetting+8*examRisk+Math.min(12,tmem.lapses*2)+(h.attempts.get(q.id)||0)*-.1;
 };
 for(const q of pool){if(!buckets.has(group(q)))buckets.set(group(q),[]);buckets.get(group(q)).push({id:q.id,reason:reason(q),topic:topic(q),rank:rank(q),group:group(q)})}
 const perTopic=new Map();const pick=(list,limit)=>{while(list.length&&limit-->0){list.sort((a,b)=>(b.rank-8*(perTopic.get(b.topic)||0))-(a.rank-8*(perTopic.get(a.topic)||0))||a.id.localeCompare(b.id));const x=list.shift();if(used.has(x.id)){limit++;continue}chosen.push(x);used.add(x.id);perTopic.set(x.topic,(perTopic.get(x.topic)||0)+1)}};
 count=Math.max(1,Math.min(30,Number(count)||20));
 const specific=Math.round(count*2/3);
 pick(buckets.get('especificas')||[],specific);
 pick(buckets.get('basicas')||[],count-specific);
 if(chosen.length<count)pick([...buckets.values()].flat(),count-chosen.length);
 // Present reviews first; the quota controls the mix, not the order of questions.
 return chosen.sort((a,b)=>b.rank-a.rank||a.id.localeCompare(b.id));
}
function nextReview(current,ok,confidence,day){
 if(!ok||['duvida','chute'].includes(confidence))return {l:0,due:dayPlus(day,1)};
 if(!current||current.due>day)return current;
 const l=Math.max(0,Number(current.l)||0)+1;
 return l>=INTERVALS.length?null:{l,due:dayPlus(day,INTERVALS[l])};
}
function command(s){
 const t=String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z ]/g,'').trim().replace(/^(?:theo|teo)\s+/,'');
 if(/^(?:proxima questao|avance|proxima|seguinte)$/.test(t))return 'next';
 if(/^(?:questao anterior|volte|anterior)$/.test(t))return 'prev';
 if(/^(?:explique|explique simples|me explique|me explique simples|macete)$/.test(t))return 'explain';
 if(/^(?:modo aprovacao|voltar ao modo aprovacao)$/.test(t))return 'home';
 return null;
}

/* Mestre FCC: evidência de aprendizagem por assunto, usando o histórico existente. */
const mestreTopic=q=>q.m+' / '+(q.t||'Geral');
function mestreProfile(pool,log,errors=[]){
 const ids=new Map(pool.map(q=>[q.id,q])),last=new Map(),topics=new Map();
 for(const q of ids.values()){
  const k=mestreTopic(q);if(!topics.has(k))topics.set(k,{name:k,ids:[],lastIssue:-1,secure:new Map(),n:0,ok:0,uncertain:0,wrong:0,confusions:0});
  topics.get(k).ids.push(q.id);
 }
 log.forEach((a,i)=>{const q=ids.get(a.q);if(!q||![0,1,true,false].includes(a.ok))return;last.set(q.id,a);const t=topics.get(mestreTopic(q));
  if(!a.ok||insecure(a)){t.lastIssue=i;t.secure.clear()}else if(a.conf==='certeza'&&/^\d{4}-\d{2}-\d{2}$/.test(a.d||''))t.secure.set(q.id,a.d);
 });
 const latestReasons=new Map();for(const e of errors){if(e.why&&!e.res&&ids.has(e.q)&&last.has(e.q)&&!last.get(e.q).ok)latestReasons.set(e.q,e.why)}
 const confused=new Set([...latestReasons].filter(([,why])=>why==='Confundi conceitos').map(([id])=>id));
 const reasons=new Map();for(const why of latestReasons.values())reasons.set(why,(reasons.get(why)||0)+1);
 for(const t of topics.values()){
  for(const id of t.ids){const a=last.get(id);if(a){t.n++;t.ok+=Number(!!a.ok);t.wrong+=Number(!a.ok);t.uncertain+=Number(insecure(a));}t.confusions+=Number(confused.has(id))}
  t.days=new Set(t.secure.values()).size;t.distinct=t.secure.size;
  t.demonstrated=t.distinct>=3&&t.days>=2;
  t.unseen=t.ids.length-t.n;
  t.risk=t.wrong*5+t.uncertain*4+t.confusions*2;
 }
 return {last,topics,reasons};
}
function mestrePlan(pool,log,srs,day,errors=[],limit=10){
 const h=mestreProfile(pool,log,errors),items=[];
 for(const q of pool){
  const a=h.last.get(q.id),t=h.topics.get(mestreTopic(q)),due=!!srs[q.id]?.due&&srs[q.id].due<=day;
  if(a?.d===day)continue;
  // Do not rehearse answered items ahead of their scheduled review.
  if(a&&srs[q.id]?.due>day)continue;
  if(a&&!due&&a.ok&&!insecure(a))continue;
  const reason=due?'Revisão vencida':!a&&t.risk?'Questão ainda não feita · reforço':!a?'Questão ainda não feita':!a.ok?'Erro anterior':'Acerto inseguro';
  const rank=due?100+Math.min(20,t.risk):!a&&t.risk?85+Math.min(20,t.risk):a?70+Math.min(20,t.risk):35;
  items.push({id:q.id,topic:t.name,reason,rank});
 }
 const picks=[],used=new Set(),perTopic=new Map();
 while(items.length&&picks.length<Math.min(30,Math.max(1,limit))){
  items.sort((a,b)=>(b.rank-6*(perTopic.get(b.topic)||0))-(a.rank-6*(perTopic.get(a.topic)||0))||a.id.localeCompare(b.id));
  const x=items.shift();if(used.has(x.id))continue;used.add(x.id);picks.push(x);perTopic.set(x.topic,(perTopic.get(x.topic)||0)+1);
 }
 return picks;
}

root.BUAprovacaoCore={eligible,history,plan,nextReview,command,mestreProfile,mestrePlan,fsrsStep,fsrsCards,fsrsDueDate,fsrsReviews,memoryProfile,recall,rating};
root.BUAprovacaoInit=function({LS,P,pool,proof,group,today,esc,pageWrap,go,toast,state,correctable}){
 const route=()=> 'aprovacao-q-'+today().replace(/-/g,'');
 const mestreRoute=()=>route()+'-mestre';
 const errors=()=>LS.get(P+'err',[]);
 const allowed=()=>pool().filter(q=>eligible(q,proof(q))&&correctable(q));
 const logs=()=>LS.get(P+'log',[]),legacy=()=>LS.get(P+'srs',{});
 const reviews=()=>fsrsReviews(allowed(),logs(),legacy(),today());
 const size=()=>[10,20,30].includes(LS.get(P+'aprovacao-meta',20))?LS.get(P+'aprovacao-meta',20):20;
 const get=(r,p=allowed(),log=logs(),sr=reviews())=>{const match=/^aprovacao-q-(\d{8})(-mestre)?$/.exec(r);if(!match)return null;
  const raw=match[1],master=!!match[2],day=raw.slice(0,4)+'-'+raw.slice(4,6)+'-'+raw.slice(6),ids=new Set(p.map(q=>q.id)),old=state(r);
  const qs=Array.isArray(old.qs)&&old.qs.length?old.qs.filter(id=>ids.has(id)):day===today()&&day<EXAM?(master?mestrePlan(p,log,sr,day,errors(),10):plan(p,log,sr,day,group,size())).map(q=>q.id):[];
  return {title:(master?'Modo Mestre FCC':'Modo Aprovação')+' · '+day.slice(8)+'/'+day.slice(5,7),kind:'mat',dur:Math.max(600,qs.length*180),qs};
 };
 function snapshot(){const p=allowed(),log=logs(),sr=reviews(),h=history(p,log,group),r=route(),s=get(r,p,log,sr),st=state(r),done=s.qs.filter(id=>st.sent?.[id]!==undefined).length;
  const resumed=Array.isArray(st.qs)&&st.qs.length>0,prior=resumed?[]:plan(p,log,sr,today(),group,size()),byId=new Map(p.map(q=>[q.id,q]));
  const day=today(),due=p.filter(q=>sr[q.id]?.due<=day).length;
  return {h,r,s,st,done,resumed,prior,byId,due};
 }

 function mestrePanel(full=false){
  const p=allowed(),log=logs(),sr=reviews(),day=today(),r=mestreRoute(),s=get(r,p,log,sr),st=state(r);
  const done=s.qs.filter(id=>st.sent?.[id]!==undefined).length;
  const h=mestreProfile(p,log,errors()),topics=[...h.topics.values()];
  const weak=topics.filter(t=>t.risk>0).sort((a,b)=>b.risk-a.risk||a.name.localeCompare(b.name));
  const confirmed=topics.filter(t=>t.demonstrated).length;
  const reasonText=[...h.reasons].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([why,n])=>esc(why)+': '+n).join(' · ');
  const times=s.qs.filter(id=>st.sent?.[id]!==undefined).map(id=>Number(st.qt?.[id])).filter(n=>n>0&&n<3600);
  const avg=times.length?Math.round(times.reduce((a,b)=>a+b,0)/times.length):null;
  const rows=weak.slice(0,5).map(t=>'<div class="bu-apr-sub"><span>'+esc(t.name)+'</span><b>'+t.wrong+' erros · '+t.uncertain+' inseguras</b><small>'+t.confusions+' confusões informadas · '+t.unseen+' ainda não feitas · '+t.distinct+'/3 acertos seguros distintos após a última dificuldade</small></div>').join('');
  const start=s.qs.length?'<button type="button" class="btn" data-go="'+r+'">'+(done===s.qs.length?'Reabrir treino':done?'Continuar treino':'Treinar agora')+' · '+s.qs.length+' questões</button>':'<p class="mut">Nenhuma questão elegível para nova prática hoje. Confira revisões nos próximos dias.</p>';
  return '<section class="card bu-aprovacao" id="bu-mestre-fcc"><div class="bu-apr-head"><div><h2>Modo Mestre FCC</h2><small>Aprenda com seus erros</small></div></div><p>'+done+'/'+s.qs.length+' confirmadas · '+weak.length+' assuntos com dificuldades</p><progress max="'+Math.max(1,s.qs.length)+'" value="'+done+'" aria-label="Treino Mestre FCC"></progress>'+start+(full?'<h3>Mapa de dificuldades</h3>'+(rows||'<p class="mut">Nenhuma dificuldade registrada neste acervo.</p>')+(reasonText?'<p class="mut">Motivos informados: '+reasonText+'</p>':'')+'<p><b>'+confirmed+' assuntos com evidência inicial de aprendizado</b> · critério: três questões distintas corretas com certeza declarada, em pelo menos dois dias após a última dificuldade.</p>'+(avg!==null?'<p>Tempo médio neste treino: '+avg+' segundos ( '+times.length+' questões cronometradas).</p>':'')+'<p class="mut">Os assuntos refletem as classificações do banco; motivos são os informados por você. Não é prova de domínio. Prioriza questões ainda não feitas no assunto e revisões vencidas; mantém correções e macetes existentes.</p>':'<button type="button" class="sm" data-go="aprovacao">Ver mapa de dificuldades ›</button>')+'</section>';
 }

 function home(){const {h,r,s,done,due}=snapshot(),finished=!!s.qs.length&&done===s.qs.length;
  return '<section class="card bu-aprovacao" id="bu-modo-aprovacao"><div class="bu-apr-head"><div><h2>Modo Aprovação</h2><small>DPE-AM · Estudo reverso</small></div><button class="sm" data-go="aprovacao">Meu painel ›</button></div><p>'+(!s.qs.length?'Sem questões elegíveis para hoje.':finished?'Missão de hoje concluída!':done+'/'+s.qs.length+' questões da missão de hoje')+' · '+due+' revisões vencidas</p><progress max="'+Math.max(1,s.qs.length)+'" value="'+done+'" aria-label="Missão diária"></progress><button class="btn" data-go="'+(s.qs.length&&!finished?r:'aprovacao')+'">'+(finished?'Ver desempenho':done?'Continuar missão':s.qs.length?'Estudar agora':'Abrir painel')+' ›</button><small class="mut">'+h.n+' questões distintas respondidas no acervo elegível.</small></section>'+mestrePanel(false);
 }
 const percent=(n,d)=>d?Math.round(n/d*100)+'%':'Sem respostas';
 function memoryPanel(){
  const p=allowed(),day=today(),m=memoryProfile(p,logs(),day,group),topics=[...m.topics.values()];
  const pct=v=>v===null?'Sem evidência':Math.round(v*100)+'%';
  const rows=topics.sort((a,b)=>(b.priority*(1-(b.mastery??0))+b.due*.1)-(a.priority*(1-(a.mastery??0))+a.due*.1)||a.name.localeCompare(b.name));
  const reviewed=topics.reduce((n,t)=>n+t.reviewed,0);
  const retention=reviewed?topics.reduce((n,t)=>n+t.retentionSum,0)/reviewed:null;
  const line=t=>'<div class="bu-apr-sub"><span><b>'+esc(t.name)+'</b></span><b>Peso '+t.weight+'</b><small>Retenção estimada: '+pct(t.retention)+' · Domínio (acertos seguros): '+pct(t.mastery)+' · Prioridade FCC: '+(t.priority>=1.5?'Alta':t.priority>=.85?'Média':'Baixa')+' ('+t.total+' na amostra)</small><small>'+t.reviewed+'/'+t.total+' distintas feitas · '+t.lapses+' dias com erro/chute · '+t.due+' revisões FSRS vencidas'+(day<EXAM?' · Retenção na prova sem revisar: '+pct(t.examRetention):'')+'</small></div>';
  return '<section class="card bu-aprovacao" id="bu-memoria-fsrs"><h3>Memória inteligente · FSRS</h3><div class="bu-apr-stats"><div><strong>'+pct(retention)+'</strong><small>retenção estimada hoje</small></div><div><strong>'+reviewed+'</strong><small>questões com histórico datado</small></div><div><strong>'+Math.ceil(daysBetween(day,EXAM))+'</strong><small>dias até a prova</small></div></div><p class="mut">Meta de retenção 90%. O FSRS estima a memória por questão; domínio usa acertos distintos com certeza, não é probabilidade de aprovação. Prioridade FCC combina peso do edital e presença relativa no acervo atual, não previsão de cobrança.</p>'+rows.slice(0,5).map(line).join('')+(rows.length>5?'<details><summary>Todos os assuntos ('+rows.length+')</summary>'+rows.slice(5).map(line).join('')+'</details>':'')+'<p class="mut">Retenção pressupõe estudo/correção após cada resposta; não comprova domínio. Histórico sem confiança recebe avaliação conservadora; chute vale como falha de memória. Repetições no mesmo dia contam pela pior avaliação. A revisão não ultrapassa a véspera quando programada antes dela.</p></section>';
 }
 function page(memoryFirst=false){const {h,r,s,st,done,resumed,prior,byId,due}=snapshot(),meta=new Map(prior.map(x=>[x.id,x])),subjects=[...h.subjects.values()].sort((a,b)=>(a.n?a.ok/a.n:-1)-(b.n?b.ok/b.n:-1)),mix={basicas:0,especificas:0},reasons=new Map();
  for(const id of s.qs){const q=byId.get(id);if(!q)continue;mix[group(q)]++;const name=q.m;reasons.set(name,(reasons.get(name)||0)+1)}
  const groupRow=(k,label)=>{const x=h.groups.get(k)||{n:0,ok:0,total:0};return '<p><b>'+label+'</b> · '+percent(x.ok,x.n)+' · '+x.n+'/'+x.total+' distintas</p>'};
  const stats='<section class="card bu-aprovacao"><h3>Seu desempenho real</h3><div class="bu-apr-stats"><div><strong>'+percent(h.ok,h.n)+'</strong><small>última resposta por questão</small></div><div><strong>'+h.n+'/'+h.available+'</strong><small>distintas resolvidas</small></div><div><strong>'+h.uncertain+'</strong><small>acertos inseguros</small></div></div>'+groupRow('basicas','Gerais · peso 1')+groupRow('especificas','Específicas · peso 2')+subjects.map(x=>'<div class="bu-apr-sub"><span>'+esc(x.name)+'</span><b>'+percent(x.ok,x.n)+'</b><progress aria-label="'+esc(x.name)+'" max="'+Math.max(1,x.n)+'" value="'+x.ok+'"></progress><small>'+x.n+'/'+x.total+' distintas · '+x.uncertain+' inseguras</small></div>').join('')+'<p class="mut">Não é previsão de nota ou probabilidade de aprovação. Somente questões FCC elegíveis; autorais e itens sem validação ficam fora.</p><button class="sm" data-go="desempenho">Histórico completo</button></section>';
  const mission='<section class="card bu-aprovacao"><h3>Missão de hoje</h3><p>'+done+'/'+s.qs.length+' confirmadas · '+mix.especificas+' específicas + '+mix.basicas+' gerais · '+due+' revisões vencidas no acervo.</p><progress max="'+Math.max(1,s.qs.length)+'" value="'+done+'" aria-label="Progresso da missão"></progress>'+(!resumed?'<label>Meta de questões <select data-apr-size><option value="10" '+(size()===10?'selected':'')+'>10</option><option value="20" '+(size()===20?'selected':'')+'>20</option><option value="30" '+(size()===30?'selected':'')+'>30</option></select></label>':'<small class="mut">Seleção preservada para retomar de onde parou.</small>')+Array.from(reasons,([name,n])=>'<p class="bu-apr-line"><b>'+esc(name)+'</b><span>'+n+'</span></p>').join('')+(!resumed&&s.qs.length?'<p class="mut">'+Array.from(s.qs.reduce((m,id)=>{const k=meta.get(id)?.reason||'Treino';m.set(k,(m.get(k)||0)+1);return m},new Map()),([k,n])=>esc(k)+': '+n).join(' · ')+'</p>':'')+(s.qs.length?'<button class="btn" data-go="'+r+'">'+(done===s.qs.length?'Reabrir missão':done?'Continuar missão':'Iniciar missão')+'</button>':'<p>Sem missão disponível; consulte a trilha ou as revisões.</p>')+'<p class="mut">Prioriza revisão vencida, erros, acertos inseguros e lacunas. Proporção 2:1 quando houver acervo. A correção usa macetes e comentários já existentes.</p></section>';
  const central='<section class="card bu-aprovacao"><h3>Central de estudos</h3><div class="bu-apr-links"><button class="sm" data-go="revisoes">Revisão espaçada</button><button class="sm" data-go="erros">Professor e erros</button><button class="sm" data-go="videos">Videoaulas e voz</button><button class="sm" data-go="meu-plano-diario">Plano diário</button><button class="sm" data-go="avisos">Auditoria</button><button class="sm" data-go="perfil">Sincronização</button></div><p class="mut">Na missão, use Theo por voz, setas do teclado, mouse e Prancha para controlar com celular. Voz depende do navegador e da permissão do microfone.</p></section>';
  pageWrap('',memoryFirst?'Memória inteligente':'Modo Aprovação',memoryFirst?memoryPanel()+mission+mestrePanel(true)+stats+central:mestrePanel(true)+mission+memoryPanel()+stats+central);
 }
 function record(id,ok,conf){
  const ids=Array.isArray(id)?id:[id],s=legacy(),day=today(),p=allowed(),selected=new Set(ids),cards=fsrsCards(p.filter(q=>selected.has(q.id)),logs(),day);
  let changed=false;for(const [key,c] of cards){if(c.day!==day)continue;
   s[key]={l:c.g===1?0:Math.min(4,c.reps-1),due:fsrsDueDate(c,day),fsrs:true};changed=true;
  }
  if(changed&&!LS.set(P+'srs',s))toast('Não foi possível salvar a revisão.');
 }
 if(root.document)root.document.addEventListener('change',e=>{if(!e.target.matches?.('[data-apr-size]'))return;const n=Number(e.target.value);if([10,20,30].includes(n)&&LS.set(P+'aprovacao-meta',n))page(root.location?.hash==='#memoria-inteligente');else toast('Não foi possível salvar a meta.')});
 return {home,page,get,record,reviews};
};
if(typeof module==='object'&&module.exports)module.exports=root.BUAprovacaoCore;
})(typeof window!=='undefined'?window:globalThis);

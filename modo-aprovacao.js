/* Modo Aprovação DPE-AM: planejamento local, sem serviço de IA nem histórico paralelo. */
(function(root){
'use strict';
const EXAM='2027-03-07', INTERVALS=[1,3,7,15,30];
const insecure=a=>!!a?.ok&&['duvida','chute'].includes(a.conf);
const dayPlus=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const eligible=(q,p)=>!!q&&p?.banca==='FCC'&&q.origem!=='autoral'&&!q.anulada&&Number.isInteger(q.a)&&q.a>=0&&q.a<5&&Array.isArray(q.o)&&q.o.length===5&&['atualizada','nao_se_aplica'].includes(q.status_legislativo);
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
 const h=history(pool,log,group),buckets=new Map(),chosen=[],used=new Set();
 const reason=q=>{const a=h.last.get(q.id);return srs[q.id]?.due<=day?'Revisão vencida':a&&!a.ok?'Erro anterior':insecure(a)?'Acerto inseguro':!a?'Questão nova':'Manutenção'};
 const topic=q=>q.m+' / '+(q.t||'Geral');
 const rank=q=>{const a=h.last.get(q.id),t=h.topics.get(topic(q)),r=reason(q);
  const base={'Revisão vencida':100,'Erro anterior':75,'Acerto inseguro':65,'Questão nova':45,'Manutenção':10}[r];
  const weak= t.n?20*(1-(t.ok-t.uncertain*.5)/t.n):12;
  const priority=/administra[cç][ãa]o p[úu]blica|gest[ãa]o|legisla[cç][ãa]o institucional|defensoria/i.test(q.m)?6:0;
  const recent=a?.d===day&&r!=='Revisão vencida'?25:0;
  return base+weak+priority-recent+(h.attempts.get(q.id)||0)*-.1;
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
root.BUAprovacaoCore={eligible,history,plan,nextReview,command};
root.BUAprovacaoInit=function({LS,P,pool,proof,group,today,esc,pageWrap,go,toast,state,correctable}){
 const route=()=> 'aprovacao-q-'+today().replace(/-/g,'');
 const allowed=()=>pool().filter(q=>eligible(q,proof(q))&&correctable(q));
 const logs=()=>LS.get(P+'log',[]),reviews=()=>LS.get(P+'srs',{});
 const size=()=>[10,20,30].includes(LS.get(P+'aprovacao-meta',20))?LS.get(P+'aprovacao-meta',20):20;
 const get=(r,p=allowed(),log=logs(),sr=reviews())=>{if(!/^aprovacao-q-\d{8}$/.test(r))return null;
  const raw=r.slice(-8),day=raw.slice(0,4)+'-'+raw.slice(4,6)+'-'+raw.slice(6),ids=new Set(p.map(q=>q.id)),old=state(r);
  const qs=Array.isArray(old.qs)&&old.qs.length?old.qs.filter(id=>ids.has(id)):day===today()&&day<EXAM?plan(p,log,sr,day,group,size()).map(q=>q.id):[];
  return {title:'Modo Aprovação · '+day.slice(8)+'/'+day.slice(5,7),kind:'mat',dur:Math.max(600,qs.length*180),qs};
 };
 function snapshot(){const p=allowed(),log=logs(),sr=reviews(),h=history(p,log,group),r=route(),s=get(r,p,log,sr),st=state(r),done=s.qs.filter(id=>st.sent?.[id]!==undefined).length;
  const resumed=Array.isArray(st.qs)&&st.qs.length>0,prior=resumed?[]:plan(p,log,sr,today(),group,size()),byId=new Map(p.map(q=>[q.id,q]));
  const day=today(),due=p.filter(q=>sr[q.id]?.due<=day).length;
  return {h,r,s,st,done,resumed,prior,byId,due};
 }
 function home(){const {h,r,s,done,due}=snapshot(),finished=!!s.qs.length&&done===s.qs.length;
  return '<section class="card bu-aprovacao" id="bu-modo-aprovacao"><div class="bu-apr-head"><div><h2>Modo Aprovação</h2><small>DPE-AM · Estudo reverso</small></div><button class="sm" data-go="aprovacao">Meu painel ›</button></div><p>'+(!s.qs.length?'Sem questões elegíveis para hoje.':finished?'Missão de hoje concluída!':done+'/'+s.qs.length+' questões da missão de hoje')+' · '+due+' revisões vencidas</p><progress max="'+Math.max(1,s.qs.length)+'" value="'+done+'" aria-label="Missão diária"></progress><button class="btn" data-go="'+(s.qs.length&&!finished?r:'aprovacao')+'">'+(finished?'Ver desempenho':done?'Continuar missão':s.qs.length?'Estudar agora':'Abrir painel')+' ›</button><small class="mut">'+h.n+' questões distintas respondidas no acervo elegível.</small></section>';
 }
 const percent=(n,d)=>d?Math.round(n/d*100)+'%':'Sem respostas';
 function page(){const {h,r,s,st,done,resumed,prior,byId,due}=snapshot(),meta=new Map(prior.map(x=>[x.id,x])),subjects=[...h.subjects.values()].sort((a,b)=>(a.n?a.ok/a.n:-1)-(b.n?b.ok/b.n:-1)),mix={basicas:0,especificas:0},reasons=new Map();
  for(const id of s.qs){const q=byId.get(id);if(!q)continue;mix[group(q)]++;const name=q.m;reasons.set(name,(reasons.get(name)||0)+1)}
  const groupRow=(k,label)=>{const x=h.groups.get(k)||{n:0,ok:0,total:0};return '<p><b>'+label+'</b> · '+percent(x.ok,x.n)+' · '+x.n+'/'+x.total+' distintas</p>'};
  const stats='<section class="card bu-aprovacao"><h3>Seu desempenho real</h3><div class="bu-apr-stats"><div><strong>'+percent(h.ok,h.n)+'</strong><small>última resposta por questão</small></div><div><strong>'+h.n+'/'+h.available+'</strong><small>distintas resolvidas</small></div><div><strong>'+h.uncertain+'</strong><small>acertos inseguros</small></div></div>'+groupRow('basicas','Gerais · peso 1')+groupRow('especificas','Específicas · peso 2')+subjects.map(x=>'<div class="bu-apr-sub"><span>'+esc(x.name)+'</span><b>'+percent(x.ok,x.n)+'</b><progress aria-label="'+esc(x.name)+'" max="'+Math.max(1,x.n)+'" value="'+x.ok+'"></progress><small>'+x.n+'/'+x.total+' distintas · '+x.uncertain+' inseguras</small></div>').join('')+'<p class="mut">Não é previsão de nota ou probabilidade de aprovação. Somente questões FCC elegíveis; autorais e itens sem validação ficam fora.</p><button class="sm" data-go="desempenho">Histórico completo</button></section>';
  const mission='<section class="card bu-aprovacao"><h3>Missão de hoje</h3><p>'+done+'/'+s.qs.length+' confirmadas · '+mix.especificas+' específicas + '+mix.basicas+' gerais · '+due+' revisões vencidas no acervo.</p><progress max="'+Math.max(1,s.qs.length)+'" value="'+done+'" aria-label="Progresso da missão"></progress>'+(!resumed?'<label>Meta de questões <select data-apr-size><option value="10" '+(size()===10?'selected':'')+'>10</option><option value="20" '+(size()===20?'selected':'')+'>20</option><option value="30" '+(size()===30?'selected':'')+'>30</option></select></label>':'<small class="mut">Seleção preservada para retomar de onde parou.</small>')+Array.from(reasons,([name,n])=>'<p class="bu-apr-line"><b>'+esc(name)+'</b><span>'+n+'</span></p>').join('')+(!resumed&&s.qs.length?'<p class="mut">'+Array.from(s.qs.reduce((m,id)=>{const k=meta.get(id)?.reason||'Treino';m.set(k,(m.get(k)||0)+1);return m},new Map()),([k,n])=>esc(k)+': '+n).join(' · ')+'</p>':'')+(s.qs.length?'<button class="btn" data-go="'+r+'">'+(done===s.qs.length?'Reabrir missão':done?'Continuar missão':'Iniciar missão')+'</button>':'<p>Sem missão disponível; consulte a trilha ou as revisões.</p>')+'<p class="mut">Prioriza revisão vencida, erros, acertos inseguros e lacunas. Proporção 2:1 quando houver acervo. A correção usa macetes e comentários já existentes.</p></section>';
  const central='<section class="card bu-aprovacao"><h3>Central de estudos</h3><div class="bu-apr-links"><button class="sm" data-go="revisoes">Revisão espaçada</button><button class="sm" data-go="erros">Professor e erros</button><button class="sm" data-go="videos">Videoaulas e voz</button><button class="sm" data-go="meu-plano-diario">Plano diário</button><button class="sm" data-go="avisos">Auditoria</button><button class="sm" data-go="perfil">Sincronização</button></div><p class="mut">Na missão, use Theo por voz, setas do teclado, mouse e Prancha para controlar com celular. Voz depende do navegador e da permissão do microfone.</p></section>';
  pageWrap('','Modo Aprovação',mission+stats+central);
 }
 function record(id,ok,conf){const s=reviews(),old=s[id],next=nextReview(old,ok,conf,today());
  if(next===old)return;if(next)s[id]=next;else delete s[id];if(!LS.set(P+'srs',s))toast('Não foi possível salvar a revisão.');
 }
 if(root.document)root.document.addEventListener('change',e=>{if(!e.target.matches?.('[data-apr-size]'))return;const n=Number(e.target.value);if([10,20,30].includes(n)&&LS.set(P+'aprovacao-meta',n))page();else toast('Não foi possível salvar a meta.')});
 return {home,page,get,record};
};
if(typeof module==='object'&&module.exports)module.exports=root.BUAprovacaoCore;
})(typeof window!=='undefined'?window:globalThis);

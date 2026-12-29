/* Aulas escritas: teoria completa como alternativa à videoaula.
   Conteúdo em dados/aulas-escritas/<id>.md; catálogo em dados/aulas-escritas/indice.js.
   A conclusão pela leitura usa a mesma marca da trilha de vídeos (bu3-vtrilhaDone), com o valor 'leitura'. */
'use strict';
window.BUAulaEscritaInit=H=>{
const {LS,P,esc,pageWrap,go,toast}=H,$=id=>document.getElementById(id);
const KEY=P+'teoria-escrita-v1',MK=id=>P+'teoria-marcas-v1-'+id,PREF=P+'teoria-leitura-v1';
const CAT=()=>window.BU_AULAS_ESCRITAS?.aulas||[];
const get=id=>CAT().find(a=>a.id===id)||null;
const doneKey=id=>'principal:'+id;
const feita=id=>H.vidStudyDone()[doneKey(id)]||0;
const st=id=>LS.get(KEY,{})[id]||{};
const setSt=(id,patch)=>{const a=LS.get(KEY,{});a[id]={...a[id],...patch,updatedAt:Date.now()};return LS.set(KEY,a)};
const min=m=>m>=60?Math.floor(m/60)+'h'+(m%60?String(m%60).padStart(2,'0'):''):m+' min';
const plural=(n,a,b)=>n+' '+(n===1?a:b);
let live=null; // sessão do leitor aberto

/* ---------- questões do assunto ---------- */
function ids(a){return (a.questoes||[]).filter(id=>{const q=H.QB[id];return q&&!q.anulada&&H.simOk(q)&&H.canCorrect(q)})}
function errados(a){const last={};for(const x of LS.get(P+'log',[]))if(x.q)last[x.q]=x;return ids(a).filter(id=>last[id]&&!last[id].ok)}
function set(r){
 const m=/^teoria-(q|erros)-([a-z-]+)$/.exec(r);if(!m)return null;
 const a=get(m[2]);if(!a)return null;
 const qs=m[1]==='q'?ids(a):errados(a);
 return {title:(m[1]==='q'?'Questões · ':'Revisar erros · ')+a.titulo,kind:'mat',dur:Math.max(600,qs.length*180),qs};
}
function stats(a){
 const last={};for(const x of LS.get(P+'log',[]))if(x.q)last[x.q]=x;
 const l=ids(a),r=l.filter(i=>last[i]),ok=r.filter(i=>last[i].ok).length;
 return {n:l.length,feitas:r.length,ok,pct:r.length?Math.round(ok*100/r.length):null,erros:r.length-ok};
}

/* ---------- conclusão ---------- */
function concluir(id,via){
 const a=get(id);if(!a)return false;
 const d=H.vidStudyDone();
 if(!d[doneKey(id)]||via==='leitura')d[doneKey(id)]=via==='leitura'?'leitura':1;
 if(!LS.set(H.vidStudyKey(),d)){toast('Não foi possível salvar.');return false}
 if(via==='leitura')setSt(id,{pct:100});
 // Texto cobre a aula e o complemento: se todas as etapas do bloco foram lidas e não há lei obrigatória, a teoria do bloco está feita.
 const f=H.buGuideFind(a.bloco),todas=H.aulasDoBloco(a.bloco),T=P+'trilha-dpe-v1';
 if(via==='leitura'&&f&&!f.b[3]&&todas.every(x=>d[doneKey(x)]==='leitura')&&!LS.get(T,{})[a.bloco]?.lido&&H.buGuideMarkRead(a.bloco)){const t=LS.get(T,{});t[a.bloco].lidoPor='leitura';LS.set(T,t)}
 H.buGuideClear();return true;
}
function desfazer(id){
 const d=H.vidStudyDone();delete d[doneKey(id)];
 if(!LS.set(H.vidStudyKey(),d))return toast('Não foi possível salvar.');
 const T=P+'trilha-dpe-v1',t=LS.get(T,{}),v=t[get(id).bloco];if(v?.lidoPor==='leitura'){v.lido=false;delete v.lidoPor;delete v.primeiraPassagem;v.updatedAt=Date.now();LS.set(T,t)}
 toast('Conclusão desfeita. Suas marcas e respostas continuam salvas.');
}
function pedirConclusao(id){
 const a=get(id),s=st(id),lida=(s.pct||0)>=85;
 H.dialog('Concluir '+a.titulo+'?','<p class="mut">'+(a.somenteLeitura?'Esta etapa é de leitura.':'Leitura e videoaula valem igual para a trilha.')+(lida?'':' Sua leitura está em '+(s.pct||0)+'%.')+'</p>',[
  {label:'Concluí pela leitura',run:()=>{if(concluir(id,'leitura')){toast('Assunto concluído pela leitura ✓',1);depois(id)}}},
  ...(!a.somenteLeitura?[{label:'Concluí pela videoaula',run:()=>{if(concluir(id,'video')){toast('Assunto concluído pela videoaula ✓',1);depois(id)}}}]:[]),
  {label:'Ainda não',run:()=>{}}]);
}
function depois(id){if(location.hash==='#teoria/'+id+'/opcoes')hub(id);else go('teoria/'+id+'/opcoes')}

/* ---------- texto ---------- */
function inline(t){
 return esc(t).replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+|#[^)\s]+)\)/g,(m,a,u)=>'<a href="'+u+'"'+(u[0]==='#'?'':' target="_blank" rel="noopener noreferrer"')+'>'+a+'</a>')
  .replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/(^|[\s(])\*([^*\s][^*]*)\*/g,'$1<i>$2</i>').replace(/`([^`]+)`/g,'<code>$1</code>');
}
const PRIO={alta:'Alta',media:'Média',baixa:'Baixa'};
function prioridadeHTML(p){return PRIO[p]?'<span class="ae-prio ae-prio-'+p+'">Prioridade '+PRIO[p]+'</span>':''}
const BOX={ex:['Exemplo','ae-ex'],fcc:['Como a FCC cobra','ae-fcc'],peg:['Pegadinha','ae-peg'],mnem:['Macete','ae-mn'],comp:['Complementar','ae-comp'],lei:['Lei','ae-lei'],dout:['Doutrina','ae-comp'],nc:['Não confirmado','ae-comp']};
function hash(t){let h=5381;for(let i=0;i<t.length;i++)h=((h<<5)+h^t.charCodeAt(i))>>>0;return h.toString(36)}
function parse(md){
 const L=md.replace(/\r/g,'').split('\n'),secs=[];let s=null,i=0,used={},mem=false;
 const push=(html,raw,cls='')=>{if(!s)return;if(mem){cls+=' ae-memorizar';mem=false}let k='b'+hash(raw);if(used[k]!==undefined)k+='-'+(++used[k]);else used[k]=0;s.html+='<div class="ae-b '+cls+'" data-b="'+k+'">'+html+'</div>';s.words+=raw.split(/\s+/).length};
 while(i<L.length){
  const l=L[i];
  if(/^# /.test(l)||!l.trim()){i++;continue}
  if(/^## /.test(l)){mem=false;s={t:l.slice(3).trim(),html:'',s:'',l:'',p:'',words:0};secs.push(s);i++;continue}
  if(/^!p (alta|media|baixa)$/.test(l)){if(s)s.p=l.slice(3);i++;continue}
  if(l==='!m'){mem=true;i++;continue}
  if(l.startsWith('!s ')){s.s=l.slice(3);i++;continue}
  if(l.startsWith('!l ')){s.l=l.slice(3);i++;continue}
  if(l.startsWith('### ')){push('<h4>'+inline(l.slice(4))+'</h4>',l);i++;continue}
  if(l[0]==='|'){const rows=[];while(i<L.length&&L[i][0]==='|')rows.push(L[i++]);
   const cells=r=>r.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
   const head=cells(rows[0]),body=rows.slice(2).map(cells);
   push('<div class="ae-tw"><table><thead><tr>'+head.map(c=>'<th>'+inline(c)+'</th>').join('')+'</tr></thead><tbody>'+body.map(r=>'<tr>'+r.map(c=>'<td>'+inline(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>',rows.join('\n'),'ae-t');continue}
  const bx=/^>([a-z]+) (.*)$/.exec(l);
  if(bx&&BOX[bx[1]]){push('<p><b class="ae-tag">'+BOX[bx[1]][0]+'</b> '+inline(bx[2])+'</p>',l,'ae-box '+BOX[bx[1]][1]);i++;continue}
  if(/^- /.test(l)||/^\d+\. /.test(l)){const ol=/^\d/.test(l),it=[];while(i<L.length&&(ol?/^\d+\. /:/^- /).test(L[i]))it.push(L[i++].replace(/^(- |\d+\. )/,''));
   push((ol?'<ol>':'<ul>')+it.map(x=>'<li>'+inline(x)+'</li>').join('')+(ol?'</ol>':'</ul>'),it.join('\n'));continue}
  const par=[];while(i<L.length&&L[i].trim()&&!/^(#|>|\||- |\d+\. |!s |!l |!p |!m$)/.test(L[i]))par.push(L[i++]);
  if(!par.length){i++;continue}
  push('<p>'+inline(par.join(' '))+'</p>',par.join(' '));
 }
 return secs;
}
async function baixar(a){
 const url='dados/aulas-escritas/'+a.id+'.md?v='+(window.BU_AULAS_ESCRITAS?.versao||1);
 const cache=typeof caches!=='undefined'?await caches.open('bu-aulas-escritas-v1').catch(()=>null):null;
 const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),12000);
 try{const r=await fetch(url,{signal:ctl.signal,cache:'no-cache'});if(!r.ok)throw Error();const x=await r.text();if(!/^# /.test(x))throw Error();
  if(cache){for(const k of await cache.keys())if(k.url.includes('/'+a.id+'.md'))await cache.delete(k);await cache.put(url,new Response(x)).catch(()=>{})}
  return x}
 catch(e){const s=await cache?.match(url,{ignoreSearch:true});if(s)return s.text();throw Error('Não consegui baixar a aula. Confira a internet e tente de novo.')}
 finally{clearTimeout(t)}
}

/* ---------- página do assunto ---------- */
function video(a){
 const i=H.trilhaItem(a.id),y=i&&H.youtube(i.url);return y?{url:i.url,titulo:i.label||i.title,duracao:i.duracao||''}:null;
}
function lei(a){const f=H.buGuideFind(a.bloco);return (a.lei||[]).concat(f?H.leiApoio(a.bloco):[])}
function ordem(a){const l=CAT(),i=l.indexOf(a);return {i,prev:l[i-1],next:l[i+1],n:l.length}}
function abrirVideo(id){H.abrirVideo(id)}
async function hub(id){
 const a=get(id);if(!a){pageWrap('','Aula não encontrada','<div class="card"><p>Este assunto ainda não tem teoria escrita.</p><button class="btn" data-go="trilha">Ir para a trilha</button></div>');return}
 await H.loadVids();if(location.hash!=='#teoria/'+id+'/opcoes'&&location.hash!=='#teoria/'+id)return;
 const s=st(id),q=stats(a),d=feita(id),v=video(a),o=ordem(a),leis=lei(a),f=H.buGuideFind(a.bloco),aut=H.autoral(a.bloco);
 H.lembrar('teoria/'+id,(f?f.g.nome+' · ':'')+a.titulo);
 const tag=d?(d==='leitura'?'Concluído pela leitura':'Concluído pela videoaula'):s.pct?'Leitura em '+s.pct+'%':'Não iniciado';
 const card=(act,ic,t,sub,cls='')=>'<button type="button" class="ae-op '+cls+'" '+act+'><span class="ae-ic" aria-hidden="true">'+ic+'</span><span><b>'+t+'</b><small>'+sub+'</small></span></button>';
 const off=q.n?q.n-(ids(a).filter(i=>H.adaptada(H.QB[i])).length):0,adp=q.n-off;
 pageWrap('videos',esc(a.titulo),'<p class="ae-sub">Etapa '+a.etapa+' de '+a.de+' · '+esc(a.disc)+' <span class="ae-st'+(d?' ok':'')+'">'+(d?'✓ ':'')+esc(tag)+'</span></p>'+
 (s.pct&&!d?'<button type="button" class="btn ae-resume" data-go="teoria/'+id+'/ler">Onde parei · continuar em '+s.pct+'%'+(s.sec?' · '+esc(s.sec):'')+'</button>':'')+
 '<section class="ae-ops" aria-label="Como estudar">'+
 card('data-go="teoria/'+id+'/ler"','≡','Estudar pela teoria','Leitura completa · cerca de '+min(a.min),'ae-main')+
 (v?card('data-ae="video" data-id="'+id+'"','▶','Assistir à aula',esc(v.titulo)+(v.duracao?' · '+esc(v.duracao):'')):'')+
 card('data-go="teoria/'+id+'/resumo"','⚡','Resumo FCC','Revisão rápida deste assunto')+
 (q.n?card('data-go="teoria-q-'+id+'"','?','Resolver questões',plural(q.n,'questão oficial','questões oficiais')+' · '+q.feitas+' feitas'+(q.pct===null?'':' · '+q.pct+'%')):'')+
 (q.erros?card('data-go="teoria-erros-'+id+'"','↺','Revisar erros',plural(q.erros,'questão errada','questões erradas')):'')+
 (leis.length?leis.map(l=>card(/^https:/.test(l[1])?'data-ae="link" data-u="'+esc(l[1])+'"':'data-go="'+esc(l[1])+'"','§','Lei seca',esc(l[0]))).join(''):'')+
 '</section>'+
 '<section class="card"><h3>Questões deste assunto</h3>'+(q.n?'<p>'+plural(off,'questão oficial FCC','questões oficiais FCC')+(adp?' · '+adp+' FCC adaptada'+(adp>1?'s':'')+' à lei vigente (não oficial)':'')+'.</p>':'<p>Ainda não há questão oficial FCC deste assunto no banco.</p>')+(q.n<5?'<p class="mut">Poucas questões oficiais no acervo. É uma lacuna do banco, não do seu estudo.</p>':'')+(aut?'<p class="mut">Há '+aut+' questões autorais, feitas por IA, no treino do bloco. Elas não são da FCC.</p><button class="sm" data-go="autoral-q-bloco-'+a.bloco+'">Abrir treino autoral (IA)</button>':'')+'</section>'+
 ((a.materiais||[]).length?'<details class="card" id="ae-mat"><summary><b>Material de apoio opcional</b></summary>'+(a.materiais||[]).map(m=>'<p class="ae-mt"><a href="'+esc(m.u)+'" target="_blank" rel="noopener noreferrer">'+esc(m.t)+' ↗</a><small>'+esc(m.f)+(m.o?' · '+esc(m.o):'')+'</small></p>').join('')+'<p class="mut">Links oficiais, abertos fora do app. São apoio, não obrigação: a aula escrita cobre o assunto.</p></details>':'')+
 '<section class="card"><h3>No edital</h3><p>'+esc(a.edital)+'</p></section>'+
 '<div class="ae-fim">'+(d?'<button type="button" class="btn ghost" data-ae="desfazer" data-id="'+id+'">Desfazer conclusão</button>':'<button type="button" class="btn" data-ae="concluir" data-id="'+id+'">✓ Concluir assunto</button>')+
 (o.next?'<button type="button" class="btn '+(d?'':'ghost')+'" data-go="teoria/'+o.next.id+'">Próximo assunto: '+esc(o.next.titulo)+' ›</button>':'')+'</div>');
}

/* ---------- leitor ---------- */
const CORES={y:'Amarelo',g:'Verde',p:'Rosa',b:'Azul'};
function pref(){return {fs:18,...LS.get(PREF,{})}}
async function ler(id,alvo){
 const a=get(id);if(!a)return hub(id);
 const rota=location.hash;
 pageWrap('videos',esc(a.titulo),'<p class="mut" role="status">Carregando a aula…</p>');
 let md;try{md=await baixar(a)}catch(e){if(location.hash===rota)pageWrap('videos',esc(a.titulo),'<div class="card"><p>'+esc(e.message)+'</p><button class="btn" data-ae="recarregar">Tentar de novo</button></div>');return}
 if(location.hash!==rota)return;
 const resumo=alvo==='resumo',todas=parse(md),secs=resumo?todas.filter(s=>/^Resumo para revisão rápida/.test(s.t)):todas,o=ordem(a),pf=pref(),voz='speechSynthesis' in window;
 if(!resumo)H.lembrar('teoria/'+id,a.titulo);
 pageWrap('videos',esc(a.titulo),
 '<div class="row"><button class="sm" data-go="teoria">‹ Todas as aulas</button><button class="sm" data-go="teoria/'+id+'/opcoes">Opções · vídeo e questões</button>'+(resumo?'<button class="sm" data-go="teoria/'+id+'/ler">Teoria completa</button>':'<button class="sm" data-go="teoria/'+id+'/resumo">Revisão rápida</button>')+'</div><div class="ae-bar" role="toolbar" aria-label="Ferramentas de leitura"><span class="ae-prog" aria-hidden="true"><i></i></span><div class="ae-tools">'+
 '<button data-ae="indice" aria-expanded="false">☰ Índice</button>'+
 '<button data-ae="menos" aria-label="Diminuir letra">A−</button><button data-ae="mais" aria-label="Aumentar letra">A+</button>'+
 '<button data-ae="pen" aria-pressed="false">✏ Caneta</button><button data-ae="rub" aria-pressed="false">⌫ Borracha</button>'+
 '<button data-ae="tema" aria-label="Alternar modo claro e escuro">◐ Tema</button>'+
 (voz?'<button data-ae="voz" aria-pressed="false">🔊 Ouvir</button>':'')+
 (resumo?'':'<button data-ae="marcador">🔖 Marcar aqui</button><button data-ae="parei">Onde parei</button>')+'</div>'+
 '<nav class="ae-idx" hidden aria-label="Índice da aula">'+secs.map((s,i)=>'<button data-ae="sec" data-i="'+i+'">'+(i+1)+'. '+esc(s.t)+prioridadeHTML(s.p)+'</button>').join('')+'</nav></div>'+
 '<p class="ae-prio-help"><b>Prioridade de estudo:</b> alta primeiro, média depois, baixa como apoio. As caixas indicam o que memorizar; não são garantia de cobrança.</p><article class="ae-art" style="--aefs:'+pf.fs+'px">'+secs.map((s,i)=>'<section class="ae-sec" id="ae-s'+i+'"><div class="ae-sec-head"><h3>'+esc(s.t)+'</h3>'+prioridadeHTML(s.p)+'</div>'+
  (s.s||s.l?'<div class="ae-exb">'+(s.s?'<button class="sm" data-ae="ex" data-k="s" aria-expanded="false">Explicar simples</button>':'')+(s.l?'<button class="sm" data-ae="ex" data-k="l" aria-expanded="false">Explicar para leigo</button>':'')+'<button class="sm" data-ae="nota" aria-expanded="false">Anotar</button></div>':'')+
  (s.s?'<div class="ae-expl" data-x="s" hidden><b>Simples:</b> '+inline(s.s)+'</div>':'')+(s.l?'<div class="ae-expl" data-x="l" hidden><b>Para leigo:</b> '+inline(s.l)+'</div>':'')+
  '<div class="ae-nota" hidden><textarea aria-label="Anotação desta parte" placeholder="Sua anotação sobre esta parte"></textarea></div>'+s.html+'</section>').join('')+
 '<details class="ae-sec ae-ref"><summary><b>Referências e materiais opcionais</b></summary><ul>'+(a.refs||[]).map(r=>'<li>'+inline(r)+'</li>').join('')+(a.materiais||[]).map(m=>'<li><a href="'+esc(m.u)+'" target="_blank" rel="noopener noreferrer">'+esc(m.t)+' ↗</a> '+esc(m.f)+'</li>').join('')+'</ul><p class="mut">Texto autoral do Banco Unificado, elaborado por IA a partir da doutrina e das fontes indicadas. Exemplos e macetes são próprios. Corte legislativo: 30/10/2026.</p></details></article>'+
 '<div class="ae-fim">'+(ids(a).length?'<button class="btn" data-go="teoria-q-'+id+'">Resolver '+plural(ids(a).length,'questão','questões')+' deste assunto</button>':'')+(resumo?'<button class="btn ghost" data-go="teoria/'+id+'/ler">Voltar à teoria completa</button>':'<button class="btn '+(ids(a).length?'ghost':'')+'" data-ae="concluir" data-id="'+id+'">✓ Concluir assunto</button>')+'<div class="row">'+(o.prev?'<button class="sm" data-go="teoria/'+o.prev.id+'">‹ '+esc(o.prev.titulo)+'</button>':'')+(o.next?'<button class="sm" data-go="teoria/'+o.next.id+'">'+esc(o.next.titulo)+' ›</button>':'')+'</div></div>'+
 '<div class="ae-sel" hidden role="toolbar" aria-label="Marca-texto">'+Object.entries(CORES).map(([k,n])=>'<button class="c-'+k+'" data-cor="'+k+'" aria-label="'+n+'"></button>').join('')+'<button data-cor="0">Apagar</button></div>');
 live={id,rota,secs,modo:'',orig:{},falando:false};
 document.querySelectorAll('.ae-b').forEach(b=>live.orig[b.dataset.b]=b.innerHTML);
 document.querySelector('.ae-bar').style.top=cab()+'px';
 pintarTudo();notas();ligarCaneta();
 const s=st(id);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!vivo())return;
  if(resumo)window.scrollTo(0,0)
  else if(s.b)irPara(s.b,s.dy||0);
  live.pronto=true;progresso()}));
}
const vivo=()=>live&&location.hash===live.rota&&!!document.querySelector('.ae-art');
const cab=()=>{const h=document.querySelector('header.top');if(!h)return 0;const p=getComputedStyle(h).position;return p==='sticky'||p==='fixed'?h.getBoundingClientRect().height:0};
const topo=()=>(document.querySelector('.ae-bar')?.getBoundingClientRect().height||0)+Math.max(0,cab())+8;
function irPara(k,dy=0){const b=document.querySelector('.ae-b[data-b="'+CSS.escape(k)+'"]');if(b)window.scrollTo(0,b.getBoundingClientRect().top+scrollY-topo()+dy)}
function posicao(){
 const y=topo(),l=[...document.querySelectorAll('.ae-b')];
 const b=l.find(x=>x.getBoundingClientRect().bottom>y+4)||l.at(-1);if(!b)return null;
 const art=document.querySelector('.ae-art').getBoundingClientRect(),h=Math.max(1,art.height-innerHeight*.6);
 return {b:b.dataset.b,dy:Math.max(0,Math.round(y-b.getBoundingClientRect().top)),pct:Math.max(0,Math.min(100,Math.round((y-art.top)*100/h))),sec:b.closest('.ae-sec').querySelector('h3').textContent};
}
let tp=0;
function progresso(){
 if(!vivo())return;const p=posicao();if(!p)return;
 document.querySelector('.ae-prog i').style.width=p.pct+'%';
 if(!live.pronto||live.rota.endsWith('/resumo'))return;
 clearTimeout(tp);tp=setTimeout(()=>{if(vivo())salvarPos()},700);
}
function salvarPos(){
 if(!vivo()||!live.pronto||live.rota.endsWith('/resumo'))return;
 const p=posicao(),old=st(live.id);if(!p||(p.b===old.b&&p.dy===old.dy))return;
 setSt(live.id,{b:p.b,dy:p.dy,sec:p.sec,pct:Math.max(p.pct,old.pct||0)});
}
window.addEventListener('scroll',progresso,{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)salvarPos()});
window.addEventListener('pagehide',()=>salvarPos());

/* marca-texto: guarda cor por posição de letra dentro de cada parágrafo */
const marcas=()=>LS.get(MK(live.id),{});
// Sem carimbo de data: assim a sincronização une as marcas dos dois aparelhos parágrafo a parágrafo.
const gravar=m=>{return LS.set(MK(live.id),m)||(toast('Sem espaço para salvar a marca.'),false)};
function pintar(b){
 const k=b.dataset.b,m=marcas();b.innerHTML=live.orig[k];
 for(const r of m.hl?.[k]||[]){
  const w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT),ns=[];let n,p=0;
  while(n=w.nextNode()){ns.push([n,p]);p+=n.length}
  for(const [t,i] of ns){const s=Math.max(r[0]-i,0),e=Math.min(r[1]-i,t.length);if(s>=e)continue;
   const mid=t.splitText(s);mid.splitText(e-s);const h=document.createElement('mark');h.className='ae-h c-'+r[2];mid.replaceWith(h);h.append(mid)}
 }
 const tr=m.ink?.[k];if(tr?.length){b.append(svg(tr))}
}
function pintarTudo(){document.querySelectorAll('.ae-b').forEach(pintar)}
function svg(tr){
 const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('class','ae-ink');s.setAttribute('viewBox','0 0 1000 1000');s.setAttribute('preserveAspectRatio','none');s.setAttribute('aria-hidden','true');
 tr.forEach((p,i)=>{const l=document.createElementNS('http://www.w3.org/2000/svg','polyline');l.setAttribute('points',p);l.dataset.i=i;s.append(l)});return s;
}
function selecao(){
 const s=getSelection();if(!s||s.isCollapsed||!s.rangeCount)return [];
 const r=s.getRangeAt(0),out=[];
 document.querySelectorAll('.ae-b').forEach(b=>{if(!r.intersectsNode(b))return;
  const len=b.textContent.length,off=(n,o)=>{const x=document.createRange();x.selectNodeContents(b);x.setEnd(n,o);return x.toString().length};
  const i=b.contains(r.startContainer)?off(r.startContainer,r.startOffset):0,f=b.contains(r.endContainer)?off(r.endContainer,r.endOffset):len;
  if(f>i)out.push([b,i,f])});
 return out;
}
function marcar(c){
 const l=live.sel||[];if(!l.length)return;const m=marcas();m.hl=m.hl||{};
 for(const [b,i,f] of l){const k=b.dataset.b,n=b.textContent.length,a=Array(n).fill('');
  for(const r of m.hl[k]||[])for(let x=r[0];x<Math.min(r[1],n);x++)a[x]=r[2];
  for(let x=i;x<f;x++)a[x]=c==='0'?'':c;
  const out=[];for(let x=0;x<n;x++)if(a[x]){const u=out.at(-1);if(u&&u[1]===x&&u[2]===a[x])u[1]++;else out.push([x,x+1,a[x]])}
  if(out.length)m.hl[k]=out;else delete m.hl[k]}
 if(gravar(m))l.forEach(([b])=>pintar(b));
 getSelection().removeAllRanges();live.sel=[];document.querySelector('.ae-sel').hidden=true;
}
document.addEventListener('selectionchange',()=>{if(!vivo())return;clearTimeout(live.ts);live.ts=setTimeout(()=>{if(!vivo()||live.modo)return;const l=selecao();const bar=document.querySelector('.ae-sel');if(l.length){live.sel=l;bar.hidden=false}else if(!bar.contains(document.activeElement)){live.sel=[];bar.hidden=true}},180)});

/* caneta e borracha */
function modo(m){
 live.modo=live.modo===m?'':m;const art=document.querySelector('.ae-art');
 art.classList.toggle('ae-pen',live.modo==='pen');art.classList.toggle('ae-rub',live.modo==='rub');
 document.querySelector('[data-ae=pen]').setAttribute('aria-pressed',live.modo==='pen');document.querySelector('[data-ae=rub]').setAttribute('aria-pressed',live.modo==='rub');
 if(live.modo)toast(live.modo==='pen'?'Caneta ligada. Toque de novo em Caneta para voltar a ler.':'Borracha ligada. Passe em cima do traço.');
}
function ligarCaneta(){
 const art=document.querySelector('.ae-art');let cur=null,pan=null,stylus=false;
 const apagar=e=>{const l=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.closest?.('.ae-ink')&&x.tagName==='polyline');
  let alvo=l;if(!alvo){for(const [dx,dy] of [[7,0],[-7,0],[0,7],[0,-7],[5,5],[-5,-5]]){alvo=document.elementsFromPoint(e.clientX+dx,e.clientY+dy).find(x=>x.tagName==='polyline'&&x.closest('.ae-ink'));if(alvo)break}}
  if(!alvo)return;const b=alvo.closest('.ae-b'),k=b.dataset.b,m=marcas();m.ink[k].splice(+alvo.dataset.i,1);if(!m.ink[k].length)delete m.ink[k];if(gravar(m))pintar(b)};
 art.addEventListener('pointerdown',e=>{
  if(!live?.modo||e.target.closest('button,textarea,a'))return;
  if(e.pointerType==='pen')stylus=true;
  if(e.pointerType==='touch'&&stylus){pan=e.clientY;art.setPointerCapture(e.pointerId);return}
  e.preventDefault();art.setPointerCapture(e.pointerId);
  if(live.modo==='rub'){cur='rub';apagar(e);return}
  const b=document.elementsFromPoint(e.clientX,e.clientY).map(x=>x.closest?.('.ae-b')).find(Boolean)||[...art.querySelectorAll('.ae-b')].reduce((m,x)=>{const r=x.getBoundingClientRect(),d=Math.abs((r.top+r.bottom)/2-e.clientY);return !m||d<m.d?{x,d}:m},null)?.x;
  if(!b)return;const tmp=svg(['']);b.append(tmp);cur={b,p:[],tmp,r:b.getBoundingClientRect()};
 });
 art.addEventListener('pointermove',e=>{
  if(pan!==null){window.scrollBy(0,pan-e.clientY);pan=e.clientY;return}
  if(!cur)return;if(cur==='rub')return apagar(e);
  for(const x of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])cur.p.push(Math.round((x.clientX-cur.r.left)*1000/cur.r.width)+','+Math.round((x.clientY-cur.r.top)*1000/cur.r.height));
  cur.tmp.firstChild.setAttribute('points',cur.p.join(' '));
 });
 const fim=()=>{pan=null;const c=cur;cur=null;if(!c||c==='rub')return;c.tmp.remove();if(c.p.length<2)return;
  const p=c.p.filter((x,i,a)=>i===a.length-1||i%2===0||a.length<12),m=marcas(),k=c.b.dataset.b;m.ink=m.ink||{};(m.ink[k]=m.ink[k]||[]).push(p.join(' '));if(gravar(m))pintar(c.b)};
 art.addEventListener('pointerup',fim);art.addEventListener('pointercancel',fim);
}

/* anotações */
function notas(){
 const n=marcas().notas||{};document.querySelectorAll('.ae-nota textarea').forEach(t=>{const s=t.closest('.ae-sec'),k=s.querySelector('h3').textContent;t.value=n[k]||'';if(t.value){t.parentNode.hidden=false;s.querySelector('[data-ae=nota]').setAttribute('aria-expanded',true)}
  t.addEventListener('input',()=>{clearTimeout(t._t);t._t=setTimeout(()=>{if(!vivo())return;const m=marcas();m.notas=m.notas||{};if(t.value.trim())m.notas[k]=t.value;else delete m.notas[k];gravar(m)},400)})});
}

/* voz do aparelho */
function falar(){
 const btn=document.querySelector('[data-ae=voz]');
 if(live.falando){live.falando=false;speechSynthesis.cancel();btn.setAttribute('aria-pressed',false);btn.textContent='🔊 Ouvir';document.querySelector('.ae-fala')?.classList.remove('ae-fala');return}
 const l=[...document.querySelectorAll('.ae-b')],y=topo(),me=live;let i=Math.max(0,l.findIndex(x=>x.getBoundingClientRect().bottom>y+4));
 me.falando=true;btn.setAttribute('aria-pressed',true);btn.textContent='⏸ Parar';
 const prox=()=>{if(!me.falando||live!==me||!vivo())return;document.querySelector('.ae-fala')?.classList.remove('ae-fala');
  if(i>=l.length)return falar();const b=l[i++];b.classList.add('ae-fala');if(i>1)b.scrollIntoView({block:'center',behavior:'smooth'});
  const h=b.previousElementSibling?.classList.contains('ae-b')?'':b.closest('.ae-sec').querySelector('h3').textContent+'. ';
  const u=new SpeechSynthesisUtterance(h+[...b.querySelectorAll('td,th,li,p,h4')].map(x=>x.textContent.replace(/→/g,', ').trim()).filter(Boolean).join('. '));u.lang='pt-BR';u.onend=prox;u.onerror=ev=>{if(me.falando&&ev.error!=='canceled'&&ev.error!=='interrupted'){toast('Este aparelho não conseguiu ler em voz alta.');falar()}};speechSynthesis.speak(u)};
 speechSynthesis.cancel();setTimeout(prox,60);
}
function dispose(){if(live){if(live.falando){live.falando=false;speechSynthesis.cancel()}live=null}}

document.addEventListener('click',e=>{
 const c=e.target.closest?.('[data-cor]');if(c&&vivo())return marcar(c.dataset.cor);
 const b=e.target.closest?.('[data-ae]');if(!b)return;const k=b.dataset.ae,id=b.dataset.id;
 if(k==='video')return abrirVideo(id);
 if(k==='link')return void window.open(b.dataset.u,'_blank','noopener,noreferrer');
 if(k==='concluir'){salvarPos();return pedirConclusao(id)}
 if(k==='desfazer'){desfazer(id);return hub(id)}
 if(k==='recarregar')return page(location.hash.slice(1));
 if(!vivo())return;
 const sec=b.closest('.ae-sec');
 if(k==='ex'){const x=sec.querySelector('[data-x='+b.dataset.k+']');x.hidden=!x.hidden;b.setAttribute('aria-expanded',!x.hidden)}
 else if(k==='nota'){const x=sec.querySelector('.ae-nota');x.hidden=!x.hidden;b.setAttribute('aria-expanded',!x.hidden);if(!x.hidden)x.firstChild.focus()}
 else if(k==='indice'){const x=document.querySelector('.ae-idx');x.hidden=!x.hidden;b.setAttribute('aria-expanded',!x.hidden)}
 else if(k==='sec'){document.querySelector('.ae-idx').hidden=true;document.querySelector('[data-ae=indice]').setAttribute('aria-expanded',false);const x=$('ae-s'+b.dataset.i);window.scrollTo(0,x.getBoundingClientRect().top+scrollY-topo())}
 else if(k==='mais'||k==='menos'){const p=posicao(),f=pref();f.fs=Math.max(14,Math.min(30,f.fs+(k==='mais'?1:-1)));f.updatedAt=Date.now();LS.set(PREF,f);document.querySelector('.ae-art').style.setProperty('--aefs',f.fs+'px');if(p)irPara(p.b,p.dy)}
 else if(k==='pen'||k==='rub')modo(k);
 else if(k==='tema'){const w=document.documentElement.dataset.edition==='max'?(LS.get(PREF,{}).claro||'deus'):'max';if(w==='max')LS.set(PREF,{...pref(),claro:document.documentElement.dataset.edition||'deus'});document.querySelector('[data-bu-edition='+w+']')?.click()}
 else if(k==='voz')falar();
 else if(k==='marcador'){const p=posicao();if(p&&setSt(live.id,{marca:{b:p.b,dy:p.dy,sec:p.sec}}))toast('Marcador salvo em: '+p.sec,1)}
 else if(k==='parei'){const s=st(live.id),m=s.marca;if(m){irPara(m.b,m.dy);toast('Marcador: '+m.sec,1)}else if(s.b){irPara(s.b,s.dy);toast('Última posição: '+s.sec,1)}else toast('Toque em "Marcar aqui" para guardar o ponto.')}
});

/* ---------- blocos usados na trilha, nos vídeos e na tela inicial ---------- */
function blocoHTML(bid,{compact=false,topic=''}={}){
 const l=CAT().filter(a=>a.bloco===bid);if(!l.length)return '';
 if(compact)return '<div class="bu-course-lessons">'+l.map(a=>{const d=feita(a.id),s=st(a.id),q=stats(a),same=l.length===1&&a.titulo===topic;
  const label=s.pct&&!d?'Continuar leitura':'Ler teoria';
  const status=d?(d==='leitura'?'Concluída pela leitura':'Concluída pela videoaula'):s.pct?'Leitura em '+s.pct+'%':'Leitura · cerca de '+min(a.min);
  return '<div class="bu-course-lesson"><div class="bu-course-lesson-info"><b>'+(d?'✓ ':'')+esc(same?(a.somenteLeitura?'Teoria escrita':'Teoria escrita e vídeo'):a.titulo)+'</b><small>'+esc(status)+(q.n?' · '+plural(q.n,'questão vinculada','questões vinculadas'):'')+'</small></div><div class="bu-course-actions"><button type="button" class="btn" data-go="teoria/'+a.id+'">'+label+'</button>'+(!a.somenteLeitura?'<button type="button" class="sm ghost" data-ae="video" data-id="'+a.id+'">▶ Videoaula</button>':'')+'<button type="button" class="sm ghost" data-go="teoria/'+a.id+'/resumo">Resumo</button></div></div>';
 }).join('')+'</div>';
 return '<section class="card ae-bloco"><h3>Vídeo ou leitura: você escolhe</h3><p class="mut">Os dois valem igual para concluir a etapa.</p>'+l.map(a=>{const d=feita(a.id),s=st(a.id),q=stats(a);
  return '<div class="ae-li"><div><b>'+(d?'✓ ':'')+esc(a.titulo)+'</b><small>'+(d?(d==='leitura'?'Concluído pela leitura':'Concluído pela videoaula'):s.pct?'Leitura em '+s.pct+'%':'Leitura de cerca de '+min(a.min))+(q.n?' · '+plural(q.n,'questão','questões'):'')+'</small></div><button type="button" class="btn" data-go="teoria/'+a.id+(s.pct&&!d?'/ler':'')+'">'+(s.pct&&!d?'Continuar leitura':'Estudar pela teoria')+'</button>' +(!a.somenteLeitura?'<button type="button" class="btn ghost" data-ae="video" data-id="'+a.id+'">Assistir à aula</button>':'')+'</div>'}).join('')+'</section>';
}
/* Aba "Teoria escrita": todas as aulas, por disciplina. */
function lista(){
 const g=new Map();for(const a of CAT())(g.get(a.disc)||g.set(a.disc,[]).get(a.disc)).push(a);
 const n=CAT().length,ok=CAT().filter(a=>feita(a.id)).length,cur=CAT().filter(a=>!feita(a.id)&&st(a.id).pct).sort((x,y)=>st(y.id).updatedAt-st(x.id).updatedAt)[0];
 pageWrap('teoria','Teoria escrita','<p class="ae-sub">'+ok+' de '+n+' assuntos concluídos</p>'+(cur?'<button type="button" class="btn ae-resume" data-go="teoria/'+cur.id+'/ler">Onde parei · '+esc(cur.titulo)+' · '+st(cur.id).pct+'%</button>':'')+
 [...g].map(([d,l])=>'<section class="card ae-bloco"><h3>'+esc(d)+'</h3>'+l.map(a=>{const f=feita(a.id),s=st(a.id),q=ids(a).length;return '<button type="button" class="ae-row" data-go="teoria/'+a.id+'"><span class="ae-ck'+(f?' ok':'')+'">'+(f?'✓':a.etapa)+'</span><span><b>'+esc(a.titulo)+'</b><small>'+(f?'Concluído':s.pct?'Leitura em '+s.pct+'%':'Leitura de cerca de '+min(a.min))+' · '+plural(q,'questão FCC','questões FCC')+'</small></span><span aria-hidden="true">›</span></button>'}).join('')+'</section>').join('')+
 '<p class="mut">Aqui ficam os assuntos de teoria. Os que são só de lei continuam em Lei seca.</p>');
}
function page(r){salvarPos();dispose();const [,id,sub]=r.split('/');if(!id)return lista();return sub==='opcoes'?hub(id):ler(id,sub||'ler')}
const normText=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const textOf=html=>String(html||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const hashTexto=html=>hash(normText(textOf(html)));
function svgInk(tr){
 const N='http://www.w3.org/2000/svg',s=document.createElementNS(N,'svg');s.setAttribute('class','ae-ink');s.setAttribute('viewBox','0 0 100 100');s.setAttribute('aria-hidden','true');
 tr.forEach((p,i)=>{const l=document.createElementNS(N,'polyline');l.setAttribute('points',p);l.dataset.i=i;s.append(l)});return s;
}
window.BUAnotHelpers={hash,hashTexto,norm:normText,textOf,svgInk,prioridadeHTML};
return {page,set,get,concluir,has:id=>!!get(id),blocoHTML,dispose,feita,st,stats,catalogo:CAT,flush:salvarPos,_parse:parse};
};

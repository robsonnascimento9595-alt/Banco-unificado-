/* Caderno digital sincronizado com a videoaula. Conteúdo em dados/cadernos-video/*.js.
   Não cria player: escuta o relógio do player existente e pede a ele para avançar.
   Chaves próprias: bu3-cadernoVideoPref-v1, bu3-cadernoVideoMarcas-v1:<vídeo>, bu3-cadernoVideoPos-v1:<vídeo>. */
'use strict';
window.BUCadernoVideoInit=H=>{
const {LS,P,esc}=H,PREF=P+'cadernoVideoPref-v1',MK=id=>P+'cadernoVideoMarcas-v1:'+id,POS=id=>P+'cadernoVideoPos-v1:'+id;
const aula=id=>window.BU_CADERNOS_VIDEO?.aulas?.[id]||null;
const CORES={y:'Amarelo',g:'Verde',p:'Rosa',b:'Azul'},VISTAS={completo:'Caderno completo',rapida:'Revisão rápida',grifos:'Meus grifos',prioridades:'Prioridades FCC',erros:'Meus erros'};
const lim=(n,a,b)=>Math.max(a,Math.min(b,n)),hora=s=>H.hora(s);
const pref=()=>({modo:'video',pct:55,fs:17,seguir:true,barra:false,cor:'y',empilhado:false,ritmo:'confortavel',...LS.get(PREF,{})});
const setPref=o=>LS.set(PREF,{...pref(),...o,updatedAt:Date.now()});
const AH=window.BUAnotHelpers||{
 norm:t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),
 hash:t=>{let h=5381;for(let i=0;i<t.length;i++)h=((h<<5)+h^t.charCodeAt(i))>>>0;return h.toString(36)},
 textOf:html=>String(html||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim(),
 svgInk:tr=>{const N='http://www.w3.org/2000/svg',s=document.createElementNS(N,'svg');s.setAttribute('class','ae-ink');s.setAttribute('viewBox','0 0 100 100');s.setAttribute('aria-hidden','true');tr.forEach((p,i)=>{const l=document.createElementNS(N,'polyline');l.setAttribute('points',p);l.dataset.i=i;s.append(l)});return s}
};
const norm=AH.norm,hash=AH.hash,hashTexto=AH.hashTexto||(html=>hash(norm(AH.textOf(html))));
function secaoEm(a,t){return a.secoes.findIndex(s=>t>=s.i&&t<s.f)}
let live=null;

/* ---------- conteúdo ---------- */
function chaveMarca(b,m){
 const k=b.dataset.b,leg=b.dataset.bLegado;
 if(m?.hl?.[k]||m?.ink?.[k])return k;
 if(leg&&(m?.hl?.[leg]||m?.ink?.[leg]))return leg;
 return k;
}
function esquema(e){return '<div class="bu-cad-niv n-'+esc(e.cor||'a')+'"><b>'+esc(e.titulo)+'</b><ul>'+e.itens.map(x=>'<li>'+esc(x)+'</li>').join('')+(e.exemplos?.length?'<li>Exemplos<ul>'+e.exemplos.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></li>':'')+'</ul></div>'}
function bloco(b){const html=b.esquema?esquema(b.esquema):b.html;const k=esc(b.id)+'~t'+hashTexto(html),leg=esc(b.id)+'~'+hash(html);return '<div class="ae-b" data-b="'+k+'" data-b-legado="'+leg+'"'+(b.r?' data-r="1"':'')+'>'+html+'</div>'+(b.seta?'<span class="bu-cad-seta" aria-hidden="true">↓</span>':'')}
function secao(s,n){
 const p={alta:'Alta',media:'Média',baixa:'Baixa'}[s.p];
 const conferido=s.st==='conferido';
 const notaId='bu-cad-nota-'+esc(s.id);
 const selo=conferido?'<span class="bu-cad-status ok" title="Conferido com print ou anotação real da aula">✓ Lousa conferida</span>':'<span class="bu-cad-status pend" title="Paráfrase baseada em legendas automáticas ou tema pendente de conferência visual">Pendente de conferência</span>';
 const blocoConferido=s.b?.length?'<div class="bu-cad-conf-box"><strong>✓ Esquema conferido da aula'+(Number.isFinite(s.visto)?' <button type="button" data-cad-ir="'+s.visto+'">▶ Lousa em '+hora(s.visto)+'</button>':'')+'</strong>'+s.b.map(bloco).join('')+(s.fonte?'<p class="bu-cad-fonte">'+esc(s.fonte)+'</p>':'')+'</div>':'';
 const anterior=(!conferido&&s.b?.length?s.b.map(bloco).join(''):'')+
  (s.resumo?.length?'<div class="bu-cad-resumo">'+s.resumo.map(bloco).join('')+'</div>':'')+
  (s.st==='pendente'&&!s.resumo?.length&&!s.lousa?.length?'<p class="bu-cad-pend">Material deste trecho ainda não conferido.</p>':'')+
  (!conferido&&s.fonte?'<p class="bu-cad-fonte">'+(Number.isFinite(s.visto)?'<button type="button" data-cad-ir="'+s.visto+'">▶ Lousa em '+hora(s.visto)+'</button> ':'')+esc(s.fonte)+'</p>':'')+
  (s.theo?.length?'<div class="bu-cad-theo"><strong>Complemento do Theo</strong>'+s.theo.map(bloco).join('')+'</div>':'');
 const conteudo=s.lousa?.length?
  (conferido?blocoConferido:'')+
  '<div class="bu-cad-lousa">'+s.lousa.map(bloco).join('')+'</div>'+
  (s.lousaComplemento?.length?'<div class="bu-cad-theo bu-lousa-complemento"><strong>Complementos do Theo · FCC</strong>'+s.lousaComplemento.map(bloco).join('')+'</div>':'')+
  (anterior?'<details class="bu-cad-anterior"><summary>Material anterior e suas marcações</summary>'+anterior+'</details>':''):
  (conferido?blocoConferido:'')+anterior;
 return '<section class="bu-cad-sec" id="bu-cad-'+esc(s.id)+'" data-s="'+esc(s.id)+'" data-st="'+esc(s.st||'pendente')+'"'+(s.p?' data-p="'+esc(s.p)+'"':'')+'>'+
  '<button type="button" class="bu-cad-ir" data-cad-ir="'+s.i+'" aria-label="Ir para '+hora(s.i)+' no vídeo: '+esc(s.t)+'"><span class="bu-cad-tit">'+n+'. '+esc(s.t)+'</span><span class="bu-cad-hora"><span>▶ '+hora(s.i)+' – '+hora(s.f)+' · aprox.</span>'+selo+(p?' <span class="ae-prio ae-prio-'+s.p+'">Prioridade '+p+'</span>':'')+'</span></button>'+
  conteudo+
  '<button type="button" class="bu-cad-nota-btn" data-cad="nota" aria-expanded="false" aria-controls="'+notaId+'">✎ Anotar</button><textarea id="'+notaId+'" hidden aria-label="Minha anotação: '+esc(s.t)+'" placeholder="O que o professor escreveu ou falou aqui"></textarea></section>';
}
function errosHTML(a){
 const E=window.BUAulaEscrita;
 if(typeof E?.set!=='function')return '<p class="bu-cad-vazio">O filtro de questões erradas não está disponível neste modo.</p>';
 const q=E.set('teoria-erros-'+a.assunto)?.qs||[];
 if(!q.length)return '<p class="bu-cad-vazio">Nenhum erro pendente neste assunto.</p>';
 return '<p><button type="button" data-cad="refazer">↺ Refazer '+q.length+(q.length===1?' questão errada':' questões erradas')+'</button></p>'+q.map(id=>{const x=H.QB[id],d=document.createElement('div');d.innerHTML=x?.e||'';const t=d.textContent.trim();return '<div class="bu-cad-erro">'+esc(t.length>260?t.slice(0,260)+'…':t)+'</div>'}).join('');
}

/* ---------- montagem ---------- */
function montar({workspace,yt,play}){
 desmontar();
 const a=yt&&aula(yt.id),primary=workspace?.querySelector('.bu-video-primary');if(!a||!primary)return;
 const pf=pref(),modos=document.createElement('div'),div=document.createElement('div'),cad=document.createElement('section');
 modos.className='bu-cad-modos';modos.setAttribute('role','group');modos.setAttribute('aria-label','Modo de visualização');
 modos.innerHTML='<button type="button" data-cad-modo="video" aria-controls="bu-cad-painel">▶ Vídeo</button><button type="button" data-cad-modo="dividido" aria-controls="bu-cad-painel">◧ Vídeo + texto</button><button type="button" data-cad-modo="texto" aria-controls="bu-cad-painel">≡ Texto</button><button type="button" class="bu-cad-inv" data-cad="inverter" aria-label="Inverter a proporção entre vídeo e texto" title="Inverter proporção">⇄</button><button type="button" class="bu-cad-empilha" data-cad="empilhar" aria-pressed="'+!!pf.empilhado+'" title="Alternar entre lado a lado e vídeo acima do texto">'+(pf.empilhado?'◧ Lado a lado':'⇅ Empilhar')+'</button><button type="button" class="bu-cad-tela" data-cad="tela" aria-label="Entrar ou sair da tela cheia" title="Tela cheia">⛶</button>';
 div.className='bu-cad-div';div.tabIndex=0;div.setAttribute('role','separator');div.setAttribute('aria-orientation','vertical');div.setAttribute('aria-label','Divisória entre vídeo e texto');div.setAttribute('aria-valuemin','25');div.setAttribute('aria-valuemax','75');
 cad.id='bu-cad-painel';cad.className='bu-cad'+(a.pilotoLousa?' bu-cad-piloto':'');cad.setAttribute('aria-label','Caderno digital');
 cad.innerHTML='<div class="bu-cad-topo"><button type="button" data-cad="barra" aria-label="Ferramentas do caderno">🖊 Ferramentas</button><select data-cad-vista aria-label="O que revisar" hidden>'+Object.entries(VISTAS).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select><button type="button" data-cad="tocar" hidden>▶ Ouvir aula</button><button type="button" class="bu-cad-fim" data-cad="seguir" title="Acompanhar o vídeo automaticamente">Seguir vídeo</button><button type="button" data-cad="atual" hidden>↧ Trecho atual</button></div>'+
  '<div class="bu-cad-topo" data-cad-barra hidden><button type="button" data-ferr="caneta" aria-label="Caneta" title="Caneta">✏️</button><button type="button" data-ferr="marca">Marca-texto</button><button type="button" data-ferr="borracha">Borracha</button><button type="button" data-cad="desfazer" aria-label="Desfazer" title="Desfazer">↶</button><button type="button" data-cad="refazer-traco" aria-label="Refazer" title="Refazer">↷</button><button type="button" data-cad="menos" aria-label="Diminuir letra">A−</button><span class="bu-cad-fs-val" data-cad-fs aria-live="polite">'+pf.fs+'px</span><button type="button" data-cad="mais" aria-label="Aumentar letra">A+</button><label class="bu-cad-ritmo">Ritmo<select data-cad-ritmo aria-label="Espaçamento e ritmo de leitura"><option value="compacto"'+(pf.ritmo==='compacto'?' selected':'')+'>Compacto</option><option value="confortavel"'+(pf.ritmo==='confortavel'||!pf.ritmo?' selected':'')+'>Confortável</option><option value="amplo"'+(pf.ritmo==='amplo'?' selected':'')+'>Amplo</option></select></label><button type="button" data-cad="marcador" aria-label="Marcar esta página" title="Marcar esta página">🔖</button><button type="button" data-cad="parei">Onde parei</button>'+
  Object.entries(CORES).map(([k,n])=>'<button type="button" class="bu-cad-cor c-'+k+'" data-cad-cor="'+k+'" aria-label="Marca-texto '+n+'" hidden></button>').join('')+
  '<input type="search" aria-label="Buscar no caderno" placeholder="Buscar"><small data-cad-n></small><button type="button" data-cad="prox" aria-label="Próximo resultado" hidden>↓</button></div>'+
  '<div class="bu-cad-aviso" role="status" hidden></div><div class="bu-cad-corpo" tabindex="0"><div class="bu-cad-art"></div></div>';
 primary.prepend(modos);primary.append(div,cad);
 // Recolhe a lista duplicada de horários em .bu-theory; mantém relógio e botão Só teoria visíveis.
 const td=workspace.querySelector('.bu-theory>details');if(td)td.open=false;
 workspace.classList.add('bu-cad-on');workspace.dataset.cadLayout=pf.empilhado?'empilhado':'lado';workspace.dataset.cadRitmo=pf.ritmo||'confortavel';workspace.style.setProperty('--cad-pct',pf.pct);cad.style.setProperty('--cad-fs',pf.fs+'px');
 const $=s=>cad.querySelector(s),corpo=$('.bu-cad-corpo'),art=$('.bu-cad-art');
 art.innerHTML='<div class="bu-cad-origem">'+(a.pilotoLousa?'Esquemas próprios baseados nas explicações e nas legendas automáticas desta aula, inclusive esclarecimentos durante exercícios. Não é transcrição literal. Minutagens aproximadas. Complementos do Theo separados.':'Resumo didático próprio do Banco; horários aproximados. As anotações do professor são identificadas pela fonte quando conferidas.')+'</div><div data-cad-lista>'+a.secoes.map((s,i)=>secao(s,i+1)).join('')+'</div><div class="bu-cad-extra"></div>';
 const L=live={id:yt.id,a,workspace,primary,modos,div,cad,corpo,art,$,play,modo:'',vista:'completo',ferr:'',cor:pf.cor,seguir:pf.seguir!==false,solto:false,atual:-1,tempo:null,orig:{},undo:[],redo:[],ancora:LS.get(POS(yt.id),null),pendente:null,achados:[],ix:-1};
 art.querySelectorAll('.ae-b').forEach(b=>L.orig[b.dataset.b]=b.innerHTML);
 pintarTudo();notas();barra(pf.barra);seguirUI();
 modos.addEventListener('click',clique);cad.addEventListener('click',clique);
 $('[data-cad-vista]').onchange=e=>vista(e.target.value);
 $('[data-cad-ritmo]').onchange=e=>{const v=e.target.value;setPref({ritmo:v});workspace.dataset.cadRitmo=v;restaurar()};
 $('input').oninput=()=>buscar(true);$('input').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();proximo()}};
 for(const ev of ['wheel','touchmove','pointerdown','keydown','focusin'])corpo.addEventListener(ev,e=>{if(e.target.closest?.('.bu-cad-ir'))return;soltar()},{passive:true});
 corpo.addEventListener('scroll',()=>{if(live!==L||L.restaurando||!corpo.clientHeight||L.vista!=='completo')return;const p=posicao();if(p){L.ancora={...L.ancora,...p};clearTimeout(L.tp);L.tp=setTimeout(salvarPos,600)}},{passive:true});
 L.ro=new ResizeObserver(()=>{if(live===L&&corpo.clientWidth!==L.larg){L.larg=corpo.clientWidth;checarReflowTinta();restaurar()}});L.ro.observe(corpo);
 arrastar();desenhar();modo(pf.modo,true);desfUI();
 const r=H.retomada(yt);if(r)tempo(yt.id,r.time,true);
}
function desmontar(){if(!live)return;salvarPos();flushNotas();live.ro?.disconnect();clearTimeout(live.tp);clearTimeout(live.ta);clearTimeout(live.tw);globalThis.CSS?.highlights?.delete('bu-cad-busca');live=null}
const barraVideo=()=>live?.workspace.querySelector('.bu-video-speed');
function aviso(html,ms=5000){const e=live.$('.bu-cad-aviso');e.innerHTML=html;e.hidden=!html;clearTimeout(live.ta);const L=live;if(html)L.ta=setTimeout(()=>{if(live===L)e.hidden=true},ms)}

/* ---------- modos e proporção ---------- */
function modo(m,inicio){
 if(!['video','dividido','texto'].includes(m))m='video';
 const L=live;L.modo=m;L.workspace.dataset.cad=m;
 L.modos.querySelectorAll('[data-cad-modo]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cadModo===m));
 const temIframe=!!L.workspace.querySelector('.bu-video-player iframe');
 const tocar=L.$('[data-cad=tocar]');
 L.$('[data-cad-vista]').hidden=m!=='texto';
 tocar.hidden=m!=='texto';
 tocar.textContent=temIframe?'⏯ Áudio':'▶ Ouvir aula';
 if(m!=='texto'&&L.vista!=='completo')vista('completo');
 if(!inicio){setPref({modo:m});if(!L.workspace.classList.contains('bu-video-expanded'))L.workspace.scrollIntoView({block:'start'})}
 pct(pref().pct);restaurar();
 if(L.a.pilotoLousa&&!inicio&&m==='dividido'&&L.seguir){L.solto=false;const sec=L.art.querySelector('[aria-current=time]');if(sec&&L.corpo.clientHeight)focar(sec);seguirUI()}
}
function pct(v,salvar){v=lim(Math.round(v),25,75);live.workspace.style.setProperty('--cad-pct',v);live.div.setAttribute('aria-valuenow',v);if(salvar)setPref({pct:v});return v}
function arrastar(){
 const L=live,d=L.div;let id=null,v=0;
 d.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;id=e.pointerId;v=0;d.setPointerCapture(id);L.workspace.classList.add('bu-cad-arrasta');e.preventDefault()});
 d.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const r=L.workspace.getBoundingClientRect();v=pct((e.clientX-r.left)*100/r.width)});
 const fim=e=>{if(e.pointerId!==id)return;id=null;L.workspace.classList.remove('bu-cad-arrasta');if(v)pct(v,true)};
 d.addEventListener('pointerup',fim);d.addEventListener('pointercancel',fim);
 d.addEventListener('dblclick',()=>pct(60,true));
 d.addEventListener('keydown',e=>{const x={ArrowLeft:-5,ArrowRight:5}[e.key];if(!x)return;e.preventDefault();pct(pref().pct+x,true)});
}

/* ---------- posição da leitura ---------- */
const itens=()=>[...live.art.querySelectorAll('.bu-cad-sec')].filter(x=>x.offsetParent);
function posicao(){
 const y=live.corpo.getBoundingClientRect().top,s=itens().find(x=>x.getBoundingClientRect().bottom>y+4);if(!s)return null;
 const b=[...s.querySelectorAll('.bu-cad-ir,.ae-b')].find(x=>x.offsetParent&&x.getBoundingClientRect().bottom>y+4)||s;
 return {s:s.dataset.s,b:b.dataset.b||'',dy:Math.max(0,Math.round(y-b.getBoundingClientRect().top))};
}
function rolar(el,dy=0){const L=live;L.restaurando=true;L.corpo.scrollTop+=el.getBoundingClientRect().top-L.corpo.getBoundingClientRect().top+dy;requestAnimationFrame(()=>requestAnimationFrame(()=>{L.restaurando=false}))}
function irPos(p){if(!p||!live.corpo.clientHeight)return false;const s=live.art.querySelector('[data-s="'+CSS.escape(p.s)+'"]');if(!s?.offsetParent)return false;const b=p.b&&s.querySelector('[data-b="'+CSS.escape(p.b)+'"]');rolar(b||s,p.dy||0);return true}
function restaurar(){if(live.vista==='completo')irPos(live.ancora)}
function salvarPos(){const a=live?.ancora;if(!a)return;const o=LS.get(POS(live.id),{});if(o.s===a.s&&o.b===a.b&&o.dy===a.dy)return;LS.set(POS(live.id),{...o,s:a.s,b:a.b,dy:a.dy,updatedAt:Date.now()})}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&live){salvarPos();flushNotas()}});
window.addEventListener('pagehide',()=>{if(live){salvarPos();flushNotas()}});

/* ---------- sincronização com o vídeo ---------- */
function tempo(id,t,inicio){
 const L=live;if(!L||L.id!==id||!Number.isFinite(t)||!L.workspace.isConnected)return;
 L.tempo=t;const i=secaoEm(L.a,t);if(!inicio&&L.modo==='texto')L.$('[data-cad=tocar]').hidden=false;
 if(i===L.atual)return;L.atual=i;
 L.art.querySelector('[aria-current=time]')?.removeAttribute('aria-current');
 const s=i<0?null:L.art.querySelector('[data-s="'+L.a.secoes[i].id+'"]');s?.setAttribute('aria-current','time');
 seguirUI();
 if(s&&(!inicio||L.a.pilotoLousa)&&L.seguir&&!L.solto&&!L.ferr&&L.vista==='completo'&&L.corpo.clientHeight)focar(s);
}
function focar(s){rolar(s,-4);live.ancora={...live.ancora,s:s.dataset.s,b:'',dy:0};salvarPos()}
function soltar(){if(!live.seguir||live.solto)return;live.solto=true;seguirUI()}
function seguirUI(){const L=live;L.$('[data-cad=seguir]').setAttribute('aria-pressed',L.seguir);L.$('[data-cad=atual]').hidden=!(L.atual>=0&&(L.a.pilotoLousa||L.solto||!L.seguir))}
function irPara(t){
 const L=live;L.solto=false;seguirUI();if(L.modo==='texto')modo('dividido');
 if(L.workspace.querySelector('.bu-video-player iframe')){
  if(barraVideo()?.buIrPara?.(t)){L.pendente=null;return}
 }else L.play();
 L.pendente=t;clearTimeout(L.tw);
 L.tw=setTimeout(()=>{if(live===L&&L.pendente===t){L.pendente=null;aviso('O player não respondeu. <a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v='+L.id+'&t='+t+'s">Abrir em '+hora(t)+' no YouTube ↗</a>',20000)}},21000);
}
function pronto(bar){const L=live;if(!L||bar!==barraVideo()||L.pendente===null)return;const t=L.pendente;L.pendente=null;bar.buIrPara?.(t)}

/* ---------- revisão ---------- */
function vista(v){
 const L=live;L.vista=v;L.$('[data-cad-vista]').value=v;const m=marcas(),ex=L.art.querySelector('.bu-cad-extra'),lista=L.art.querySelector('[data-cad-lista]');
 lista.hidden=v==='erros';let n=0,fora=0;
 for(const s of L.art.querySelectorAll('.bu-cad-sec')){
  const nota=!!m.notas?.[s.dataset.s],todos=v==='completo'||v==='prioridades'&&s.dataset.p==='alta';let ok=0;
  for(const b of s.querySelectorAll('.ae-b')){const k=chaveMarca(b,m),legacy=!!b.closest('.bu-cad-anterior'),x=legacy&&v!=='completo'?v==='grifos'&&!!(m.hl?.[k]||m.ink?.[k]):todos||v==='rapida'&&b.dataset.r==='1'||v==='grifos'&&(m.hl?.[k]||m.ink?.[k]);b.hidden=!x;if(x)ok++}
  for(const e of s.querySelectorAll('.bu-cad-seta,.bu-cad-pend,.bu-cad-fonte'))e.hidden=!todos;
  for(const e of s.querySelectorAll('.bu-cad-theo,.bu-cad-resumo,.bu-cad-lousa,.bu-cad-conf-box'))e.hidden=!e.querySelector('.ae-b:not([hidden])');
  for(const d of s.querySelectorAll('.bu-cad-anterior')){d.hidden=v!=='completo'&&!d.querySelector('.ae-b:not([hidden])');if(v==='grifos'&&!d.hidden)d.open=true;else if(v!=='completo')d.open=false}
  const mostra=todos||ok>0||nota&&v!=='prioridades';s.hidden=!mostra;if(mostra)n++;else fora++;
 }
 ex.innerHTML=v==='erros'?errosHTML(L.a):v==='grifos'&&!n?'<p class="bu-cad-vazio">Você ainda não grifou nem anotou nada nesta aula.</p>':v==='rapida'&&fora?'<p class="bu-cad-vazio">'+fora+(fora===1?' trecho ficou':' trechos ficaram')+' fora desta revisão rápida.</p>':'';
 if(v==='completo')restaurar();else L.corpo.scrollTop=0;buscar();
}

/* ---------- marcas ---------- */
const marcas=()=>LS.get(MK(live.id),{});
function gravar(m){m.updatedAt=Date.now();if(LS.set(MK(live.id),m))return true;aviso('Sem espaço para salvar esta marca.');return false}
function carimbar(m,tipo,k){m.porBloco=m.porBloco||{};m.porBloco[tipo+':'+k]=Date.now()}
/* Anotações ficam fora do desfazer: o campo de texto já tem o dele. */
function mudar(fn,meta){
 const m=marcas(),antes=JSON.stringify([m.hl||{},m.ink||{}]);fn(m);const depois=JSON.stringify([m.hl||{},m.ink||{}]);if(depois===antes)return;
 const a=JSON.parse(antes),b=JSON.parse(depois),t=Date.now();m.porBloco=m.porBloco||{};
 if(meta?.tipo&&meta?.k)m.porBloco[meta.tipo+':'+meta.k]=t;
 else{for(const [i,tipo] of [[0,'hl'],[1,'ink']])for(const k of new Set([...Object.keys(a[i]||{}),...Object.keys(b[i]||{})]))if(JSON.stringify(a[i]?.[k])!==JSON.stringify(b[i]?.[k]))m.porBloco[tipo+':'+k]=t}
 if(!gravar(m))return pintarTudo();live.undo.push(antes);if(live.undo.length>50)live.undo.shift();live.redo=[];desfUI();
}
function trocar(de,para){const x=live[de].pop();if(!x)return;const m=marcas(),antes=JSON.stringify([m.hl||{},m.ink||{}]),a=JSON.parse(antes),b=JSON.parse(x);[m.hl,m.ink]=b;const t=Date.now();m.porBloco=m.porBloco||{};for(const [i,tipo] of [[0,'hl'],[1,'ink']])for(const k of new Set([...Object.keys(a[i]||{}),...Object.keys(b[i]||{})]))if(JSON.stringify(a[i]?.[k])!==JSON.stringify(b[i]?.[k]))m.porBloco[tipo+':'+k]=t;if(!gravar(m)){live[de].push(x);return}live[para].push(antes);pintarTudo();desfUI()}
function desfUI(){live.$('[data-cad=desfazer]').disabled=!live.undo.length;live.$('[data-cad=refazer-traco]').disabled=!live.redo.length}
/* Traços SVG reutilizando BUAnotHelpers.svgInk, com aviso não-destrutivo quando a largura do bloco muda muito. */
const svg=AH.svgInk;
function checarReflowTinta(){
 if(!live)return;
 const m=marcas();
 if(!m.inkMeta)return;
 for(const b of live.art.querySelectorAll('.ae-b')){
  const k=chaveMarca(b,m),meta=m.inkMeta?.[k];
  const old=b.querySelector('.bu-cad-ink-aviso');
  if(!m.ink?.[k]?.length||!meta?.w||!b.offsetParent){old?.remove();continue}
  const atual=b.getBoundingClientRect().width;
  if(atual>0&&Math.abs(atual-meta.w)/meta.w>0.18){
   if(!old){const n=document.createElement('div');n.className='bu-cad-ink-aviso';n.textContent='Largura alterada: traços à mão livre preservados; ajuste a divisória se precisar alinhar.';b.append(n)}
  }else old?.remove();
 }
}
function pintar(b){
 const m=marcas(),k=chaveMarca(b,m);b.innerHTML=live.orig[b.dataset.b];
 for(const r of m.hl?.[k]||[]){
  const w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT),ns=[];let n,p=0;while(n=w.nextNode()){ns.push([n,p]);p+=n.length}
  for(const [t,i] of ns){const s=Math.max(r[0]-i,0),e=Math.min(r[1]-i,t.length);if(s>=e)continue;
   const mid=t.splitText(s);mid.splitText(e-s);const h=document.createElement('mark');h.className='ae-h c-'+r[2];h.dataset.p=r[0];mid.replaceWith(h);h.append(mid)}
 }
 if(m.ink?.[k]?.length){b.append(svg(m.ink[k]));checarReflowTinta()}
}
function pintarTudo(){live.art.querySelectorAll('.ae-b').forEach(pintar);buscar()}
function grifar(b,i,f,c){
 const k=chaveMarca(b,marcas()),n=b.textContent.length;mudar(m=>{m.hl=m.hl||{};const a=Array(n).fill('');
  for(const r of m.hl[k]||[])for(let x=r[0];x<Math.min(r[1],n);x++)a[x]=r[2];
  for(let x=i;x<f;x++)a[x]=c;
  const out=[];for(let x=0;x<n;x++)if(a[x]){const u=out.at(-1);if(u&&u[1]===x&&u[2]===a[x])u[1]++;else out.push([x,x+1,a[x]])}
  if(out.length)m.hl[k]=out;else delete m.hl[k]},{tipo:'hl',k});pintar(b);
}
function letra(x,y){
 let n,o;if(document.caretPositionFromPoint){const p=document.caretPositionFromPoint(x,y);n=p?.offsetNode;o=p?.offset}else{const r=document.caretRangeFromPoint?.(x,y);n=r?.startContainer;o=r?.startOffset}
 const b=n&&(n.nodeType===1?n:n.parentElement)?.closest('.bu-cad .ae-b');if(!b||n.nodeType!==3)return null;
 const r=document.createRange();r.selectNodeContents(b);r.setEnd(n,o);return {b,p:r.toString().length};
}
function ferramenta(f){
 const L=live;L.ferr=L.ferr===f?'':f;L.art.classList.toggle('bu-cad-desenha',!!L.ferr);L.art.dataset.ferr=L.ferr;
 L.cad.querySelectorAll('[data-ferr]').forEach(b=>{if(b!==L.art)b.setAttribute('aria-pressed',b.dataset.ferr===L.ferr)});corUI();
 aviso(L.ferr?{caneta:'Caneta ligada. Toque de novo para voltar a rolar.',marca:'Passe o dedo ou a caneta sobre as palavras.',borracha:'Passe sobre o traço ou o grifo para apagar.'}[L.ferr]:'',3500);
}
function corUI(){live.cad.querySelectorAll('[data-cad-cor]').forEach(b=>{b.hidden=live.ferr!=='marca';b.setAttribute('aria-pressed',b.dataset.cadCor===live.cor)})}
function desenhar(){
 const L=live,art=L.art;let c=null,pan=null,stylus=false;
 const apagar=e=>{
  for(const [dx,dy] of [[0,0],[7,0],[-7,0],[0,7],[0,-7],[5,5],[-5,-5]])for(const x of document.elementsFromPoint(e.clientX+dx,e.clientY+dy)){
   const b=x.closest?.('.bu-cad .ae-b');if(!b)continue;const k=chaveMarca(b,marcas());
   if(x.tagName==='polyline'){mudar(m=>{m.ink[k].splice(+x.dataset.i,1);if(!m.ink[k].length){delete m.ink[k];if(m.inkMeta)delete m.inkMeta[k]}},{tipo:'ink',k});return pintar(b)}
   if(x.tagName==='MARK'&&!dx&&!dy){mudar(m=>{m.hl[k]=m.hl[k].filter(r=>r[0]!==+x.dataset.p);if(!m.hl[k].length)delete m.hl[k]},{tipo:'hl',k});return pintar(b)}
  }};
 art.addEventListener('mousedown',e=>{if(L.ferr&&!e.target.closest('button,textarea,a'))e.preventDefault()});
 art.addEventListener('contextmenu',e=>{if(L.ferr)e.preventDefault()});
 art.addEventListener('pointerdown',e=>{
  if(!L.ferr||!e.isPrimary||e.target.closest('button,textarea,a'))return;
  if(e.pointerType==='pen')stylus=true;
  if(e.pointerType==='touch'&&stylus){pan=e.clientY;art.setPointerCapture(e.pointerId);return}
  e.preventDefault();art.setPointerCapture(e.pointerId);
  if(L.ferr==='borracha'){c={t:'b'};return apagar(e)}
  if(L.ferr==='marca'){const l=letra(e.clientX,e.clientY);if(l)c={t:'m',b:l.b,i:l.p,f:l.p};return}
  let b=e.target.closest('.ae-b');
  if(!b)b=[...art.querySelectorAll('.ae-b')].filter(x=>x.offsetParent).reduce((m,x)=>{const r=x.getBoundingClientRect(),d=Math.max(r.top-e.clientY,e.clientY-r.bottom,0);return d<40&&(!m||d<m.d)?{x,d}:m},null)?.x;
  if(!b){aviso('A caneta escreve sobre o conteúdo. Neste trecho, use ✎ Anotar.');return}
  const em=parseFloat(getComputedStyle(b).fontSize)/100,tmp=svg(['']);b.append(tmp);c={t:'c',b,p:[],em,tmp,r:b.getBoundingClientRect()};
 });
 art.addEventListener('pointermove',e=>{
  if(pan!==null){L.corpo.scrollTop+=pan-e.clientY;pan=e.clientY;return}
  if(!c)return;if(c.t==='b')return apagar(e);
  if(c.t==='m'){const l=letra(e.clientX,e.clientY);if(l?.b===c.b)c.f=l.p;return}
  for(const x of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])c.p.push(Math.round((x.clientX-c.r.left)/c.em)+','+Math.round((x.clientY-c.r.top)/c.em));
  c.tmp.firstChild.setAttribute('points',c.p.join(' '));
 });
 const fim=ok=>()=>{
  pan=null;const x=c;c=null;if(!x||x.t==='b')return;x.tmp?.remove();if(!ok)return;
  if(x.t==='m'){const t=x.b.textContent;let i=Math.min(x.i,x.f),f=Math.max(x.i,x.f);const w=/[\p{L}\p{N}-]/u,cortes=new Set(),tw=document.createTreeWalker(x.b,NodeFilter.SHOW_TEXT);let n,p=0;while(n=tw.nextNode()){cortes.add(p);p+=n.length}
   // Itens de lista vizinhos não têm espaço entre si: a palavra termina no fim do próprio item.
   while(i>0&&!cortes.has(i)&&w.test(t[i-1])&&w.test(t[i]||''))i--;while(f<t.length&&w.test(t[f])&&(f===i||!cortes.has(f)&&w.test(t[f-1])))f++;if(f>i)grifar(x.b,i,f,L.cor);return}
  if(x.p.length<2)return;const p=x.p.filter((_,i,a)=>i===a.length-1||i%2===0||a.length<12),k=chaveMarca(x.b,marcas()),larg=Math.round(x.r.width);
  mudar(m=>{m.ink=m.ink||{};(m.ink[k]=m.ink[k]||[]).push(p.join(' '));m.inkMeta=m.inkMeta||{};m.inkMeta[k]={w:larg};carimbar(m,'inkMeta',k)},{tipo:'ink',k});pintar(x.b)};
 art.addEventListener('pointerup',fim(true));art.addEventListener('pointercancel',fim(false));
}
function notas(){
 const n=marcas().notas||{};live.art.querySelectorAll('textarea').forEach(t=>{const k=t.closest('.bu-cad-sec').dataset.s;t.value=n[k]||'';if(t.value){t.hidden=false;t.previousElementSibling.setAttribute('aria-expanded',true)}
  t.oninput=()=>{t.dataset.sujo='1';clearTimeout(t._t);const L=live;t._t=setTimeout(()=>{if(live===L)flushNotas()},400)}});
}
function flushNotas(){
 const l=[...live.art.querySelectorAll('textarea[data-sujo]')];if(!l.length)return;const m=marcas();m.notas=m.notas||{};
 for(const t of l){const k=t.closest('.bu-cad-sec').dataset.s;if(t.value.trim())m.notas[k]=t.value;else delete m.notas[k];carimbar(m,'nota',k)}
 if(gravar(m))l.forEach(t=>delete t.dataset.sujo);
}

/* ---------- busca ---------- */
function buscar(ir){
 const L=live,q=norm(L.$('input').value.trim()),out=L.$('[data-cad-n]');L.art.querySelectorAll('.bu-cad-acha').forEach(x=>x.classList.remove('bu-cad-acha'));
 globalThis.CSS?.highlights?.delete('bu-cad-busca');L.achados=[];const R=[];
 if(q.length>1)for(const x of L.art.querySelectorAll('.bu-cad-tit,.ae-b,textarea')){
  if(!x.offsetParent)continue;if(!norm(x.value??x.textContent).includes(q))continue;L.achados.push(x);
  const w=document.createTreeWalker(x,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=norm(n.data);if(t.length!==n.length)continue;for(let i=t.indexOf(q);i>=0;i=t.indexOf(q,i+q.length)){const r=document.createRange();r.setStart(n,i);r.setEnd(n,i+q.length);R.push(r)}}
 }
 if(R.length&&globalThis.Highlight&&CSS.highlights)CSS.highlights.set('bu-cad-busca',new Highlight(...R));
 out.textContent=q.length>1?(L.achados.length?L.achados.length+' ach.':'Nada'):'';L.$('[data-cad=prox]').hidden=L.achados.length<2;
 if(ir){L.ix=-1;if(L.achados.length)proximo()}
}
function proximo(){const L=live;if(!L.achados.length)return;L.achados[L.ix]?.classList.remove('bu-cad-acha');L.ix=(L.ix+1)%L.achados.length;const x=L.achados[L.ix];x.classList.add('bu-cad-acha');soltar();rolar(x,-40)}

/* ---------- comandos ---------- */
function barra(v){live.$('[data-cad-barra]').hidden=!v;live.$('[data-cad=barra]').setAttribute('aria-expanded',!!v);live.$('[data-cad=barra]').setAttribute('aria-pressed',!!v);if(!v&&live.ferr)ferramenta(live.ferr)}
function clique(e){
 const L=live,b=e.target.closest('button');if(!L||!b)return;const d=b.dataset;
 if(d.cadModo)return modo(d.cadModo);
 if(d.cadIr)return irPara(Number(d.cadIr));
 if(d.ferr)return ferramenta(d.ferr);
 if(d.cadCor){L.cor=d.cadCor;setPref({cor:L.cor});return corUI()}
 switch(d.cad){
  case 'inverter':pct(100-pref().pct,true);break;
  case 'empilhar':{const emp=!pref().empilhado;setPref({empilhado:emp});L.workspace.dataset.cadLayout=emp?'empilhado':'lado';b.setAttribute('aria-pressed',emp);b.textContent=emp?'◧ Lado a lado':'⇅ Empilhar';restaurar();break}
  case 'tela':L.workspace.querySelector('.bu-video-layout-toggle')?.click();break;
  case 'barra':{const v=L.$('[data-cad-barra]').hidden;barra(v);setPref({barra:v});break}
  case 'seguir':L.seguir=!L.seguir;L.solto=false;setPref({seguir:L.seguir});if(L.a.pilotoLousa&&L.seguir){const s=L.art.querySelector('[aria-current=time]');if(s&&L.corpo.clientHeight)focar(s)}seguirUI();break;
  case 'atual':{L.solto=false;if(L.vista!=='completo')vista('completo');const s=L.art.querySelector('[aria-current=time]');if(s)focar(s);seguirUI();break}
  case 'tocar':{
   if(!L.workspace.querySelector('.bu-video-player iframe')){L.play();b.textContent='⏯ Áudio';aviso('Iniciando o áudio da aula em segundo plano…',3000);break}
   const r=barraVideo()?.buAlternar?.();aviso(r?(r==='pausado'?'Áudio pausado.':'Áudio tocando.'):'O player ainda não está pronto.',2500);break;
  }
  case 'desfazer':trocar('undo','redo');break;
  case 'refazer-traco':trocar('redo','undo');break;
  case 'mais':case 'menos':{const f=lim(pref().fs+(d.cad==='mais'?1:-1),13,30),p=posicao();setPref({fs:f});L.cad.style.setProperty('--cad-fs',f+'px');const lbl=L.$('[data-cad-fs]');if(lbl)lbl.textContent=f+'px';if(p)irPos(p);checarReflowTinta();break}
  case 'marcador':{const p=posicao(),agora=Date.now();if(p&&LS.set(POS(L.id),{...L.ancora,marca:p,marcaAt:agora,updatedAt:agora})){L.ancora={...L.ancora,...p,marca:p,marcaAt:agora};aviso('Marcador salvo: '+esc(L.a.secoes.find(s=>s.id===p.s).t),3000)}break}
  case 'parei':{if(L.vista!=='completo')vista('completo');const o=LS.get(POS(L.id),{});soltar();if(!irPos(o.marca||(o.s?o:null)))aviso('Nada salvo ainda. Use 🔖 para marcar.',3000);else aviso(o.marca?'Marcador aberto.':'Última leitura aberta.',2500);break}
  case 'prox':proximo();break;
  case 'nota':{const t=b.nextElementSibling;t.hidden=!t.hidden;b.setAttribute('aria-expanded',!t.hidden);if(!t.hidden)t.focus({preventScroll:true});break}
  case 'refazer':H.go('teoria-erros-'+L.a.assunto);break;
 }
}
return {montar,desmontar,tempo,pronto,tem:id=>!!aula(id),_secaoEm:secaoEm};
};


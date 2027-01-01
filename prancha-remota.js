(()=>{'use strict';
const phone=document.body.hasAttribute('data-prancha-phone'),$=id=>document.getElementById(id);
let pc=null,ch=null,connected=false,step='',epoch=0,remote=null,shape='',cursor=null,xy=null,timer=0,active=null,hold=0,scrollId=null,mode='pen',color='#202124',smooth=2,lastPointer=null;
const current=()=>{try{return typeof leiAnot!=='undefined'?leiAnot?.remote:null}catch{return null}};
const css=document.createElement('style');css.textContent=`
#bu-prancha-panel{position:fixed;inset:0;z-index:2147483000;background:#f6efe4;color:#35271f;overflow:auto;padding:12px;font:16px system-ui,sans-serif}
#bu-prancha-panel *{box-sizing:border-box}#bu-prancha-panel[hidden],#bu-prancha-panel [hidden]{display:none!important}
#bu-prancha-panel button,#bu-prancha-panel select{font:inherit;color:#35271f;background:#fff9ee;border:1px solid #bd8b68;border-radius:8px;padding:9px;cursor:pointer;min-height:40px}#bu-prancha-panel button.on{background:#e8935c;font-weight:700}#bu-prancha-panel button:disabled{opacity:.55}
#bu-prancha-panel textarea{width:100%;font:14px monospace;min-height:90px;padding:8px;border:1px solid #bd8b68;background:#fff; color:#333}
#bu-prancha-panel h2{font:700 20px system-ui;margin:0}#bu-prancha-panel p{margin:8px 0}
.prancha-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:6px 0}
#prancha-pad{background:#fffdf6;border:1px solid #b49375;border-radius:8px;touch-action:none;position:relative;flex:none;overflow:hidden;user-select:none}
#prancha-scroll{border:1px solid #b49375;background:#e6d7c7;border-radius:8px;touch-action:none;display:flex;align-items:center;justify-content:center;width:42px;font-weight:bold;user-select:none}
#prancha-pip{position:absolute;width:12px;height:12px;background:#c62828;border:2px solid white;border-radius:50%;pointer-events:none;transform:translate(-50%,-50%);}
#prancha-cursor{position:fixed;width:12px;height:12px;background:#df4e2e;border:2px solid white;box-shadow:0 0 0 1px #522;border-radius:50%;z-index:2147482000;pointer-events:none;transform:translate(-50%,-50%);}
#prancha-reopen{position:fixed;right:8px;top:80px;z-index:2147481000;background:#e8935c;color:#35271f;border:1px solid #a85c32;border-radius:20px;padding:6px 11px;font:700 12px system-ui}
`;document.head.append(css);
const p=document.createElement('section');p.id='bu-prancha-panel';p.hidden=!phone;p.innerHTML=`
<div class="prancha-row"><h2 style="flex:1">Mesa digitalizadora</h2><button id="prancha-close">Fechar</button></div>
<p id="prancha-status" role="status">Abra os dois aparelhos no mesmo Wi-Fi.</p>
<div id="prancha-setup"><p id="prancha-help"></p><textarea id="prancha-code" aria-label="Código de conexão" placeholder="Cole o código recebido aqui"></textarea>
<div class="prancha-row"><button id="prancha-copy" hidden>Copiar código</button><button id="prancha-paste">Colar código</button><button id="prancha-go">Continuar</button></div>
<small>Envie o código para você mesmo pelo WhatsApp. A conexão é direta, sem servidor externo. Não compartilhe o código com outras pessoas.</small></div>
<div id="prancha-controls" hidden><div class="prancha-row" id="prancha-modes">
<button data-mode="mouse">Mouse</button><button data-mode="pen" class="on">Caneta</button><button data-mode="high">Marca-texto</button><button data-mode="erase">Borracha</button><button data-mode="line">Linha</button><button data-mode="circle">Círculo</button></div>
<div class="prancha-row"><button data-color="#202124" style="border-bottom:5px solid #202124" class="on">Preto</button><button data-color="#c62828" style="border-bottom:5px solid #c62828">Vermelho</button><button data-color="#315acb" style="border-bottom:5px solid #315acb">Azul</button><button data-color="#e5a221" style="border-bottom:5px solid #e5a221">Amarelo</button><label>Suavização <select id="prancha-smooth"><option value="0">Desligada</option><option value="1">Leve</option><option selected value="2">Média</option><option value="3">Forte</option></select></label></div>
<div class="prancha-row"><button data-command="undo">↶ Desfazer</button><button data-command="redo">↷ Refazer</button><button data-command="prev">‹ Anterior</button><button data-command="next">Próxima ›</button><button id="prancha-click" hidden>Clicar</button></div>
<div style="display:flex;gap:6px;justify-content:center;align-items:stretch"><div id="prancha-pad"><div id="prancha-pip" hidden></div></div><div id="prancha-scroll" aria-label="Rolagem vertical">↕</div></div>
<small id="prancha-hint">Desenhe na área clara. Segure a caneta parada para ativar a borracha. Use a faixa lateral para rolar.</small></div>
<div class="prancha-row"><button id="prancha-restart">Reiniciar conexão</button><button id="prancha-return" hidden>Voltar à questão</button></div>`;document.body.append(p);
const code=$('prancha-code'),help=$('prancha-help'),go=$('prancha-go'),pad=$('prancha-pad'),pip=$('prancha-pip'),status=$('prancha-status'),controls=$('prancha-controls');
const say=t=>status.textContent=t;
function send(d){if(ch?.readyState==='open'&&ch.bufferedAmount<262144){try{ch.send(JSON.stringify(d));return true}catch{}}return false}
function resetGesture(){clearTimeout(hold);hold=0;active=null;pip.hidden=true}
function disconnect(){connected=false;current()?.cancel();resetGesture();cursor?.remove();cursor=null;$('prancha-reopen')?.remove();clearInterval(timer);timer=0;try{if(ch){ch.onclose=ch.onopen=ch.onmessage=null;ch.close()}if(pc){pc.onconnectionstatechange=pc.ondatachannel=null;pc.close()}}catch{}ch=pc=null}
function close(){if(phone){disconnect();location.href='index.html';}else p.hidden=true}
$('prancha-close').onclick=close;$('prancha-return').onclick=()=>{p.hidden=true};
function showSetup(){p.hidden=false;$('prancha-setup').hidden=false;controls.hidden=true;$('prancha-return').hidden=true;code.value='';code.readOnly=false;$('prancha-copy').hidden=true;$('prancha-paste').hidden=false;go.hidden=false;go.disabled=false}
function onConnected(){connected=true;$('prancha-setup').hidden=true;say('Conectado.');if(phone){controls.hidden=false;sizePad(innerWidth,innerHeight)}else{p.hidden=true;$('prancha-return').hidden=false;const b=document.createElement('button');b.id='prancha-reopen';b.textContent='Prancha conectada';b.onclick=()=>{p.hidden=false};document.body.append(b);sync(true);timer=setInterval(()=>sync(false),250)}}
function onClosed(){connected=false;current()?.cancel();resetGesture();cursor?.remove();cursor=null;$('prancha-reopen')?.remove();clearInterval(timer);controls.hidden=true;say('Conexão encerrada. Toque em Reiniciar conexão.');p.hidden=false}
function channel(c){ch=c;c.onopen=onConnected;c.onclose=onClosed;c.onerror=()=>say('Falha na conexão. Reinicie e tente novamente.');c.onmessage=e=>{try{const d=JSON.parse(e.data);phone?fromTablet(d):fromPhone(d)}catch{}}}
function init(){disconnect();showSetup();pc=new RTCPeerConnection({iceServers:[]});pc.onconnectionstatechange=()=>{if(pc?.connectionState==='failed')onClosed()};if(phone)pc.ondatachannel=e=>{if(!ch)channel(e.channel)};else channel(pc.createDataChannel('prancha'))}
async function waitIce(){if(pc.iceGatheringState==='complete')return;await new Promise(resolve=>{const peer=pc;const done=()=>{if(peer.iceGatheringState==='complete'){clearTimeout(t);peer.removeEventListener('icegatheringstatechange',done);resolve()}};const t=setTimeout(()=>{peer.removeEventListener('icegatheringstatechange',done);resolve()},6500);peer.addEventListener('icegatheringstatechange',done);done()})}
function local(next,msg){code.value=JSON.stringify(pc.localDescription.toJSON());code.readOnly=true;step=next;help.textContent=msg;$('prancha-copy').hidden=false;$('prancha-paste').hidden=true;go.hidden=next==='wait';go.textContent='Já copiei';say('Aguardando o outro aparelho.')}
function read(expected){if(!code.value.trim())throw Error('Cole primeiro o código recebido.');let d;try{d=JSON.parse(code.value)}catch{throw Error('Código incompleto. Copie todo o código do outro aparelho.')}if(d.type!==expected||typeof d.sdp!=='string')throw Error('Código errado para esta etapa.');return d}
async function start(){init();if(phone){step='offer';help.textContent='Cole o código gerado no tablet.';go.textContent='Gerar resposta';say('Aguardando código do tablet.')}else{await pc.setLocalDescription(await pc.createOffer());await waitIce();local('copied','Copie o código e envie ao celular. Abra o link da prancha no celular.');}}
async function proceed(){if(step==='copied'){code.value='';code.readOnly=false;step='answer';help.textContent='Cole a resposta que veio do celular.';$('prancha-copy').hidden=true;$('prancha-paste').hidden=false;go.textContent='Conectar';return}if(step==='offer'){await pc.setRemoteDescription(read('offer'));await pc.setLocalDescription(await pc.createAnswer());await waitIce();local('wait','Copie esta resposta e envie ao tablet.');return}if(step==='answer'){await pc.setRemoteDescription(read('answer'));go.hidden=true;say('Conectando...')}}
async function run(fn){go.disabled=true;try{await fn()}catch(e){say(e.message||'Não foi possível conectar.');}finally{go.disabled=false}}
go.onclick=()=>run(proceed);$('prancha-restart').onclick=()=>run(start);$('prancha-copy').onclick=async()=>{try{await navigator.clipboard.writeText(code.value);say('Código copiado.')}catch{code.focus();code.select();say('Selecione e copie o código manualmente.')}};$('prancha-paste').onclick=async()=>{if(code.readOnly)return;try{code.value=await navigator.clipboard.readText()}catch{code.focus();say('Toque e segure no campo para colar.')}};
function sync(force){const r=current(),s=innerWidth+'x'+innerHeight;if(force||r!==remote||s!==shape){if(r&&r===remote)r.cancel();remote=r;shape=s;epoch++;xy=null;cursor?.remove();cursor=null;send({type:'state',epoch,w:innerWidth,h:innerHeight,ready:!!r})}}
function sizePad(w,h){const availableW=Math.max(110,innerWidth-76),availableH=Math.max(130,innerHeight-pad.getBoundingClientRect().top-70),ratio=w/h;const width=Math.floor(Math.min(availableW,availableH*ratio));pad.style.width=width+'px';pad.style.height=Math.floor(width/ratio)+'px'}
let tabletSize=[1,1],ready=false;
function fromTablet(d){if(d.type!=='state'||!Number.isFinite(d.w)||!Number.isFinite(d.h)||d.w<=0||d.h<=0)return;resetGesture();epoch=d.epoch;tabletSize=[d.w,d.h];ready=d.ready;say(ready?'Conectado · questão pronta':'Conectado · abra uma questão no tablet');sizePad(...tabletSize)}
function pos(d){if(!Number.isFinite(d.x)||!Number.isFinite(d.y)||d.x<0||d.x>1||d.y<0||d.y>1)return null;return [Math.min(innerWidth-1,d.x*innerWidth),Math.min(innerHeight-1,d.y*innerHeight)]}
function showCursor(a){if(!cursor){cursor=document.createElement('div');cursor.id='prancha-cursor';document.body.append(cursor)}cursor.style.left=a[0]+'px';cursor.style.top=a[1]+'px';xy=a}
function scroll(delta){if(!Number.isFinite(delta))return;current()?.cancel();let el=xy?document.elementFromPoint(...xy):document.querySelector('.qcard');while(el&&el!==document.body){if(/auto|scroll/.test(getComputedStyle(el).overflowY)&&el.scrollHeight>el.clientHeight+2){el.scrollTop+=delta;return}el=el.parentElement}window.scrollBy(0,delta)}
function clickAt(){if(!xy||p.hidden===false)return;current()?.read();const e=document.elementFromPoint(...xy);if(!e||!e.closest('#app')||e.closest('#prancha-reopen'))return;const b=e.closest('button,a,[data-act],summary,.alt');if(!b||b.disabled||b.matches('a[href]')||b.closest('[data-act="send"],[data-act="fin"],[data-act="trilha-finalizar-bloco"],[data-act="trilha-fim-proximo"]'))return;b.click()}
function fromPhone(d){if(!connected||!p.hidden)return;sync(false);if(d.epoch!==epoch||!remote)return;
 if(d.type==='command'){if(['undo','redo'].includes(d.action))remote.command(d.action);else if(d.action==='click')clickAt();else if(['prev','next'].includes(d.action)){remote.cancel();const b=[...document.querySelectorAll('#app [data-act="'+d.action+'"]')].find(x=>!x.disabled&&(x.getClientRects().length>0));b?.click();sync(false)}return}
 if(d.type==='scroll'){scroll(Math.max(-160,Math.min(160,d.delta)));return}
 if(d.type==='cancel'){remote.cancel();return}
 if(d.type==='hover'){const a=pos(d);if(a)showCursor(a);return}
 if(d.type==='moveCursor'){const a=pos(d);if(a){remote.read();showCursor(a)}return}
 if(!['start','move','end'].includes(d.type))return;
 const list=d.type==='move'&&Array.isArray(d.points)?d.points.slice(0,64):[d];for(const pt of list){const a=pos(pt);if(a){showCursor(a);remote.step(d.type,...a,d.settings)}}
}
function pt(e){const b=pad.getBoundingClientRect();return{x:Math.max(0,Math.min(1,(e.clientX-b.left)/b.width)),y:Math.max(0,Math.min(1,(e.clientY-b.top)/b.height))}}
function cursorAt(a){pip.hidden=false;pip.style.left=a.x*100+'%';pip.style.top=a.y*100+'%'}
function packet(type,a,extra={}){send({type,epoch,...a,...extra})}
function settings(){return{tool:mode,color:mode==='high'&&color==='#202124'?'#e5a221':color,smooth}}
function selectMode(m){mode=m;p.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('on',b.dataset.mode===m));$('prancha-click').hidden=m!=='mouse';$('prancha-hint').textContent=m==='mouse'?'Mova o ponteiro e toque em Clicar para selecionar. Use a faixa lateral para rolar.':'Desenhe na área clara. Segure a caneta parada para ativar a borracha. Use a faixa lateral para rolar.'}
function beginInk(g){if(g.started||g.mode==='mouse')return;g.started=true;packet('start',g.first,{settings:settings()})}
pad.onpointerdown=e=>{if(!connected||!ready||active)return;e.preventDefault();pad.setPointerCapture(e.pointerId);const a=pt(e);active={id:e.pointerId,first:a,last:a,mode,started:false,x:e.clientX,y:e.clientY};cursorAt(a);if(mode==='mouse'){packet('moveCursor',a);return}const g=active;if(mode==='pen'||mode==='high'){hold=setTimeout(()=>{if(active===g&&!g.started){selectMode('erase');g.mode='erase';g.held=true;try{navigator.vibrate?.(35)}catch{}say('Borracha ativada. Arraste para apagar.');}},500)}else beginInk(g)};
pad.onpointermove=e=>{const a=pt(e);if(!active){if(connected&&ready&&e.pointerType==='pen'&&e.buttons===0){cursorAt(a);packet('hover',a)}return}const g=active;if(g.id!==e.pointerId)return;e.preventDefault();g.last=a;cursorAt(a);if(g.mode==='mouse'){packet('moveCursor',a);return}if(!g.started&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<3)return;clearTimeout(hold);beginInk(g);const samples=e.getCoalescedEvents?.()||[];const points=[...samples.map(pt),a].slice(-64);packet('move',a,{points})};
function end(e,cancel=false){const g=active;if(!g||g.id!==e.pointerId)return;clearTimeout(hold);if(!cancel){g.last=pt(e);if(g.mode!=='mouse'&&!g.held)beginInk(g)}if(g.started)packet(cancel?'cancel':'end',g.last);resetGesture()}
pad.onpointerup=e=>end(e);pad.onpointercancel=pad.onlostpointercapture=e=>end(e,true);
const strip=$('prancha-scroll');strip.onpointerdown=e=>{if(!connected||!ready)return;strip.setPointerCapture(e.pointerId);scrollId={id:e.pointerId,y:e.clientY};};strip.onpointermove=e=>{if(scrollId?.id!==e.pointerId)return;const dy=scrollId.y-e.clientY;scrollId.y=e.clientY;packet('scroll',{}, {delta:dy*2})};strip.onpointerup=strip.onpointercancel=strip.onlostpointercapture=()=>scrollId=null;
p.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.mode){selectMode(b.dataset.mode);return}if(b.dataset.color){color=b.dataset.color;p.querySelectorAll('[data-color]').forEach(x=>x.classList.toggle('on',x===b));return}if(b.dataset.command){packet('command',{}, {action:b.dataset.command});return}if(b.id==='prancha-click')packet('command',{}, {action:'click'})};
$('prancha-smooth').onchange=e=>smooth=+e.target.value;
window.addEventListener('resize',()=>{if(phone&&connected)sizePad(...tabletSize);else if(connected)sync(false)});
window.addEventListener('pagehide',disconnect);
if(phone)run(start);else document.addEventListener('click',e=>{if(!e.target.closest('[data-bu-prancha]'))return;e.stopPropagation();p.hidden=false;if(!pc)run(start)},true);
})();
(()=>{'use strict';
const phone=document.body.hasAttribute('data-prancha-phone'),$=id=>document.getElementById(id);
const scriptURL=document.currentScript?.src||location.href;
const qrModule=()=>import(new URL('prancha-qr.js?v=1',scriptURL).href);
const initialHash=phone?location.hash:'';
const mesaURL=new URL('mesa/',scriptURL);
const pairKey='bu-mesa-pareamento-v1-'+(phone?'phone':'tablet');
const PIN_CODE='1234567',PIN_RENDEZVOUS='b5b32a6a353c6d0f919dc55ad57a7f11';
let pinSession=false,pinHandshake=null,pinTimer=0,pinNewSecret='',pinFast=null;
const validSecret=s=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s)&&s!==PIN_RENDEZVOUS;
const savedPair=()=>{try{const s=localStorage.getItem(pairKey);return validSecret(s)?s:''}catch{return ''}};
const savePair=s=>{try{s?localStorage.setItem(pairKey,s):localStorage.removeItem(pairKey)}catch{}};
const quickSecret=value=>{try{const u=new URL(value,scriptURL);if(u.origin!==mesaURL.origin||![mesaURL.pathname,mesaURL.pathname+'index.html',new URL('prancha.html',scriptURL).pathname].includes(u.pathname))return '';const secret=new URLSearchParams(u.hash.slice(1)).get('p');return validSecret(secret)?secret:''}catch{return ''}};
let auto=null,autoSequence=0,autoSecret='',automatic=false,autoStarting=false,singleWindow=null;
const autoModule=()=>import(new URL('prancha-sinal.js?v=4',scriptURL).href);
if(phone&&initialHash)history.replaceState(null,'',location.pathname+location.search);
const relayName='bu-prancha-pareamento-v2';
// When the tablet scans the answer with its normal camera, Android can open a
// new browser tab. Pass that answer back to the waiting tab on the same origin.
if(phone&&initialHash.startsWith('#a=')){
 (async()=>{
  document.body.style.cssText='margin:0;padding:24px;background:#f6efe4;color:#35271f;font:16px system-ui,sans-serif';
  const title=document.createElement('h2');title.textContent='Conectando à mesa digitalizadora…';document.body.append(title);
  const info=document.createElement('p');info.textContent='Volte à aba do Banco Unificado no tablet.';document.body.append(info);
  let bridge,interval;
  try{
   const qr=await qrModule(),pair=qr.parsePair(location.href+initialHash,scriptURL);
   if(!pair||pair.kind!=='a'||typeof BroadcastChannel!=='function')throw Error('Não foi possível transferir a resposta.');
   bridge=new BroadcastChannel(relayName);
   const deliver=()=>bridge.postMessage({type:'answer',pair});
   bridge.onmessage=e=>{if(e.data?.type==='ack'&&e.data.sid===pair.sid){clearInterval(interval);bridge.close();title.textContent='Resposta recebida!';info.textContent='Volte ao Banco Unificado na aba original. Pode fechar esta aba.'}};
   interval=setInterval(deliver,700);deliver();
   setTimeout(()=>{if(title.textContent==='Resposta recebida!')return;clearInterval(interval);bridge.close();title.textContent='A conexão ainda não foi confirmada';info.textContent='Abra a aba original do Banco no mesmo navegador e toque em Ler QR de resposta ou use o código manual.'},15000);
  }catch(e){title.textContent='Volte ao Banco Unificado';info.textContent=e.message+' Use a câmera dentro da mesa digitalizadora ou o código manual.'}
 })();return;
}
let pc=null,ch=null,connected=false,step='',epoch=0,remote=null,shape='',cursor=null,xy=null,timer=0,active=null,hold=0,scrollId=null,mode='pen',color='#202124',smooth=0,lastPointer=null;
let sid='',generation=0,busy=false,bridge=null,scanStream=null,scanGeneration=0,qrLink='',accepting=false;
const current=()=>window.BUPranchaCurrent?.()||null;
const css=document.createElement('style');css.textContent=`
#bu-prancha-panel{position:fixed;inset:0;z-index:2147483000;background:#f6efe4;color:#35271f;overflow:auto;padding:12px;font:16px system-ui,sans-serif}
#bu-prancha-panel *{box-sizing:border-box}#bu-prancha-panel[hidden],#bu-prancha-panel [hidden]{display:none!important}
#bu-prancha-panel button,#bu-prancha-panel select{font:inherit;color:#35271f;background:#fff9ee;border:1px solid #bd8b68;border-radius:8px;padding:9px;cursor:pointer;min-height:40px}#bu-prancha-panel button.on{background:#e8935c;font-weight:700}#bu-prancha-panel button:disabled{opacity:.55}
#bu-prancha-panel textarea{width:100%;font:14px monospace;min-height:90px;padding:8px;border:1px solid #bd8b68;background:#fff; color:#333}
#prancha-quick{max-width:560px;margin:10px auto;text-align:center}
#prancha-qr{display:block;width:min(100%,400px);height:auto;margin:12px auto;background:#fff;image-rendering:pixelated;border-radius:4px}
#prancha-quick .prancha-row{justify-content:center}
#prancha-pin{max-width:420px;margin:14px auto;text-align:center;padding:18px 14px;border:1px solid #bd8b68;border-radius:14px;background:#fff9ee}
#prancha-pin-code{display:block;font-size:36px;letter-spacing:.14em;font-weight:800;margin:12px auto;color:#35271f;font-variant-numeric:tabular-nums}
#prancha-pin-input{display:block;width:100%;max-width:280px;margin:12px auto;padding:13px 6px;border:1px solid #bd8b68;border-radius:10px;background:white;color:#35271f;text-align:center;font:700 28px system-ui;letter-spacing:.12em;font-variant-numeric:tabular-nums}
#prancha-pin button{width:100%;max-width:280px;min-height:48px;margin:5px auto;font-weight:700}
#prancha-pin-symbols{font-size:32px;line-height:1.5;letter-spacing:.1em;margin:8px 0}
#prancha-pin-verify{margin-top:16px;border-top:1px solid #e1c4ac;padding-top:10px}
#prancha-pin p{line-height:1.45}
#prancha-scan-box{max-width:480px;margin:10px auto}
#prancha-scan-video{display:block;width:100%;max-height:48vh;background:#222;border-radius:8px;object-fit:contain}
#prancha-manual{max-width:560px;margin:16px auto;border-top:1px solid #bd8b68;padding-top:8px;text-align:left}
#prancha-manual summary{padding:10px 0;cursor:pointer;font-weight:700}
#bu-prancha-panel button.primary{background:#e8935c;font-weight:700}
#bu-prancha-panel h2{font:700 20px system-ui;margin:0}#bu-prancha-panel p{margin:8px 0}
.prancha-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:6px 0}
#prancha-pad{background:#fffdf6;border:1px solid #b49375;border-radius:8px;touch-action:none;position:relative;flex:none;overflow:hidden;user-select:none}
#prancha-scroll{border:1px solid #b49375;background:#e6d7c7;border-radius:8px;touch-action:none;display:flex;align-items:center;justify-content:center;width:42px;font-weight:bold;user-select:none}
#prancha-pip{position:absolute;left:0;top:0;width:12px;height:12px;background:#c62828;border:2px solid white;border-radius:50%;pointer-events:none;transform:translate(-50%,-50%);}
#prancha-cursor{position:fixed;width:12px;height:12px;background:#df4e2e;border:2px solid white;box-shadow:0 0 0 1px #522;border-radius:50%;z-index:2147482000;pointer-events:none;transform:translate(-50%,-50%);}
#prancha-reopen{position:fixed;right:8px;top:80px;z-index:2147481000;background:#e8935c;color:#35271f;border:1px solid #a85c32;border-radius:20px;padding:6px 11px;font:700 12px system-ui}
body[data-prancha-phone]{margin:0;overscroll-behavior:none;background:#f6efe4}
body[data-prancha-phone] #bu-prancha-panel{padding:8px;padding-top:max(8px,env(safe-area-inset-top));padding-bottom:max(8px,env(safe-area-inset-bottom))}
body[data-prancha-phone] #prancha-close{display:none}
body[data-prancha-phone] #bu-prancha-panel.is-connected{display:flex;flex-direction:column;overflow:hidden;padding:4px;padding-top:max(4px,env(safe-area-inset-top));padding-bottom:max(4px,env(safe-area-inset-bottom))}
body[data-prancha-phone] .is-connected #prancha-title,body[data-prancha-phone] .is-connected #prancha-footer{display:none}
body[data-prancha-phone] .is-connected #prancha-status{position:absolute;z-index:2;bottom:13px;left:50%;transform:translateX(-50%);pointer-events:none;white-space:nowrap;color:#765b48;background:#fffdf6dc;border-radius:12px;padding:3px 8px;margin:0;font-size:10px;max-width:85%;overflow:hidden;text-overflow:ellipsis}
#prancha-controls{min-height:0}
body[data-prancha-phone] .is-connected #prancha-controls{display:flex;flex-direction:column;flex:1;gap:4px;min-height:0}
#prancha-toolbar{display:flex;align-items:center;justify-content:space-between;gap:3px;flex:none;min-width:0}
#bu-prancha-panel #prancha-toolbar button{flex:1 1 0;min-width:0;min-height:36px;height:36px;padding:0;border-radius:7px;font-size:19px;line-height:1}
#prancha-work{display:flex;gap:4px;flex:1;min-height:0;align-items:stretch;justify-content:center}
#prancha-pad{flex:1;min-width:0;min-height:0;border-radius:5px}
#prancha-scroll{width:25px;flex:none;border-radius:5px;font-size:16px}
#prancha-options{position:absolute;top:48px;right:5px;z-index:4;width:min(305px,calc(100% - 10px));max-height:calc(100% - 55px);overflow:auto;padding:10px;background:#fff9ee;border:1px solid #bd8b68;border-radius:10px;box-shadow:0 8px 28px #35271f35}
#prancha-options label{display:block;margin:8px 0;font-size:13px}
#prancha-options button,#prancha-options select{min-height:35px;padding:5px 8px;font-size:13px}
#prancha-options [data-color]{width:38px;height:36px;padding:0;font-size:0}
#prancha-options [data-color].on{outline:2px solid #35271f;outline-offset:1px}
#prancha-options small{display:block;font-size:11px;line-height:1.4}
#prancha-options .prancha-row{gap:6px}
#prancha-modebar{display:flex;align-items:center;gap:6px;flex:none}
#prancha-modebar button{min-height:38px;padding:6px 10px}
#prancha-modebar #prancha-tab-control,#prancha-modebar #prancha-tab-draw{flex:1}
#bu-prancha-panel.control-mode.is-connected #prancha-status{position:static;transform:none;max-width:none;order:0;padding:4px;margin:0;text-align:center;white-space:normal;font-size:12px;background:transparent}
#prancha-controller{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:6px;display:flex;flex-direction:column;gap:12px;max-width:600px;width:100%;margin:0 auto}
#prancha-controller h3{margin:0;font:700 13px system-ui;color:#765b48}
#prancha-controller .control-summary{display:flex;align-items:center;justify-content:space-between;gap:6px}
#prancha-controller .control-summary strong{font-size:17px}
#prancha-controller .control-grid{display:grid;gap:6px;grid-template-columns:repeat(5,minmax(0,1fr))}
#prancha-controller .control-three{grid-template-columns:repeat(3,minmax(0,1fr))}
#prancha-controller .control-two{grid-template-columns:repeat(2,minmax(0,1fr))}
#bu-prancha-panel #prancha-controller button{min-height:54px;padding:6px 3px;font-size:15px;line-height:1.15;touch-action:manipulation}
#bu-prancha-panel #prancha-controller .control-letter{font-size:29px;font-weight:750;min-height:76px}
#bu-prancha-panel #prancha-controller .control-cut{font-size:20px;min-height:48px}
#prancha-controller .control-cut.on{text-decoration:line-through;color:#813d30;background:#f0cec7}
#prancha-controller .control-letter.is-cut{text-decoration:line-through;opacity:.46}
#prancha-controller .control-confirm{width:100%;min-height:66px!important;background:#c66f3b!important;color:white!important;font-size:19px!important;font-weight:800}
#prancha-controller .control-confirm:disabled{background:#bd8b68!important;color:white!important}
#prancha-controller #prancha-control-note{font-size:12px;text-align:center;margin:0;color:#765b48;min-height:16px}
#prancha-controller .control-row{display:flex;flex-direction:column;gap:5px}
#prancha-controller>.control-summary,#prancha-controller>.control-row,#prancha-controller>.control-confirm{flex-shrink:0}
#prancha-controller .control-tools{display:grid;gap:8px;grid-template-columns:repeat(2,minmax(0,1fr));align-items:stretch;flex:1 0 auto;min-height:0}
#prancha-controller .control-side{display:flex;flex-direction:column;gap:12px;min-width:0}
#prancha-controller .control-side .control-nav{grid-template-columns:1fr}
#prancha-controller #prancha-control-note:empty{display:none}
#prancha-controller .control-tools button{font-size:20px!important;min-height:38px}
#prancha-control-scroll{min-width:0;min-height:180px;align-self:stretch;border:1px solid #bd8b68;border-radius:10px;background:#ebdac7;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;touch-action:none;user-select:none;cursor:ns-resize;text-align:center;padding:8px;color:#563a29;font-size:12px}
#prancha-control-scroll strong{font-size:36px;line-height:1}#prancha-control-scroll .scroll-title{font-weight:700;font-size:15px}
#prancha-control-scroll.dragging{background:#e7bf9c}
#prancha-control-scroll[aria-disabled="true"]{opacity:.5;cursor:default}
#prancha-zoom-track{width:100%;min-width:0;min-height:30px;accent-color:#c66f3b;touch-action:pan-y;margin:0}
#prancha-zoom-value{text-align:center;font-size:12px;font-weight:700;font-variant-numeric:tabular-nums;color:#765b48}
#prancha-controller .control-zoom-buttons{display:grid;grid-template-columns:1fr 1fr;gap:5px}
#prancha-controller .control-nav button{min-height:64px!important;font-size:18px!important;font-weight:700}
@media(max-height:650px){#prancha-controller{gap:8px}#bu-prancha-panel #prancha-controller .control-letter{min-height:58px}#bu-prancha-panel #prancha-controller button{min-height:44px}#prancha-controller .control-nav button{min-height:50px!important}#prancha-controller .control-confirm{min-height:52px!important}}
`;document.head.append(css);
const p=document.createElement('section');p.id='bu-prancha-panel';p.hidden=!phone;p.innerHTML=`
<div id="prancha-title" class="prancha-row"><h2 style="flex:1">Mesa digitalizadora</h2><button id="prancha-close">Fechar</button></div>
<p id="prancha-status" role="status">Abra os dois aparelhos no mesmo Wi-Fi.</p>
<div id="prancha-setup">
<div id="prancha-quick"><p id="prancha-quick-help"></p>
<div id="prancha-pin" hidden>
 <div id="prancha-pin-tablet" hidden><p>Código de conexão</p><strong id="prancha-pin-code">1234567</strong><button id="prancha-pin-start" class="primary" hidden>Ativar código 1234567</button></div>
 <form id="prancha-pin-form" hidden><label for="prancha-pin-input">Código de conexão</label><input id="prancha-pin-input" type="text" inputmode="numeric" pattern="[0-9]{7}" maxlength="7" placeholder="1234567" autocomplete="off" aria-label="Código de conexão com 7 números" required><button class="primary" id="prancha-pin-submit" type="submit">Conectar</button></form>
 <div id="prancha-pin-verify" hidden><p id="prancha-pin-check"></p><div id="prancha-pin-symbols" aria-live="polite"></div><button id="prancha-pin-approve" class="primary" hidden>Autorizar celular</button></div>
 <button id="prancha-pin-cancel" hidden>Cancelar pareamento</button>
</div><canvas id="prancha-qr" role="img" aria-label="QR Code de conexão" hidden></canvas>
<div class="prancha-row"><button id="prancha-scan" class="primary" hidden>Ler QR</button><button id="prancha-share" hidden>Compartilhar link</button></div>
<div id="prancha-scan-box" hidden><video id="prancha-scan-video" autoplay playsinline muted></video><button id="prancha-scan-cancel">Fechar câmera</button></div>
<small id="prancha-privacy">O desenho continua entre os aparelhos, pelo Wi-Fi. Não envie o QR a outras pessoas.</small><div class="prancha-row"><button id="prancha-legacy">Conectar por 2 QRs (sem internet)</button><button id="prancha-forget" hidden>Esquecer aparelho</button><button id="prancha-install-setup" hidden>Instalar aplicativo</button></div></div>
<details id="prancha-manual"><summary>Conectar por código (alternativa)</summary><p id="prancha-help"></p><textarea id="prancha-code" aria-label="Código de conexão" placeholder="Cole o código recebido aqui"></textarea>
<div class="prancha-row"><button id="prancha-copy" hidden>Copiar código</button><button id="prancha-paste">Colar código</button><button id="prancha-go">Continuar</button></div>
<small>Se não conseguir ler o QR, envie o código para você mesmo pelo WhatsApp. Não compartilhe com outras pessoas.</small></details></div>
<div id="prancha-controls" hidden>
<div id="prancha-modebar"><button id="prancha-tab-control" class="on" aria-pressed="true">Questões</button><button id="prancha-tab-draw" aria-pressed="false">Caneta</button><button id="prancha-options-toggle" title="Configurações" aria-label="Configurações" aria-expanded="false">⚙</button></div>
<div id="prancha-controller" hidden>
 <div class="control-summary"><strong id="prancha-question-number">Abra uma questão no tablet</strong><span id="prancha-answer-status"></span></div>
 <div class="control-row"><h3>Marcar resposta</h3><div class="control-grid" aria-label="Alternativas">${['A','B','C','D','E'].map((l,k)=>`<button class="control-letter" data-ctrl="select" data-value="${k}" aria-label="Marcar alternativa ${l}" aria-pressed="false">${l}</button>`).join('')}</div></div>
 <div class="control-row"><h3>Eliminar / restaurar alternativa</h3><div class="control-grid" aria-label="Eliminar alternativas">${['A','B','C','D','E'].map((l,k)=>`<button class="control-cut" data-ctrl="cut" data-value="${k}" aria-label="Eliminar alternativa ${l}" aria-pressed="false">× ${l}</button>`).join('')}</div></div>
 <div class="control-row"><h3>Nível de confiança</h3><div class="control-grid control-three"><button data-ctrl="confidence" data-value="certeza" aria-pressed="false">Certeza</button><button data-ctrl="confidence" data-value="duvida" aria-pressed="false">Dúvida</button><button data-ctrl="confidence" data-value="chute" aria-pressed="false">Chute</button></div></div>
 <button data-ctrl="confirm" class="control-confirm">Confirmar resposta</button>
 <div class="control-tools">
  <div class="control-side">
   <div class="control-row"><h3>Zoom do texto</h3><button type="button" data-ctrl="distance-toggle" aria-pressed="false">Modo Distância</button><div class="control-zoom-buttons"><button data-ctrl="zoom-out" aria-label="Diminuir texto">A−</button><button data-ctrl="zoom-in" aria-label="Aumentar texto">A+</button></div><input id="prancha-zoom-track" type="range" min="14" max="24" step="1" value="17" aria-label="Tamanho do texto no tablet" disabled><output id="prancha-zoom-value" for="prancha-zoom-track">100%</output></div>
   <div class="control-grid control-nav"><button data-ctrl="prev">‹ Anterior</button><button data-ctrl="next">Próxima ›</button></div>
   <p id="prancha-control-note" role="status"></p>
  </div>
  <div id="prancha-control-scroll" role="region" aria-label="Deslize o dedo para cima ou para baixo para rolar a questão" aria-disabled="true"><strong aria-hidden="true">↕</strong><span class="scroll-title">Rolagem</span><span>Deslize o dedo</span></div>
 </div>
</div>
<div id="prancha-toolbar" role="toolbar" aria-label="Ferramentas da mesa">
<button data-mode="mouse" title="Mouse" aria-label="Mouse">↖</button><button data-mode="pen" class="on" title="Caneta" aria-label="Caneta">✎</button><button data-mode="high" title="Marca-texto" aria-label="Marca-texto">▰</button><button data-mode="erase" title="Borracha" aria-label="Borracha">⌫</button>
<button data-command="undo" title="Desfazer" aria-label="Desfazer">↶</button><button data-command="redo" title="Refazer" aria-label="Refazer">↷</button><button data-command="prev" title="Anterior" aria-label="Questão anterior">‹</button><button data-command="next" title="Próxima" aria-label="Próxima questão">›</button>
</div>
<div id="prancha-options" hidden>
<div class="prancha-row"><button data-mode="line">Linha</button><button data-mode="circle">Círculo</button><button data-mode="ellipse">Elipse</button><button id="prancha-click" hidden>Clicar</button></div>
<div class="prancha-row" aria-label="Cores"><button data-color="#202124" title="Preto" aria-label="Preto" style="background:#202124" class="on">Preto</button><button data-color="#c62828" title="Vermelho" aria-label="Vermelho" style="background:#c62828">Vermelho</button><button data-color="#315acb" title="Azul" aria-label="Azul" style="background:#315acb">Azul</button><button data-color="#e5a221" title="Amarelo" aria-label="Amarelo" style="background:#e5a221">Amarelo</button></div>
<label>Suavização <select id="prancha-smooth"><option selected value="0">Desligada</option><option value="1">Leve</option><option value="2">Média</option><option value="3">Forte</option></select></label>
<label><input type="checkbox" id="prancha-pressure"> Pressão para ativar caneta / marca-texto</label>
<label id="prancha-pressure-row" hidden>Pressão mínima <input id="prancha-threshold" type="range" min="0.15" max="0.9" step="0.05" value="0.55"></label>
<small>A pressão real depende do sensor do celular/caneta. Se o toque não informar pressão variável, use o modo normal.</small>
<label><input type="checkbox" id="prancha-proportional"> Manter proporção da tela do tablet</label>
<small>O indicador em ms mede a ida e volta da conexão, não o tempo de desenho.</small>
<small id="prancha-hint">Segure a caneta parada para ativar a borracha. Use a faixa lateral para rolar.</small>
<div class="prancha-row"><button id="prancha-install" hidden>Instalar aplicativo</button><button id="prancha-reconnect">Reconectar</button><button id="prancha-local-connected" hidden>Conexão local</button><button id="prancha-forget-connected" hidden>Esquecer aparelho</button></div>
</div>
<div id="prancha-work"><div id="prancha-pad"><div id="prancha-pip" hidden></div></div><div id="prancha-scroll" aria-label="Rolagem vertical">↕</div></div></div>
<div id="prancha-footer" class="prancha-row"><button id="prancha-restart">Reiniciar conexão</button><button id="prancha-return" hidden>Voltar à questão</button><button id="prancha-forget-tablet" hidden>Esquecer celular</button></div>`;document.body.append(p);
const code=$('prancha-code'),help=$('prancha-help'),go=$('prancha-go'),pad=$('prancha-pad'),pip=$('prancha-pip'),status=$('prancha-status'),controls=$('prancha-controls');
let fast=null,fastPeer=null,pingTimer=0,rtt=null,statusBase='',strokeCounter=0,hoverCounter=0;
// BEGIN CONTROLE REMOTO: mensagens pequenas e confiáveis, separadas dos traços.
let controlMode='control',controlState=null,controlPending=0,controlSeq=0,controlTimeout=0,controlSignature='';
let controlScrollGesture=null,controlScrollFrame=0,controlScrollDelta=0,controlScrollToken=null;
const controlScrollReady=()=>phone&&connected&&controlState&&!controlPending&&controlMode==='control';
const scrollSurface=$('prancha-control-scroll'),zoomTrack=$('prancha-zoom-track'),zoomValue=$('prancha-zoom-value');
function showZoom(v){zoomValue.textContent=(controlState?.distance?v:Math.round(v/17*100))+'%';zoomTrack.setAttribute('aria-valuetext',zoomValue.textContent)}
function clearControlScroll(){
 if(controlScrollFrame)cancelAnimationFrame(controlScrollFrame);
 controlScrollFrame=0;controlScrollDelta=0;controlScrollToken=null;controlScrollGesture=null;
 scrollSurface.classList.toggle('dragging',false);
}
function flushControlScroll(){
 controlScrollFrame=0;
 if(!controlScrollReady()||controlScrollToken!==controlState.token){clearControlScroll();return}
 if(!controlScrollDelta)return;
 const delta=Math.max(-240,Math.min(240,controlScrollDelta));
 if(send({type:'control-scroll',token:controlScrollToken,delta}))controlScrollDelta-=delta;
 else controlScrollDelta=0; // não acumular gestos atrasados se o canal estiver cheio
 if(controlScrollDelta&&controlScrollGesture)controlScrollFrame=requestAnimationFrame(flushControlScroll);
}
scrollSurface.onpointerdown=e=>{
 if(!controlScrollReady()||controlScrollGesture||e.button!==0)return;
 e.preventDefault();clearControlScroll();controlScrollToken=controlState.token;
 controlScrollGesture={id:e.pointerId,y:e.clientY};scrollSurface.setPointerCapture(e.pointerId);
 scrollSurface.classList.toggle('dragging',true);
};
scrollSurface.onpointermove=e=>{
 const g=controlScrollGesture;if(!g||g.id!==e.pointerId)return;e.preventDefault();
 controlScrollDelta=Math.max(-240,Math.min(240,controlScrollDelta+(g.y-e.clientY)*1.6));g.y=e.clientY;
 if(!controlScrollFrame)controlScrollFrame=requestAnimationFrame(flushControlScroll);
};
scrollSurface.onpointerup=e=>{
 if(controlScrollGesture?.id!==e.pointerId)return;
 if(controlScrollFrame)cancelAnimationFrame(controlScrollFrame);
 flushControlScroll();clearControlScroll();
};
scrollSurface.onpointercancel=scrollSurface.onlostpointercapture=e=>{if(controlScrollGesture?.id===e.pointerId)clearControlScroll()};
zoomTrack.oninput=()=>showZoom(Number(zoomTrack.value));
zoomTrack.onchange=()=>{if(controlScrollReady())requestControl(controlState?.distance?'distance-to':'zoom-to',Number(zoomTrack.value));else updateControl()};
try{if(localStorage.getItem('bu-mesa-modo-v1')==='draw')controlMode='draw'}catch{}
function updateControl(){
 if(!phone)return;
 const c=controlState,enabled=connected&&!!c&&!controlPending;
 scrollSurface.setAttribute('aria-disabled',String(!enabled));if(!enabled)clearControlScroll();
 const distance=!!c?.distance;
 zoomTrack.min=distance?'150':'14';zoomTrack.max=distance?'250':'24';zoomTrack.step=distance?'25':'1';
 zoomTrack.disabled=!enabled;zoomTrack.value=String(distance?c.distance:c?.font||17);showZoom(Number(zoomTrack.value));
 $('prancha-question-number').textContent=c?'Questão '+c.number+' de '+c.total:'Abra uma questão no tablet';
 $('prancha-answer-status').textContent=c?.confirmed?'Confirmada':c?.selected!=null?'Marcada: '+'ABCDE'[c.selected]:'';
 for(const b of p.querySelectorAll('[data-ctrl]')){
  const a=b.dataset.ctrl,k=Number(b.dataset.value),v=b.dataset.value;let active=false,allowed=enabled;
  if(a==='select'){active=c?.selected===k;allowed&&=c.canSelect&&!c.cuts[k];b.classList.toggle('is-cut',!!c?.cuts[k])}
  else if(a==='cut'){active=!!c?.cuts[k];allowed&&=c.canCut&&(active||c.cuts.filter(x=>!x).length>1);b.setAttribute('aria-label',(active?'Restaurar':'Eliminar')+' alternativa '+'ABCDE'[k]);b.textContent=(active?'↶':'×')+' '+'ABCDE'[k]}
  else if(a==='confidence'){active=c?.confidence===v;allowed&&=c.canConfidence}
  else if(a==='confirm'){allowed&&=c.canConfirm;b.textContent=c?.confirmed?'Resposta confirmada':'Confirmar resposta'}
  else if(a==='prev'||a==='next')allowed&&=c[a];
  else if(a==='distance-toggle'){active=distance;allowed&&=Number.isInteger(c?.distance);b.textContent=distance?'Sair do modo distância':'Modo Distância';b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active))}
  else if(a==='zoom-in')allowed&&=distance?c.distance<250:c.font<24;
  else if(a==='zoom-out')allowed&&=distance?c.distance>150:c.font>14;
  b.disabled=!allowed;
  if(['select','cut','confidence'].includes(a)){b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active))}
 }
}
function chooseControlMode(m){
 if(!phone)return;clearControlScroll();controlMode=m;
 try{localStorage.setItem('bu-mesa-modo-v1',m)}catch{}
 resetGesture();const draw=m==='draw';p.classList.toggle('control-mode',!draw);
 $('prancha-controller').hidden=draw;$('prancha-toolbar').hidden=!draw;$('prancha-work').hidden=!draw;
 for(const [id,on] of [['prancha-tab-control',!draw],['prancha-tab-draw',draw]]){$(id).classList.toggle('on',on);$(id).setAttribute('aria-pressed',String(on))}
 $('prancha-options').hidden=true;$('prancha-options-toggle').setAttribute('aria-expanded','false');
 if(draw)sizePad(...tabletSize);else updateControl();
}
function clearControl(){
 clearTimeout(controlTimeout);controlTimeout=0;controlPending=0;controlState=null;controlSignature='';if(phone){$('prancha-control-note').textContent='';updateControl()}
}
function sendControlState(force=false,ack=0,ok=true){
 if(phone||!connected)return;
 const available=typeof window.BUQuestionRemote?.state==='function';
 const state=available&&p.hidden?window.BUQuestionRemote.state():null;
 const sig=JSON.stringify([available,state]);if(force||sig!==controlSignature){
  if(send({type:'control-state',available,state,ack,ok}))controlSignature=sig;
 }
}
function validControlState(c){return !!c&&Number.isSafeInteger(c.token)&&Number.isSafeInteger(c.number)&&Number.isSafeInteger(c.total)&&Array.isArray(c.cuts)&&c.cuts.length===5&&(c.selected===null||(Number.isInteger(c.selected)&&c.selected>=0&&c.selected<5))}
function takeControlState(d){
 const next=validControlState(d.state)?d.state:null;
 if(next?.token!==controlState?.token)clearControlScroll();controlState=next;
 if(d.ack&&d.ack===controlPending){clearTimeout(controlTimeout);controlTimeout=0;controlPending=0;$('prancha-control-note').textContent=d.ok?'':'Comando indisponível. Confira a questão no tablet.'}
 else if(!d.available){$('prancha-control-note').textContent='Atualize e reabra o Banco no tablet para usar os botões.'}
 else if(!controlState){$('prancha-control-note').textContent='Abra a tela de questões no tablet.'}
 else if(!controlPending){$('prancha-control-note').textContent=''}
 updateControl();
}
function requestControl(action,value){
 if(!phone||!connected||!controlState||controlPending)return;
 clearControlScroll();const id=++controlSeq;if(action==='confirm')value=controlState.selected;
 if(!send({type:'control',id,token:controlState.token,action,value})){$('prancha-control-note').textContent='Sem conexão. Aguarde a reconexão.';return}
 controlPending=id;updateControl();$('prancha-control-note').textContent='';
 controlTimeout=setTimeout(()=>{if(controlPending===id){controlPending=0;controlState=null;updateControl();$('prancha-control-note').textContent='Sem retorno do tablet. Atualizando…';send({type:'control-request'})}},1800);
}
function receiveControl(d){
 if(d.type==='control-request'){sendControlState(true);return}
 if(d.type==='control-scroll'){
  if(p.hidden&&Number.isSafeInteger(d.token)&&Number.isFinite(d.delta)&&Math.abs(d.delta)<=240&&d.delta!==0){
   try{window.BUQuestionRemote?.action(d.token,'scroll-by',d.delta)}catch{}
  }return;
 }
 if(!Number.isSafeInteger(d.id)||d.id<1||!Number.isSafeInteger(d.token)||typeof d.action!=='string')return;
 let ok=false;if(p.hidden&&window.BUQuestionRemote?.action){try{ok=window.BUQuestionRemote.action(d.token,d.action,d.value)===true}catch{}}
 sendControlState(true,d.id,ok);
 sync(false);
}
// END CONTROLE REMOTO

// BEGIN TELA ATIVA — só enquanto o controle estiver conectado e em primeiro plano.
let screenLock=null,screenPending=false,screenGeneration=0,screenRetry=0,screenLastAttempt=0,screenStatus='idle';
const screenWanted=()=>connected&&!document.hidden;
function screenSetStatus(value){
 if(screenStatus===value)return;screenStatus=value;refreshStatus();
}
function screenCancelRetry(){clearTimeout(screenRetry);screenRetry=0}
function screenReleaseLock(lock){
 if(!lock||lock.released)return;
 try{Promise.resolve(lock.release()).catch(()=>{})}catch{}
}
function screenStop(){
 screenGeneration++;screenCancelRetry();
 const lock=screenLock;screenLock=null;screenReleaseLock(lock);screenSetStatus('idle');
}
function screenSchedule(){
 if(!screenWanted()||screenRetry||!navigator.wakeLock?.request)return;
 screenRetry=setTimeout(()=>{screenRetry=0;screenKeep(true)},15000);
}
async function screenKeep(force=false){
 if(!screenWanted())return;
 if(screenLock&&!screenLock.released||screenPending)return;
 if(!navigator.wakeLock?.request){screenSetStatus('unsupported');return}
 if(!force&&Date.now()-screenLastAttempt<5000)return;
 screenCancelRetry();screenLastAttempt=Date.now();screenPending=true;const ticket=screenGeneration;
 try{
  const lock=await navigator.wakeLock.request('screen');
  if(ticket!==screenGeneration||!screenWanted()){screenReleaseLock(lock);return}
  if(lock.released){screenSetStatus('blocked');screenSchedule();return}
  screenLock=lock;screenSetStatus('active');
  lock.addEventListener('release',()=>{
   if(screenLock!==lock)return;
   screenLock=null;screenSetStatus(screenWanted()?'blocked':'idle');screenSchedule();
  },{once:true});
 }catch{
  if(ticket===screenGeneration&&screenWanted()){screenSetStatus('blocked');screenSchedule()}
 }finally{
  screenPending=false;
  if(ticket!==screenGeneration&&screenWanted())screenKeep(true);
 }
}
function screenVisibility(){if(document.hidden)screenStop();else screenKeep(true)}
// END TELA ATIVA

const fastReady=()=>!!pc&&fastPeer===pc&&fast?.readyState==='open';
function refreshStatus(){status.textContent=statusBase+(phone&&connected?' · '+(fastReady()?'rápido':'compatibilidade')+(rtt!==null?' · '+rtt+' ms':'')+(screenStatus==='active'?' · tela ativa':['blocked','unsupported'].includes(screenStatus)?' · tela pode apagar':''):'')}
const say=t=>{statusBase=t;refreshStatus()};
function clearLink(){screenStop();clearControl();clearInterval(pingTimer);pingTimer=0;rtt=null;fast=null;fastPeer=null;resetIncoming()}
function sendFast(d){
 if(pc?.connectionState==='disconnected'||!fastReady()||fast.bufferedAmount>2048)return false;
 try{fast.send(JSON.stringify(d));return true}catch{return false}
}
function ping(){if(!phone||!connected)return;if(!controlState&&!controlPending)send({type:'control-request'});const d={type:'ping',t:performance.now()};if(fastReady())sendFast(d);else send(d)}
function fastChannel(peer,c){
 fastPeer=peer;fast=c;
 c.onopen=()=>{refreshStatus();ping()};c.onclose=()=>{if(fast===c){fast=null;fastPeer=null;refreshStatus()}};
 c.onmessage=e=>{try{if(typeof e.data!=='string'||e.data.length>24000)return;const d=JSON.parse(e.data);
 if(d&&typeof d==='object'&&['move','hover','moveCursor','ping','pong'].includes(d.type)){if(phone)fromTablet(d);else fromPhone(d)}}catch{}};
 refreshStatus();if(c.readyState==='open')ping();
}
function send(d){if(pc?.connectionState!=='disconnected'&&ch?.readyState==='open'){
 // Eventos de início, término e comandos são confiáveis; não os descarte por congestionamento.
 if(['move','hover','moveCursor','scroll','control-scroll'].includes(d.type)&&ch.bufferedAmount>2048)return false;
 try{ch.send(JSON.stringify(d));return true}catch{}
 }return false}
function resetGesture(){clearMotion();clearTimeout(hold);hold=0;if(active?.held&&active.originalMode)selectMode(active.originalMode);active=null;pip.hidden=true}
function disconnect(){stopPin();clearLink();autoSequence++;autoStarting=false;auto?.stop();auto=null;automatic=false;autoSecret='';p.classList.remove('is-connected');generation++;accepting=false;stopScan();qrLink='';try{bridge?.close()}catch{}bridge=null;connected=false;ready=false;current()?.cancel();resetGesture();cursor?.remove();cursor=null;$('prancha-reopen')?.remove();clearInterval(timer);timer=0;try{if(ch){ch.onclose=ch.onopen=ch.onmessage=null;ch.close()}if(pc){pc.onconnectionstatechange=pc.ondatachannel=null;pc.close()}}catch{}ch=pc=null}
function close(){stopScan();if(phone){disconnect();openPair(false);}else{if(pinSession&&!pinNewSecret)disconnect();p.hidden=true}}
$('prancha-close').onclick=close;$('prancha-return').onclick=()=>{p.hidden=true};
function showSetup(show=true){p.hidden=!show;$('prancha-options').hidden=true;$('prancha-options-toggle').setAttribute('aria-expanded','false');$('prancha-forget-tablet').hidden=true;p.classList.remove('is-connected');$('prancha-forget').hidden=!savedPair();$('prancha-pin').hidden=true;$('prancha-legacy').hidden=true;qrLink='';$('prancha-qr').hidden=true;$('prancha-share').hidden=true;$('prancha-scan').hidden=true;$('prancha-manual').open=false;$('prancha-manual').hidden=true;$('prancha-quick-help').textContent='Preparando conexão…';$('prancha-setup').hidden=false;controls.hidden=true;$('prancha-return').hidden=true;code.value='';code.readOnly=false;$('prancha-copy').hidden=true;$('prancha-paste').hidden=false;go.hidden=false;go.disabled=false}
function onConnected(){if(connected)return;connected=true;screenKeep(true);strokeCounter=0;hoverCounter=0;resetIncoming();p.classList.add('is-connected');$('prancha-forget-connected').hidden=!savedPair();stopScan();qrLink='';$('prancha-setup').hidden=true;say('Conectado.');if(phone){controls.hidden=false;chooseControlMode(controlMode);sizePad(innerWidth,innerHeight);timer=setInterval(()=>send({type:'hello'}),1300);send({type:'hello'});send({type:'control-request'});ping();pingTimer=setInterval(ping,1800)}else{p.hidden=true;$('prancha-forget-tablet').hidden=!savedPair();$('prancha-return').hidden=false;const b=$('prancha-reopen')||document.createElement('button');b.id='prancha-reopen';b.textContent='Prancha conectada';b.onclick=reopenPanel;if(!b.isConnected)document.body.append(b);sync(true);timer=setInterval(()=>sync(false),250)}}
function onClosed(){if(automatic){autoLost();return}run(()=>openPair(true))}
function channel(c){ch=c;c.onopen=onConnected;c.onclose=automatic?null:onClosed;c.onerror=()=>say('Falha na conexão. Reinicie e tente novamente.');c.onmessage=e=>{try{if(typeof e.data!=='string'||e.data.length>24000)return;const d=JSON.parse(e.data);if(d&&typeof d==='object')phone?fromTablet(d):fromPhone(d)}catch{}}}
function init(){disconnect();showSetup();pc=new RTCPeerConnection({iceServers:[]});const peer=pc;pc.onconnectionstatechange=()=>{
 if(pc!==peer)return;
 if(peer.connectionState==='failed')onClosed();
 else if(peer.connectionState==='disconnected'){if(phone){ready=false;clearControl()}current()?.cancel();resetGesture();say('Wi-Fi interrompido. Tentando recuperar a conexão…');if(!phone&&$('prancha-reopen'))$('prancha-reopen').textContent='Prancha reconectando…'}
 else if(peer.connectionState==='connected'&&connected){say(phone?(ready?'Conectado · questão pronta':'Conectado · abra uma questão no tablet'):'Conectado.');if(phone){send({type:'hello'});send({type:'control-request'})}else{if($('prancha-reopen'))$('prancha-reopen').textContent='Prancha conectada';sync(true)}}
 };if(phone)pc.ondatachannel=e=>{if(e.channel.label==='prancha-fast')fastChannel(peer,e.channel);else if(!ch&&e.channel.label==='prancha')channel(e.channel)};else {channel(pc.createDataChannel('prancha'));try{fastChannel(peer,pc.createDataChannel('prancha-fast',{ordered:false,maxRetransmits:0}))}catch{}}}
async function waitIce(){if(pc.iceGatheringState==='complete')return;await new Promise(resolve=>{const peer=pc;const done=()=>{if(peer.iceGatheringState==='complete'){clearTimeout(t);peer.removeEventListener('icegatheringstatechange',done);resolve()}};const t=setTimeout(()=>{peer.removeEventListener('icegatheringstatechange',done);resolve()},6500);peer.addEventListener('icegatheringstatechange',done);done()})}
function stopScan(){
 scanGeneration++;const video=$('prancha-scan-video');if(scanStream)for(const t of scanStream.getTracks())t.stop();scanStream=null;
 if(video)video.srcObject=null;if($('prancha-scan-box'))$('prancha-scan-box').hidden=true;
}
function setScan(label){const b=$('prancha-scan');b.hidden=false;b.textContent=label}
function fallback(msg){$('prancha-manual').open=true;say(msg)}
function makeSid(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')}
async function showQR(kind){
 const g=generation,desc=pc.localDescription.toJSON();try{
  const qr=await qrModule(),packed=await qr.packDescription(desc);if(g!==generation||connected)return;
  const link=qr.pairLink(scriptURL,kind,sid,packed);
  qr.drawQR($('prancha-qr'),link);qrLink=link;$('prancha-qr').hidden=false;$('prancha-share').hidden=false;
 }catch{if(g!==generation)return;if(kind==='o')$('prancha-share').hidden=false;fallback('Não foi possível gerar o QR neste navegador. Use o código manual.')}
}
function local(next,msg){code.value=JSON.stringify({...pc.localDescription.toJSON(),sid});code.readOnly=true;step=next;help.textContent=msg;$('prancha-copy').hidden=false;$('prancha-paste').hidden=true;go.hidden=next==='wait';go.textContent='Já copiei';say('Aguardando o outro aparelho.')}
function read(expected){if(!code.value.trim())throw Error('Cole primeiro o código recebido.');let d;try{d=JSON.parse(code.value)}catch{throw Error('Código incompleto. Copie todo o código do outro aparelho.')}if(d.type!==expected||typeof d.sdp!=='string'||d.sdp.length>30000||!d.sdp.startsWith('v=0'))throw Error('Código errado para esta etapa.');return d}
async function phoneAnswer(d,session=''){
 sid=session||makeSid();const peer=pc,g=generation;
 await peer.setRemoteDescription(d);await peer.setLocalDescription(await peer.createAnswer());await waitIce();
 if(pc!==peer||generation!==g) return;
 local('wait','Copie esta resposta e envie ao tablet.');$('prancha-quick-help').textContent='2. No tablet, toque em Ler QR de resposta e aponte a câmera para este QR.';
 $('prancha-scan').hidden=true;await showQR('a');
}
async function tabletAnswer(d){
 if(accepting||connected||!pc||!['copied','answer'].includes(step))return false;
 accepting=true;const peer=pc,g=generation;
 try{await peer.setRemoteDescription(d);if(pc!==peer||g!==generation)return false;step='connecting';stopScan();go.hidden=true;$('prancha-scan').hidden=true;$('prancha-quick-help').textContent='Conectando os dois aparelhos…';say('Conectando…');
  setTimeout(()=>{if(g===generation&&!connected&&step==='connecting')say('Ainda conectando. Confira se os dois estão na mesma rede Wi-Fi. Se necessário, reinicie a conexão.')},12000);
  return true;
 }finally{if(g===generation)accepting=false}
}
async function receivePair(pair){
 if(!pair||connected||!pc)return false;const g=generation,kind=phone?'o':'a';
 if(pair.kind!==kind||(!phone&&pair.sid!==sid))throw Error('Este QR é de outra etapa ou conexão. Leia o QR atual.');
 if(phone&&step!=='offer')return false;
 const qr=await qrModule(),d=await qr.unpackDescription(pair.payload,phone?'offer':'answer');
 if(g!==generation||connected)return false;
 if(phone){if(accepting)return false;accepting=true;try{await phoneAnswer(d,pair.sid);return true}finally{if(g===generation)accepting=false}}
 return tabletAnswer(d);
}
function listenRelay(){
 if(typeof BroadcastChannel!=='function')return;try{
  bridge=new BroadcastChannel(relayName);const relay=bridge;
  relay.onmessage=async e=>{const {type,pair}=e.data||{};if(type!=='answer'||pair?.sid!==sid)return;
   try{if(step==='connecting'||connected||await receivePair(pair)){relay.postMessage({type:'ack',sid})}}catch(err){say(err.message)}
  }
 }catch{}
}
function autoLost(){
 if(!automatic)return;
 clearLink();
 connected=false;ready=false;current()?.cancel();resetGesture();cursor?.remove();cursor=null;
 clearInterval(timer);timer=0;pc=ch=null;
 if(phone){showSetup();showAutoPhone();say('Reconectando automaticamente…')}
 else{const b=$('prancha-reopen');if(b)b.textContent='Prancha reconectando…';if(!p.hidden){showSetup(true);showPinSetup()}say('Reconectando automaticamente…')}
}

function stopPin(){
 clearTimeout(pinTimer);pinTimer=0;pinHandshake?.stop();pinHandshake=null;pinSession=false;pinNewSecret='';pinFast=null;
}
function showPinSetup(){
 const box=$('prancha-pin');box.hidden=false;
 $('prancha-pin-tablet').hidden=phone;$('prancha-pin-form').hidden=!phone||pinSession;
 $('prancha-pin-start').hidden=phone||pinSession;
 $('prancha-pin-cancel').hidden=!pinSession;$('prancha-pin-verify').hidden=true;$('prancha-pin-approve').hidden=true;
 $('prancha-qr').hidden=true;$('prancha-scan').hidden=true;$('prancha-share').hidden=true;$('prancha-legacy').hidden=true;$('prancha-manual').hidden=true;
 $('prancha-privacy').textContent='Mantenha os dois aparelhos no mesmo Wi-Fi e com internet. A conexão usa nosso serviço HTTPS para localizar o aparelho; o controle é direto.';
 $('prancha-quick-help').textContent=phone?(pinSession?'Conectando ao tablet…':savedPair()?'Tentando reconectar ao tablet salvo. Para trocar ou parear novamente, informe o código abaixo.':'Abra a Mesa Digitalizadora no tablet e digite o código abaixo.'):
  pinSession?'Digite 1234567 no celular. Autorize apenas após conferir os símbolos.':'Abra o controle no celular. Para parear novamente, ative o código abaixo.';
}
function showAutoPhone(){showPinSetup()}
function promotePin(peer,c,secret,seq){
 if(seq!==autoSequence||!pinSession||c.readyState!=='open')return;
 const pendingFast=pinFast;
 stopPin();savePair(secret);autoSecret=secret;pc=peer;channel(c);
 if(pendingFast?.peer===peer)fastChannel(peer,pendingFast.c);
 // O canal que acabou de ser autorizado já está ativo: sem desfazer o WebRTC.
 onConnected();
}
async function startPin(show=true){
 disconnect();pinSession=true;automatic=true;autoStarting=true;showSetup(show);showPinSetup();
 try{singleWindow?.postMessage({type:'claim'})}catch{}
 const seq=autoSequence;
 say(phone?'Procurando o tablet…':'Aguardando o celular · Código 1234567');
 const expired=()=>{if(seq!==autoSequence||!pinSession)return;if(pinNewSecret){run(()=>autoConnect(pinNewSecret,true));return}disconnect();showSetup(true);showPinSetup();say('Código expirado. '+(phone?'Digite 1234567 novamente.':'Ative o código novamente.'));};
 pinTimer=setTimeout(expired,120000);
 try{
  const mod=await autoModule();if(seq!==autoSequence||!pinSession)return;
  auto=mod.connectSaved({secret:mod.PIN_RENDEZVOUS,role:phone?'phone':'tablet',
   onReady(peer,c){
    if(seq!==autoSequence||!pinSession)return;
    pinHandshake?.stop();
    const current=()=>seq===autoSequence&&pinSession&&!pinNewSecret;
    pinHandshake=mod.openPinHandshake({peer,channel:c,role:phone?'phone':'tablet',
     onSymbols(symbols){if(!current())return;$('prancha-pin-verify').hidden=false;$('prancha-pin-symbols').textContent=symbols;$('prancha-pin-check').textContent=phone?'Confira se estes símbolos aparecem no tablet. Autorize pelo tablet.':'Se os símbolos forem iguais aos do seu celular, autorize a conexão.';$('prancha-pin-approve').hidden=phone;$('prancha-pin-approve').disabled=false;say('Confira os símbolos para autorizar.');},
     onSave(secret){if(seq!==autoSequence||!pinSession)return;pinNewSecret=secret;savePair(secret);$('prancha-pin-approve').disabled=true;},
     onPaired(secret){promotePin(peer,c,secret,seq);},
     onStatus(t){if(seq===autoSequence&&pinSession)say(t)}
    });
   },
   onFast(peer,c){if(seq!==autoSequence)return;if(pinSession)pinFast={peer,c};else if(pc===peer)fastChannel(peer,c)}, // Canal só fica utilizável depois da autorização.
   onLost(){
    if(seq!==autoSequence)return;
    if(!pinSession){const secret=savedPair();if(secret)run(()=>autoConnect(secret,phone));return;}
    if(pinNewSecret){run(()=>autoConnect(pinNewSecret,true));return}
    pinHandshake?.stop();pinHandshake=null;showPinSetup();say('Conexão interrompida. Tentando novamente…');
   },
   onStatus(t){if(seq===autoSequence&&pinSession&&!pinHandshake)say(t)}
  });
 }catch{if(seq===autoSequence){disconnect();showSetup(true);showPinSetup();say('Não foi possível conectar. Verifique a internet e tente novamente.')}}
 finally{if(seq===autoSequence)autoStarting=false}
}
$('prancha-pin-start').onclick=()=>run(()=>startPin(true));
$('prancha-pin-form').onsubmit=e=>{e.preventDefault();
 if($('prancha-pin-input').value.trim()!==PIN_CODE){say('O código é 1234567. Tente novamente.');return}
 run(()=>startPin(true));
};
$('prancha-pin-input').oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,7)};
$('prancha-pin-approve').onclick=()=>{if(phone||!pinSession||p.hidden||!pinHandshake)return;if(!pinHandshake.approve())say('A conexão ainda não está pronta. Aguarde.');};
$('prancha-pin-cancel').onclick=()=>{if(pinNewSecret){run(()=>autoConnect(pinNewSecret,true));return}disconnect();showSetup(true);showPinSetup();say('Pareamento cancelado.');};
async function autoConnect(secret,show=true){
 if(!validSecret(secret))throw Error('Código de pareamento inválido.');
 disconnect();savePair(secret);autoSecret=secret;automatic=true;autoStarting=true;
 try{singleWindow?.postMessage({type:'claim'})}catch{}
 const seq=autoSequence;showSetup(show);showPinSetup();$('prancha-forget').hidden=false;
 say('Procurando o aparelho salvo…');
 try{
  const mod=await autoModule();if(seq!==autoSequence)return;
  auto=mod.connectSaved({secret,role:phone?'phone':'tablet',
   onReady(peer,c){if(seq!==autoSequence)return;pc=peer;channel(c);onConnected()},
   onFast(peer,c){if(seq===autoSequence)fastChannel(peer,c)},
   onLost(){if(seq===autoSequence)autoLost()},
   onStatus(t){if(seq===autoSequence&&!connected)say(t)}
  });
 }catch{say('Reconexão automática indisponível. Verifique a internet e use o código 1234567.')}
 finally{if(seq===autoSequence)autoStarting=false}
}
async function openPair(show=true,hash=''){
 if(hash.startsWith('#o=')||hash.startsWith('#convite=')){await startLegacy(hash);return}
 const incoming=hash?quickSecret(location.href+hash):'';
 if(incoming){await autoConnect(incoming,show);return}
 const secret=savedPair();
 if(secret){await autoConnect(secret,show);return}
 if(!phone){if(show)await startPin(true);return}
 disconnect();showSetup(show);showPinSetup();say('Digite o código 1234567.');
}
function forgetPair(){
 if(!confirm('Esquecer o aparelho salvo? Você poderá conectar novamente com o código 1234567.'))return;
 savePair('');run(()=>openPair(true));
}
function reopenPanel(){
 p.hidden=false;
 if(pinSession)return;
 if(automatic&&!connected&&!phone){showSetup(true);showPinSetup();return}
 if(!pc&&!auto&&!autoStarting)run(()=>openPair(true));
}
$('prancha-legacy').onclick=$('prancha-local-connected').onclick=()=>run(()=>startLegacy());
$('prancha-forget').onclick=$('prancha-forget-connected').onclick=$('prancha-forget-tablet').onclick=forgetPair;
$('prancha-reconnect').onclick=()=>run(()=>openPair(true));
async function startLegacy(hash=''){
 init();$('prancha-manual').hidden=false;$('prancha-legacy').hidden=true;$('prancha-privacy').textContent='O desenho é transmitido diretamente pelo Wi-Fi. Não compartilhe o QR.';if(phone){step='offer';help.textContent='Cole o código gerado no tablet.';go.textContent='Gerar resposta';$('prancha-quick-help').textContent='1. Abra a Prancha no tablet e leia o QR de conexão.';setScan('Ler QR do tablet');say('Aguardando o tablet.');
  if(hash.startsWith('#convite=')){code.value=decodeURIComponent(hash.slice(9));$('prancha-manual').open=true;say('Convite recebido. Toque em Gerar resposta.');return}if(hash){const qr=await qrModule(),pair=qr.parsePair(new URL('prancha.html',scriptURL).href+hash,scriptURL);if(!pair||pair.kind!=='o')throw Error('QR de conexão inválido. Leia um novo QR.');await receivePair(pair)}
 }else{
  sid=makeSid();listenRelay();const peer=pc,g=generation;
  await peer.setLocalDescription(await peer.createOffer());await waitIce();if(g!==generation||pc!==peer)return;
  local('copied','Copie o código e envie ao celular. Abra o link da prancha no celular.');$('prancha-quick-help').textContent='1. Aponte a câmera do celular para este QR e abra o link.';
  setScan('Ler QR de resposta');await showQR('o');
 }
}
async function proceed(){
 if(step==='copied'){code.value='';code.readOnly=false;step='answer';help.textContent='Cole a resposta que veio do celular.';$('prancha-copy').hidden=true;$('prancha-paste').hidden=false;go.textContent='Conectar';return}
 if(code.value.trim().startsWith('http')){const qr=await qrModule(),pair=qr.parsePair(code.value.trim(),scriptURL);if(!pair)throw Error('Link de conexão inválido.');await receivePair(pair);return}
 if(step==='offer'){const d=read('offer');await phoneAnswer(d,/^[a-f0-9]{32}$/.test(d.sid||'')?d.sid:'');return}if(step==='answer')await tabletAnswer(read('answer'))
}
async function run(fn){if(busy)return;busy=true;go.disabled=true;$('prancha-restart').disabled=true;try{await fn()}catch(e){say(e.message||'Não foi possível conectar.')}finally{busy=false;go.disabled=false;$('prancha-restart').disabled=false}}
async function scan(){
 if(busy||connected||scanStream)return;
 if(typeof BarcodeDetector!=='function'||!navigator.mediaDevices?.getUserMedia){fallback('Leitura pela câmera não disponível aqui. Use a câmera normal do aparelho ou o código manual.');return}
 const g=++scanGeneration,video=$('prancha-scan-video');$('prancha-scan-box').hidden=false;
 try{
  const formats=typeof BarcodeDetector.getSupportedFormats==='function'?await BarcodeDetector.getSupportedFormats():['qr_code'];
  if(!formats.includes('qr_code'))throw Error('Leitor de QR não disponível.');
  const detector=new BarcodeDetector({formats:['qr_code']});
  const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});
  if(g!==scanGeneration){for(const t of stream.getTracks())t.stop();return}scanStream=stream;video.srcObject=stream;await video.play();say('Aponte a câmera para o QR do outro aparelho.');
  const qr=await qrModule();
  const loop=async()=>{if(g!==scanGeneration)return;
   try{if(video.readyState>=2){const found=await detector.detect(video);if(g!==scanGeneration)return;
    for(const result of found){
     const secret=phone?quickSecret(result.rawValue):'';if(secret){stopScan();await run(()=>autoConnect(secret));return}
     const pair=qr.parsePair(result.rawValue,scriptURL);if(pair?.kind!==(phone?'o':'a')||(!phone&&pair.sid!==sid))continue;
     stopScan();await run(()=>phone&&(!pc||automatic)?startLegacy(new URL(result.rawValue).hash):receivePair(pair));return;
    }}
   }catch(e){stopScan();fallback('Não foi possível ler pela câmera. Use o código manual.');return}
   if(g===scanGeneration)setTimeout(loop,180);
  };loop();
 }catch(e){if(g!==scanGeneration)return;stopScan();fallback('Câmera indisponível ou sem permissão. Use a câmera normal ou o código manual.')}
}
go.onclick=()=>run(proceed);$('prancha-restart').onclick=()=>run(()=>openPair(true));
$('prancha-scan').onclick=scan;$('prancha-scan-cancel').onclick=stopScan;
$('prancha-share').onclick=async()=>{const legacy=new URL('prancha.html',scriptURL);if(!qrLink){if(phone||step!=='copied')return;legacy.hash='convite='+encodeURIComponent(code.value)}const link=qrLink||legacy.href;try{if(navigator.share){await navigator.share({title:'Mesa digitalizadora',url:link});return}await navigator.clipboard.writeText(link);say('Link copiado. Cole no outro aparelho.')}catch(e){if(e.name!=='AbortError')fallback('Não foi possível compartilhar. Use o código manual.')}};
$('prancha-copy').onclick=async()=>{try{await navigator.clipboard.writeText(code.value);say('Código copiado.')}catch{code.focus();code.select();say('Selecione e copie o código manualmente.')}};
$('prancha-paste').onclick=async()=>{if(code.readOnly)return;try{code.value=await navigator.clipboard.readText()}catch{code.focus();say('Toque e segure no campo para colar.')}};
function sync(force){const r=current(),s=innerWidth+'x'+innerHeight+'|'+(r?.view()||'');if(force||r!==remote||s!==shape){if(remote)remote.cancel();resetIncoming();remote=r;shape=s;epoch++;xy=null;cursor?.remove();cursor=null;send({type:'state',epoch,w:innerWidth,h:innerHeight,ready:!!r})}sendControlState(force)}
function sizePad(w,h){
 if(!phone)return;
 const proportional=$('prancha-proportional').checked,work=$('prancha-work');
 if(!proportional){pad.style.cssText='';return}
 const availableW=Math.max(1,work.clientWidth-$('prancha-scroll').offsetWidth-4),availableH=Math.max(1,work.clientHeight),ratio=w/h;
 const width=Math.floor(Math.min(availableW,availableH*ratio));pad.style.cssText='flex:none;width:'+width+'px;height:'+Math.floor(width/ratio)+'px;align-self:center';
}
let tabletSize=[1,1],ready=false;
function fromTablet(d){if(d.type==='control-state'){takeControlState(d);return}if(d.type==='pong'){const n=performance.now()-d.t;if(Number.isFinite(n)&&n>=0&&n<10000){rtt=Math.round(n);refreshStatus()}return}if(d.type!=='state'||!Number.isFinite(d.w)||!Number.isFinite(d.h)||d.w<=0||d.h<=0)return;clearInterval(timer);timer=0;resetGesture();epoch=d.epoch;tabletSize=[d.w,d.h];ready=d.ready;if(phone&&!controlState&&!controlPending&&!$('prancha-control-note').textContent)$('prancha-control-note').textContent='Aguardando o controle de questões. Se não aparecer, atualize o Banco.';say(ready?'Conectado · questão pronta':'Conectado · abra uma questão no tablet');sizePad(...tabletSize)}
function pos(d){if(!Number.isFinite(d.x)||!Number.isFinite(d.y)||d.x<0||d.x>1||d.y<0||d.y>1)return null;return [Math.min(innerWidth-1,d.x*innerWidth),Math.min(innerHeight-1,d.y*innerHeight)]}
function showCursor(a){if(!cursor){cursor=document.createElement('div');cursor.id='prancha-cursor';document.body.append(cursor)}cursor.style.left='0';cursor.style.top='0';cursor.style.transform='translate3d('+a[0]+'px,'+a[1]+'px,0) translate(-50%,-50%)';xy=a}
function scroll(delta){if(!Number.isFinite(delta))return;current()?.cancel();let el=xy?document.elementFromPoint(...xy):document.querySelector('.qcard');while(el&&el!==document.body){if(/auto|scroll/.test(getComputedStyle(el).overflowY)&&el.scrollHeight>el.clientHeight+2){el.scrollTop+=delta;return}el=el.parentElement}window.scrollBy(0,delta)}
function clickAt(){if(!xy||p.hidden===false)return;current()?.read();const e=document.elementFromPoint(...xy);if(!e||!e.closest('#app')||e.closest('#prancha-reopen'))return;const b=e.closest('button,a,[data-act],summary,.alt');if(!b||b.disabled||b.matches('a[href]')||b.closest('[data-act="send"],[data-act="fin"],[data-act="trilha-finalizar-bloco"],[data-act="trilha-fim-proximo"]'))return;b.click()}
// BEGIN TRANSPORTE V5 (testado sem navegador).
let incoming=null,pendingFast=null,lastEnded=0,lastHover=0;
function resetIncoming(){incoming=null;pendingFast=null;lastEnded=0;lastHover=0}
const validStroke=n=>Number.isSafeInteger(n)&&n>0;
function applyMoves(points){if(!points.length)return;showCursor(points.at(-1));if(remote.steps)remote.steps(points);else for(const a of points)remote.step('move',...a)}
function encodePath(points){
 // 4 bytes por ponto, coordenadas normalizadas de 16 bits. Até 2400 pontos < 13 KB em base64.
 const data=new Uint8Array(points.length*4),v=new DataView(data.buffer);
 points.forEach((a,i)=>{v.setUint16(i*4,Math.round(a.x*65535));v.setUint16(i*4+2,Math.round(a.y*65535))});
 let str='';for(const x of data)str+=String.fromCharCode(x);return btoa(str);
}
function decodePath(value){
 if(typeof value!=='string'||value.length>12800||!value.length)return null;
 try{const b=atob(value);if(b.length%4||b.length>9600)return null;const a=[];for(let i=0;i<b.length;i+=4)a.push({x:(b.charCodeAt(i)*256+b.charCodeAt(i+1))/65535,y:(b.charCodeAt(i+2)*256+b.charCodeAt(i+3))/65535});return a}catch{return null}
}
function collectSample(g,a){
 const last=g.path.at(-1);if(last&&last.x===a.x&&last.y===a.y)return;
 g.total++;g.path.push(a);g.recent.push(a);if(g.recent.length>16)g.recent.shift();
 // A prévia segue contínua mesmo nos raros traços muito longos; o pacote final fica limitado.
 if(g.path.length>2400){g.path=g.path.filter((_,i)=>i%2===0||i===g.path.length-1);g.compact=true}
}
function liveStroke(d){
 if(!validStroke(d.stroke)||d.stroke<=lastEnded||!Number.isSafeInteger(d.from)||d.from<1||!Array.isArray(d.points)||d.points.length>48)return;
 if(!incoming||incoming.id!==d.stroke){
  if(!incoming||d.stroke>incoming.id){if(!pendingFast||d.stroke>pendingFast.stroke||(d.stroke===pendingFast.stroke&&d.from+d.points.length>pendingFast.from+pendingFast.points.length))pendingFast=d}
  return;
 }
 let k=d.from;const points=[];
 for(const a of d.points){const at=k++;if(at<=incoming.index)continue;const point=pos(a);if(!point)continue;if(at>incoming.index+1)incoming.gap=true;incoming.index=at;points.push(point)}
 applyMoves(points);
}
function startStroke(d){
 if(d.stroke<=lastEnded||incoming?.id===d.stroke)return;
 if(incoming&&d.stroke<incoming.id)return;
 remote.cancel();const a=pos(d);if(!a)return;
 incoming={id:d.stroke,index:0,gap:false,first:a,settings:d.settings};showCursor(a);remote.step('start',...a,d.settings);
 if(pendingFast?.stroke===d.stroke){const p=pendingFast;pendingFast=null;liveStroke(p)}
}
function endStroke(d){
 const g=incoming;if(!g||g.id!==d.stroke)return;
 const path=decodePath(d.path),last=pos(d);
 if(!last){remote.cancel();incoming=null;lastEnded=d.stroke;return}
 if(path?.length){
  const all=path.map(pos).filter(Boolean),total=Number.isSafeInteger(d.total)?d.total:-1;
  if(g.gap||d.compact||g.index>total){
   // Recupera qualquer pacote perdido/reordenado antes de salvar a anotação.
   if(g.settings?.tool==='pen'&&remote.replace)remote.replace(all);
   else if(['line','circle','ellipse','high'].includes(g.settings?.tool)){}
   else{remote.cancel();remote.step('start',...g.first,g.settings);applyMoves(all.slice(1))}
  }else if(g.index<total&&all.length===total+1)applyMoves(all.slice(g.index+1));
 }
 showCursor(last);remote.step('end',...last);incoming=null;lastEnded=d.stroke;
 if(pendingFast?.stroke<=lastEnded)pendingFast=null;
}
// END TRANSPORTE V5.
function fromPhone(d){
 if(!connected)return;
 if(d.type==='ping'){if(Number.isFinite(d.t)){const reply={type:'pong',t:d.t};if(fastReady())sendFast(reply);else send(reply)}return}
 if(d.type==='control'||d.type==='control-request'||d.type==='control-scroll'){receiveControl(d);return}
 if(!p.hidden)return;
 if(d.type==='hello'){if(!incoming)sync(true);return}sync(false);if(d.epoch!==epoch||!remote)return;
 if(d.type==='command'){if(['undo','redo'].includes(d.action))remote.command(d.action);else if(d.action==='click'){const a=pos(d);if(a)showCursor(a);clickAt()}else if(['prev','next'].includes(d.action)){remote.cancel();const b=[...document.querySelectorAll('#app [data-act="'+d.action+'"]')].find(x=>!x.disabled&&(x.getClientRects().length>0));b?.click();sync(false)}return}
 if(d.type==='scroll'){scroll(Math.max(-160,Math.min(160,d.delta)));return}
 if(d.type==='cancel'){if(validStroke(d.stroke)){if(incoming?.id===d.stroke){remote.cancel();incoming=null;lastEnded=Math.max(lastEnded,d.stroke)}}else remote.cancel();return}
 if(d.type==='hover'||d.type==='moveCursor'){
  if(incoming)return;
  if(Number.isSafeInteger(d.seq)){if(d.seq<=lastHover)return;lastHover=d.seq}
  const a=pos(d);if(a){if(d.type==='moveCursor')remote.read();showCursor(a)}return
 }
 if(!['start','move','end'].includes(d.type))return;
 if(validStroke(d.stroke)){
  if(d.type==='start')startStroke(d);else if(d.type==='move')liveStroke(d);else endStroke(d);return
 }
 // Compatibilidade com a versão anterior, sem o canal rápido.
 const list=d.type==='move'&&Array.isArray(d.points)?d.points.slice(0,64):[d],points=list.map(pos).filter(Boolean);
 if(!points.length)return;showCursor(points.at(-1));
 if(d.type==='move'&&remote.steps)remote.steps(points);else for(const a of points)remote.step(d.type,...a,d.settings);
}
function pt(e){const b=active?.bounds||pad.getBoundingClientRect();return{x:Math.max(0,Math.min(1,(e.clientX-b.left)/b.width)),y:Math.max(0,Math.min(1,(e.clientY-b.top)/b.height))}}
function cursorAt(a){const b=active?.bounds||pad.getBoundingClientRect();pip.hidden=false;pip.style.transform='translate3d('+a.x*b.width+'px,'+a.y*b.height+'px,0) translate(-50%,-50%)'}
function packet(type,a,extra={}){return send({type,epoch,...a,...extra})}
function settings(){return{tool:mode,color:mode==='high'&&color==='#202124'?'#e5a221':color,smooth}}
function selectMode(m){mode=m;p.querySelectorAll('[data-mode]').forEach(b=>{const on=b.dataset.mode===m;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});$('prancha-click').hidden=m!=='mouse';$('prancha-hint').textContent=m==='mouse'?'Mova o ponteiro. Toque sem arrastar para clicar ou use Clicar.':'Segure a caneta parada para ativar a borracha. Use a faixa lateral para rolar.'}
let motionFrame=0,scrollDelta=0;
function clearMotion(){if(motionFrame)cancelAnimationFrame(motionFrame);motionFrame=0;scrollDelta=0}
function queueFrame(){if(!motionFrame)motionFrame=requestAnimationFrame(()=>{motionFrame=0;flushMotion()})}
function flushMotion(){
 if(motionFrame){cancelAnimationFrame(motionFrame);motionFrame=0}
 if(scrollDelta){const amount=Math.max(-160,Math.min(160,scrollDelta));if(packet('scroll',{}, {delta:amount}))scrollDelta-=amount}
 if(scrollDelta&&connected&&ch?.readyState==='open')queueFrame();
}
function publishRecent(g){
 if(!g.started||!g.recent.length)return;
 const points=g.recent.slice(),from=g.total-points.length+1,d={type:'move',epoch,stroke:g.stroke,from,points,...points.at(-1)};
 // Não enfileira movimentos antigos: redundância curta recupera perdas; o fim envia o traço completo.
 if(fastReady())sendFast(d);else send(d);
}
function queueMotion(g,points){for(const a of points)collectSample(g,a);publishRecent(g)}
function queueHover(type,a){const d={type,epoch,seq:++hoverCounter,...a};if(fastReady())sendFast(d);else send(d)}
function beginInk(g,a=g.first){
 if(g.started||g.mode==='mouse')return;
 g.stroke=++strokeCounter;g.path=[a];g.recent=[];g.total=0;g.compact=false;
 g.started=packet('start',a,{stroke:g.stroke,settings:settings()});g.lastInk=a
}
function pressureMode(g){return $('prancha-pressure').checked&&['pen','high'].includes(g.originalMode)}
function strong(e){return e.pressure>=Number($('prancha-threshold').value)&&e.pressure<=1}
function finishInk(g,a){
 if(g.started){collectSample(g,a);publishRecent(g);packet('end',a,{stroke:g.stroke,total:g.total,path:encodePath(g.path),compact:g.compact})}
 g.started=false;clearMotion()
}
pad.onpointerdown=e=>{
 if(!connected||!ready||active)return;e.preventDefault();$('prancha-options').hidden=true;$('prancha-options-toggle').setAttribute('aria-expanded','false');
 pad.setPointerCapture(e.pointerId);const a=pt(e);
 active={id:e.pointerId,first:a,last:a,mode,originalMode:mode,started:false,x:e.clientX,y:e.clientY,bounds:pad.getBoundingClientRect(),moved:false};cursorAt(a);
 const g=active;if(mode==='mouse'){queueHover('moveCursor',a);return}
 if(pressureMode(g)){if(strong(e))beginInk(g,a);else queueHover('hover',a);return}
 if(mode==='pen'||mode==='high'){hold=setTimeout(()=>{if(active===g&&!g.started){selectMode('erase');g.mode='erase';g.held=true;try{navigator.vibrate?.(35)}catch{}say('Borracha ativada. Arraste para apagar.');}},500)}
 else beginInk(g)
};
pad.onpointermove=e=>{
 const a=pt(e);if(!active){if(connected&&ready&&e.pointerType==='pen'&&e.buttons===0){cursorAt(a);queueHover('hover',a)}return}
 const g=active;if(g.id!==e.pointerId)return;e.preventDefault();g.last=a;cursorAt(a);
 g.moved ||= Math.hypot(e.clientX-g.x,e.clientY-g.y)>=(g.mode==='mouse'?3:1.5);
 if(g.mode==='mouse'){queueHover('moveCursor',a);return}
 if(pressureMode(g)){
  if(!strong(e)){if(g.started)finishInk(g,g.lastInk||a);queueHover('hover',a);return}
  if(!g.started){clearMotion();beginInk(g,a)}
 }else{
  if(!g.started&&!g.moved){queueHover('hover',a);return;}
  clearTimeout(hold);beginInk(g);
 }
 if(!g.started)return;g.lastInk=a;
 const samples=e.getCoalescedEvents?.()||[];const points=[...samples.filter(s=>!pressureMode(g)||strong(s)).map(pt),a].slice(-48);queueMotion(g,points);
};
function end(e,cancel=false){
 const g=active;if(!g||g.id!==e.pointerId)return;clearTimeout(hold);
 if(!cancel){
  g.last=pt(e);
  if(g.mode==='mouse'){flushMotion();packet('moveCursor',g.last,{seq:++hoverCounter});if(!g.moved)packet('command',g.last, {action:'click'})}
  else if(!pressureMode(g)&&!g.held)beginInk(g);
 }
 if(g.started){if(cancel){clearMotion();packet('cancel',g.last,{stroke:g.stroke})}else finishInk(g,pressureMode(g)?g.lastInk||g.last:g.last)}
 resetGesture()
}
pad.onpointerup=e=>end(e);pad.onpointercancel=pad.onlostpointercapture=e=>end(e,true);
const strip=$('prancha-scroll');strip.onpointerdown=e=>{if(!connected||!ready)return;strip.setPointerCapture(e.pointerId);scrollId={id:e.pointerId,y:e.clientY};};strip.onpointermove=e=>{if(scrollId?.id!==e.pointerId)return;const dy=scrollId.y-e.clientY;scrollId.y=e.clientY;scrollDelta+=dy*2;queueFrame()};strip.onpointerup=strip.onpointercancel=strip.onlostpointercapture=()=>scrollId=null;
p.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.ctrl){requestControl(b.dataset.ctrl,['select','cut'].includes(b.dataset.ctrl)?Number(b.dataset.value):b.dataset.value);return}if(b.dataset.mode){selectMode(b.dataset.mode);return}if(b.dataset.color){color=b.dataset.color;p.querySelectorAll('[data-color]').forEach(x=>x.classList.toggle('on',x===b));return}if(b.dataset.command){packet('command',{}, {action:b.dataset.command});return}if(b.id==='prancha-click')packet('command',{}, {action:'click'})};
$('prancha-tab-control').onclick=()=>chooseControlMode('control');$('prancha-tab-draw').onclick=()=>chooseControlMode('draw');
const prefsKey='bu-mesa-preferencias-v1';
function prefs(){try{localStorage.setItem(prefsKey,JSON.stringify({smooth,pressure:$('prancha-pressure').checked,threshold:$('prancha-threshold').value,proportional:$('prancha-proportional').checked}))}catch{}}
try{const cfg=JSON.parse(localStorage.getItem(prefsKey)||'{}');smooth=[0,1,2,3].includes(cfg.smooth)?cfg.smooth:0;$('prancha-smooth').value=smooth;$('prancha-pressure').checked=!!cfg.pressure;$('prancha-threshold').value=cfg.threshold||.55;$('prancha-proportional').checked=!!cfg.proportional}catch{}
$('prancha-pressure-row').hidden=!$('prancha-pressure').checked;
$('prancha-smooth').onchange=e=>{smooth=+e.target.value;prefs()};
$('prancha-pressure').onchange=e=>{$('prancha-pressure-row').hidden=!e.target.checked;prefs()};
$('prancha-threshold').oninput=prefs;$('prancha-proportional').onchange=()=>{sizePad(...tabletSize);prefs()};
$('prancha-options-toggle').onclick=()=>{const el=$('prancha-options');el.hidden=!el.hidden;$('prancha-options-toggle').setAttribute('aria-expanded',String(!el.hidden))};
let installPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{if(!phone)return;e.preventDefault();installPrompt=e;$('prancha-install').hidden=false;$('prancha-install-setup').hidden=false});
$('prancha-install').onclick=$('prancha-install-setup').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;$('prancha-install').hidden=true;$('prancha-install-setup').hidden=true}};
window.addEventListener('resize',()=>{if(phone&&connected)sizePad(...tabletSize);else if(connected)sync(false)});
// Evita que uma aba do Chrome concorra com a Mesa recém-instalada.
try{singleWindow=new BroadcastChannel('bu-mesa-janela-v1-'+(phone?'phone':'tablet'));singleWindow.onmessage=e=>{
 if(e.data?.type!=='claim'||!automatic)return;
 disconnect();
 if(phone){showSetup(true);showAutoPhone();say('A Mesa foi aberta em outra janela. Toque em Reiniciar conexão para usar esta janela.')}
 else {p.hidden=true;say('Mesa aberta em outra janela.')}
}}catch{}
window.addEventListener('pagehide',disconnect);
window.addEventListener('pageshow',e=>{if(e.persisted&&(phone||savedPair()))run(()=>openPair(phone))});
document.addEventListener('visibilitychange',()=>{screenVisibility();if(!document.hidden)auto?.wake()});
document.addEventListener('pointerdown',()=>{if(screenWanted()&&!screenLock)screenKeep(false)},{passive:true});
if(phone){
 run(()=>openPair(true,initialHash));
 window.addEventListener('hashchange',()=>{const h=location.hash;if(!h.startsWith('#p=')&&!h.startsWith('#o=')&&!h.startsWith('#convite='))return;
  if(busy){say('Aguarde a conexão atual terminar e leia novamente o QR.');return}
  history.replaceState(null,'',location.pathname+location.search);run(()=>openPair(true,h));
 });
}else{
 document.addEventListener('click',e=>{if(!e.target.closest('[data-bu-prancha]'))return;e.stopPropagation();reopenPanel()},true);
 if(savedPair())run(()=>openPair(false));
}
})();

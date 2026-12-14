/* Professor ao Vivo: integração aditiva, sem editar a lei nem os dados do aluno. */
(function(){
  'use strict';
  let panel=null, frame=null, article=null, opener=null, floating=null, current=null;
  const posKey='bu3-professor-float-v1';
  const labels={idle:'',connecting:'Conectando',speaking:'Falando',listening:'Ouvindo',muted:'Silenciado',ended:'Encerrado',error:'Ver aviso'};
  let autoHidePending=false;
  function state(value){
    if(!floating)return;
    floating.dataset.state=value;
    const portrait=floating.querySelector('img');const face=value==='speaking'?'speaking':value==='listening'?'listening':'idle';if(portrait&&portrait.dataset.face!==face){portrait.dataset.face=face;portrait.src='professora-'+face+'.svg';}
    const label=floating.querySelector('.bu-professor-status');
    if(label)label.textContent=labels[value]||'';
  }
  function showPanel(show){
    if(!panel)return;
    panel.classList.toggle('bu-professor-hidden',!show);
    panel.inert=!show;
    panel.setAttribute('aria-hidden',String(!show));
    opener?.setAttribute('aria-expanded',String(show));
    if(!show&&panel.contains(document.activeElement))opener?.focus({preventScroll:true});
  }
  function placement(button,x,y){
    const margin=8,w=button.offsetWidth||60,h=button.offsetHeight||60;
    const left=Math.max(margin,Math.min(Math.max(margin,innerWidth-w-margin),x));
    const top=Math.max(32,Math.min(Math.max(32,innerHeight-h-margin),y));
    button.style.left=left+'px';button.style.top=top+'px';button.style.right='auto';button.style.bottom='auto';
    return {x:left,y:top};
  }
  function restorePosition(button){
    let p;try{p=JSON.parse(localStorage.getItem(posKey)||'null')}catch(_){}
    if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y))placement(button,p.x,p.y);
    else placement(button,innerWidth-74,innerHeight*.62);
  }
  function detach(){close();if(floating)floating.remove();floating=null;current=null;}
  function mount(ctx){
    if(location.protocol!=='https:'||location.hostname!=='robsonnascimento9595-alt.github.io')return;
    if(current&&current.key===ctx.key&&floating?.isConnected){current=ctx;return;}
    detach();current=ctx;
    const button=document.createElement('button');floating=button;button.type='button';button.id='bu-professor-float';button.setAttribute('aria-label','Professor ao Vivo — dois toques ou pressionar para configurações; arrastar para mover');button.setAttribute('aria-expanded','false');button.title='Professor ao Vivo • dois toques para configurações';
    const img=document.createElement('img');img.src='professora-idle.svg';img.dataset.face='idle';img.alt='';img.draggable=false;
    const mic=document.createElement('span');mic.className='bu-professor-mic';mic.textContent='🎙';mic.setAttribute('aria-hidden','true');const label=document.createElement('span');label.className='bu-professor-status';label.setAttribute('aria-live','polite');button.append(img,mic,label);document.body.append(button);restorePosition(button);
    let drag=null,lastTap=0,holdTimer=0;
    function settings(){if(floating===button&&current)open(current,button);}
    button.addEventListener('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary)return;
      const r=button.getBoundingClientRect();
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top,moved:false,held:false};
      try{button.setPointerCapture(e.pointerId)}catch(_){}
      clearTimeout(holdTimer);
      holdTimer=setTimeout(()=>{if(drag&&!drag.moved&&floating===button){drag.held=true;lastTap=0;settings();}},1000);
    });
    button.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId||drag.held)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(Math.hypot(dx,dy)>7){drag.moved=true;clearTimeout(holdTimer);lastTap=0;}
      if(drag.moved){e.preventDefault();placement(button,drag.left+dx,drag.top+dy);}
    });
    function end(e){
      if(!drag||drag.id!==e.pointerId)return;
      clearTimeout(holdTimer);const d=drag;drag=null;
      if(d.moved){const r=button.getBoundingClientRect();try{localStorage.setItem(posKey,JSON.stringify({x:r.left,y:r.top}))}catch(_){}lastTap=0;return;}
      if(d.held||e.type!=='pointerup'){lastTap=0;return;}
      const now=performance.now();
      if(lastTap&&now-lastTap<=420){lastTap=0;settings();}else lastTap=now;
    }
    button.addEventListener('pointerup',end);button.addEventListener('pointercancel',end);
    button.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId){clearTimeout(holdTimer);drag=null;lastTap=0;}});
    button.addEventListener('contextmenu',e=>e.preventDefault());
    button.addEventListener('click',e=>{if(e.detail===0&&!e.pointerType)settings();});
  }
  window.addEventListener('resize',()=>{if(floating){const r=floating.getBoundingClientRect();placement(floating,r.left,r.top);}});
  function close(){
    state('idle');autoHidePending=false;
    if(frame){try{frame.contentWindow.professorEncerrar?.()}catch(_){}}
    if(panel){panel.remove();panel=null;}frame=null;article=null;
    if(opener&&opener.isConnected)opener.setAttribute('aria-expanded','false');opener=null;
  }
  function open(ctx,button){
    if(panel){showPanel(panel.classList.contains('bu-professor-hidden'));return;}
    if(location.protocol!=='https:'||location.hostname!=='robsonnascimento9595-alt.github.io'){
      alert('O professor por voz está disponível na versão GitHub Pages do Banco Unificado.');return;
    }
    if(!ctx.texto.trim()||ctx.texto.length>100000){alert('Não há conteúdo suficiente para o professor.');return;}
    autoHidePending=true;article=ctx;opener=button;opener.setAttribute('aria-expanded','true');
    panel=document.createElement('aside');panel.id='bu-professor-panel';panel.setAttribute('aria-label','Professor ao Vivo');
    const head=document.createElement('div');head.className='bu-professor-head';
    const title=document.createElement('strong');title.textContent='Professor ao Vivo';
    const min=document.createElement('button');min.type='button';min.textContent='Ocultar';min.setAttribute('aria-expanded','true');
    const end=document.createElement('button');end.type='button';end.textContent='Encerrar';end.onclick=close;
    head.append(title,min,end);panel.append(head);
    const note=document.createElement('small');note.textContent=ctx.norma+' — '+ctx.artigo;panel.append(note);
    frame=document.createElement('iframe');frame.title='Aula interativa por voz';frame.allow='microphone';frame.referrerPolicy='no-referrer';
    const f=frame;f.addEventListener('load',()=>{if(frame===f&&article===ctx)f.contentWindow.postMessage({type:'bu-professor-artigo',...ctx},location.origin);});
    f.src=new URL('teste-voz-professor.html?v=mascote7',location.href).href;panel.append(f);
    min.onclick=()=>{autoHidePending=false;showPanel(false);};
    document.body.append(panel);
  }
  function attach(l){
    if(!l?.a||!Array.isArray(l.a.texto)||!l.a.texto.length){detach();return;}
    mount({key:'lei:'+l.n.id+'/'+l.a.id+'/'+l.v,norma:String(l.n.nome||''),artigo:String(l.a.rotulo||''),texto:l.a.texto.join('\n'),versao:l.v==='prova'?'Versão de prova':'Consulta atual',fonte:String(l.a.fonte||l.n.fonte||''),situacao:String(l.a.status||''),kind:'lei'});
  }
  function question(qi,context,phase='treino'){
    if(typeof context!=='string'||!context.trim()){detach();return;}
    const mode=['treino','simulado','corrigida'].includes(phase)?phase:'treino';
    const label=mode==='corrigida'?'Questão corrigida':mode==='simulado'?'Simulado assistido':'Treino acompanhado';
    mount({key:'q:'+qi+':'+mode,norma:'Questões FCC',artigo:label,texto:context,versao:mode==='corrigida'?'Comentário pós-resposta':'Dúvidas e pistas',fonte:'',situacao:'',kind:'questao',phase:mode});
  }
  window.addEventListener('message',e=>{
    if(!frame||e.origin!==location.origin||e.source!==frame.contentWindow)return;
    const d=e.data;if(!d||d.type!=='bu-professor-state'||!Object.hasOwn(labels,d.state))return;
    state(d.state);
    if(d.state==='connecting')autoHidePending=true;
    if(autoHidePending&&['speaking','listening'].includes(d.state)){autoHidePending=false;showPanel(false);}
  });
  window.BUProfessor={attach,question,close:detach};
  window.addEventListener('pagehide',close);
})();

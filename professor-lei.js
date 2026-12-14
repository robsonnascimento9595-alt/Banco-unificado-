/* Professor ao Vivo: integração aditiva, sem editar a lei nem os dados do aluno. */
(function(){
  'use strict';
  let panel=null, frame=null, article=null, opener=null;
  function close(){
    if(frame){try{frame.contentWindow.professorEncerrar?.()}catch(_){}}
    if(panel){panel.remove();panel=null;}frame=null;article=null;
    if(opener&&opener.isConnected)opener.setAttribute('aria-expanded','false');opener=null;
  }
  function open(ctx,button){
    if(panel){close();return;}
    if(location.protocol!=='https:'||location.hostname!=='robsonnascimento9595-alt.github.io'){
      alert('O professor por voz está disponível na versão GitHub Pages do Banco Unificado.');return;
    }
    if(!ctx.texto.trim()||ctx.texto.length>100000){alert('Este artigo não possui um texto literal adequado para o professor.');return;}
    article=ctx;opener=button;opener.setAttribute('aria-expanded','true');
    panel=document.createElement('aside');panel.id='bu-professor-panel';panel.setAttribute('aria-label','Professor ao Vivo');
    const head=document.createElement('div');head.className='bu-professor-head';
    const title=document.createElement('strong');title.textContent='Professor ao Vivo';
    const min=document.createElement('button');min.type='button';min.textContent='Minimizar';min.setAttribute('aria-expanded','true');
    const end=document.createElement('button');end.type='button';end.textContent='Encerrar';end.onclick=close;
    head.append(title,min,end);panel.append(head);
    const note=document.createElement('small');note.textContent=ctx.norma+' — '+ctx.artigo;panel.append(note);
    frame=document.createElement('iframe');frame.title='Aula interativa por voz';frame.allow='microphone';frame.referrerPolicy='no-referrer';
    const f=frame;f.addEventListener('load',()=>{if(frame===f&&article===ctx)f.contentWindow.postMessage({type:'bu-professor-artigo',...ctx},location.origin);});
    f.src=new URL('teste-voz-professor.html?v=lei1',location.href).href;panel.append(f);
    min.onclick=()=>{const hidden=!f.hidden;f.hidden=hidden;panel.classList.toggle('bu-professor-min',hidden);min.textContent=hidden?'Abrir':'Minimizar';min.setAttribute('aria-expanded',String(!hidden));note.textContent=hidden?'Aula aberta — microfone pode estar ativo.':ctx.norma+' — '+ctx.artigo;};
    document.body.append(panel);
  }
  function attach(l){
    if(!l?.a||!Array.isArray(l.a.texto)||!l.a.texto.length)return;
    const host=document.querySelector('.lei-leitor .lei-art');if(!host||host.querySelector('.bu-professor-btn'))return;
    const ctx={norma:String(l.n.nome||''),artigo:String(l.a.rotulo||''),texto:l.a.texto.join('\n'),versao:l.v==='prova'?'Versão de prova':'Consulta atual',fonte:String(l.a.fonte||l.n.fonte||''),situacao:String(l.a.status||'')};
    const button=document.createElement('button');button.type='button';button.className='sm bu-professor-btn';button.textContent='🎙 Professor ao Vivo';button.setAttribute('aria-expanded','false');button.onclick=()=>open(ctx,button);host.append(button);
  }
  window.BUProfessor={attach,close};
  window.addEventListener('pagehide',close);
})();

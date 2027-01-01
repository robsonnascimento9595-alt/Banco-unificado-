/* Testes do adaptador real e do protocolo de controle, com DOM/rede simulados.
   Nenhuma questão ou histórico real é alterado. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),js=fs.readFileSync('prancha-remota.js','utf8');
const snippet=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const distance=snippet(html,'/* Modo Distância. A escala','/* ---------- conjuntos');
const adapter=snippet(html,'let buControleKey=','// END CONTROLE QUESTOES');
const original=snippet(html,'function snap(qi){','function undo(qi)')+snippet(html,'function toggleCut(qi,k){','let sw=null');
let calls=[],selectedClass=-1;
const alts=Array.from({length:5},(_,k)=>({dataset:{k:String(k)},classList:{toggle(n,b){if(n==='sel'&&b)selectedClass=k}}}));
const sc={scrollTop:0},m={querySelector:s=>s==='.qcard'?{}:null,querySelectorAll:()=>alts,parentElement:null,scrollHeight:100,clientHeight:100};
const dlg={hidden:true};
const s={ans:{},sent:{},cut:{},conf:{},confSent:{},hist:{},us:{},vx:{},mk:{},sk:{},cur:0,tab:'q',mode:'final',fin:false};
const preferences={},styles={},rootClasses=new Set();
const env={window:{},S:s,SET:{qs:['q1','q2'],kind:'cust'},QB:{q1:{o:['a','b','c','d','e']},q2:{o:['a','b','c','d','e']}},route:'teste',innerHeight:700,CONFIANCA_Q:{certeza:'Certeza',duvida:'Dúvida',chute:'Chute'},P:'bu3-',LS:{get:(k,d)=>preferences[k]??(k==='bu3-fs'?17:d),set:(k,v)=>preferences[k]=v},leiAnot:{refresh(){calls.push('refresh')}},document:{querySelector:()=>null,querySelectorAll:()=>[],body:{},scrollingElement:sc,documentElement:{classList:{toggle(n,on){if(on)rootClasses.add(n);else rootClasses.delete(n)}},style:{setProperty(k,v){styles[k]=v}}}},buRailSet(){},buQuestaoAjustar(){},requestAnimationFrame:f=>f(),INK:null,$:id=>id==='qm'?m:id==='dlg'?dlg:null,
 canCorrect:()=>true,save:()=>calls.push('save'),questao:()=>calls.push('questao'),toast:t=>calls.push(t),getComputedStyle:()=>({overflowY:'visible'}),
 act(a,b){calls.push(a);const qi=env.SET.qs[s.cur];if(a==='conf-q')s.conf[qi]=b.dataset.conf;else if(a==='send'){s.sent[qi]=s.ans[qi];s.confSent[qi]=s.conf[qi]}else if(a==='prev')s.cur--;else if(a==='next')s.cur++;}};
vm.createContext(env);vm.runInContext(distance+'\n'+adapter+'\n'+original,env);
const api=env.window.BUQuestionRemote;let state=api.state(),token=state.token;
assert.equal(state.distance,0);assert.equal(rootClasses.has('bu-distance'),false);
assert.equal(state.selected,null);assert.equal(state.canConfirm,false);
assert.equal(api.action(token,'confirm',1),false);
assert.equal(api.action(token,'select',1),true);assert.equal(s.ans.q1,1);assert.equal(selectedClass,1);assert.equal(api.state().confirmed,false);
assert.equal(api.action(token,'cut',0),true);assert.equal(s.cut.q1[0],1);
assert.equal(api.action(token,'select',0),false);assert.equal(api.action(token,'cut',0),true);assert(!s.cut.q1[0]);
assert.equal(api.action(token,'confidence','duvida'),true);assert.equal(s.conf.q1,'duvida');
assert.equal(api.action(token,'confidence','invalid'),false);
assert.equal(api.action(token,'confirm',0),false);assert.equal(api.action(token,'confirm',1),true);assert.equal(s.sent.q1,1);assert.equal(s.confSent.q1,'duvida');assert.equal(api.action(token,'confirm',1),false);
assert.equal(api.action(token,'zoom-in'),true);assert(calls.includes('fs+'));assert(calls.includes('refresh'));
assert.equal(api.action(token,'zoom-to',20),true);assert(calls.includes('fs-set'));
assert.equal(api.action(token,'zoom-to',40),false);assert.equal(api.action(token,'zoom-to',16.5),false);
assert.equal(api.action(token,'scroll-by',80),true);assert.equal(sc.scrollTop,80);
assert.equal(api.action(token,'scroll-by',-80),true);assert.equal(sc.scrollTop,0);
assert.equal(api.action(token,'scroll-by',241),false);assert.equal(api.action(token,'scroll-by',NaN),false);
assert.equal(api.action(token,'scroll-down'),true);assert(sc.scrollTop>0);assert.equal(api.action(token,'scroll-up'),true);assert.equal(sc.scrollTop,0);
assert.equal(api.action(token,'next'),true);state=api.state();assert.notEqual(state.token,token);assert.equal(api.action(token,'select',4),false);
assert.equal(api.action(state.token,'next'),false);assert.equal(api.action(state.token,'fin'),false);
const t2=state.token;env.route='piloto-q-teste';const t3=api.state().token;assert.notEqual(t2,t3);
assert.equal(api.action(t3,'select',2),true);assert.equal(api.state().canConfirm,false);assert.equal(api.action(t3,'confidence','certeza'),true);assert.equal(api.state().canConfirm,true);
for(const k of [0,1,3,4])assert.equal(api.action(t3,'cut',k),true);assert.equal(api.action(t3,'cut',2),false);
dlg.hidden=false;assert.equal(api.state(),null);assert.equal(api.action(t3,'select',0),false);dlg.hidden=true;
assert.notEqual(api.state().token,t3);
// Protocol: phone sends one action, receives authoritative acknowledgment, and never retries mutation.
const block=snippet(js,'let controlMode=','// END CONTROLE REMOTO');
const elem=()=>({textContent:'',classList:{toggle(){}},setAttribute(){},setPointerCapture(){},disabled:false});
function harness(phone,api){
 let outgoing=[],el={},pending,frame,received=[];
 const b=[...['select','cut'].flatMap(a=>Array.from({length:5},(_,i)=>({dataset:{ctrl:a,value:''+i},...elem()}))),...['certeza','duvida','chute'].map(v=>({dataset:{ctrl:'confidence',value:v},...elem()})),...['confirm','prev','next','zoom-in','zoom-out','distance-toggle','scroll-up','scroll-down'].map(ctrl=>({dataset:{ctrl},...elem()}))];
 const box={phone,connected:true,p:{hidden:true,querySelectorAll:()=>b},window:{BUQuestionRemote:api},localStorage:{getItem(){return null}},$:id=>el[id]??=elem(),send:d=>(outgoing.push(JSON.parse(JSON.stringify(d))),true),sync(){},setTimeout:f=>(pending=f,1),clearTimeout(){pending=null},requestAnimationFrame:f=>(frame=f,1),cancelAnimationFrame(){frame=null},resetGesture(){}};
 vm.createContext(box);vm.runInContext(block+'\nthis.test={sendControlState,takeControlState,requestControl,receiveControl,clearControl};',box);
 return {t:box.test,outgoing,b,el,runTimeout:()=>pending?.(),runFrame:()=>{const f=frame;frame=null;f?.()}};
}
const tablet=harness(false,api),phone=harness(true);
tablet.t.sendControlState(true);phone.t.takeControlState(tablet.outgoing.pop());
phone.t.requestControl('cut',0);assert.equal(phone.outgoing.length,1);phone.t.requestControl('next');assert.equal(phone.outgoing.length,1);
tablet.t.receiveControl(phone.outgoing.pop());phone.t.takeControlState(tablet.outgoing.pop());assert.equal(s.cut.q2[0],undefined);assert.equal(phone.b.find(x=>x.dataset.ctrl==='cut'&&x.dataset.value==='0').disabled,false);
phone.t.requestControl('confirm');const cmd=phone.outgoing.pop();assert.equal(cmd.value,2);phone.runTimeout();assert.equal(phone.outgoing.pop().type,'control-request');assert.equal(phone.outgoing.length,0);
tablet.t.receiveControl(cmd);assert.equal(s.sent.q2,2);phone.t.takeControlState(tablet.outgoing.pop());
assert.equal(phone.b.find(x=>x.dataset.ctrl==='confirm').disabled,true);
const pad=phone.el['prancha-control-scroll'],track=phone.el['prancha-zoom-track'];
const event=(y,id=3)=>({pointerId:id,clientY:y,button:0,preventDefault(){}});
pad.onpointerdown(event(150));pad.onpointermove(event(125));pad.onpointermove(event(100));
assert.equal(phone.outgoing.length,0);phone.runFrame();
let gesture=phone.outgoing.pop();assert.deepEqual(gesture,{type:'control-scroll',token:api.state().token,delta:80});
tablet.t.receiveControl(gesture);assert.equal(sc.scrollTop,80);assert.equal(tablet.outgoing.length,0);
pad.onpointermove(event(150));pad.onpointerup(event(150));gesture=phone.outgoing.pop();assert.equal(gesture.delta,-80);
tablet.t.receiveControl(gesture);assert.equal(sc.scrollTop,0);
pad.onpointerdown(event(150));pad.onpointermove(event(80));pad.onpointercancel(event(80));phone.runFrame();assert.equal(phone.outgoing.length,0);
tablet.t.receiveControl({type:'control-scroll',token:token,delta:50});assert.equal(sc.scrollTop,0);
tablet.t.receiveControl({type:'control-scroll',token:api.state().token,delta:999});assert.equal(sc.scrollTop,0);
track.value='23';track.oninput();assert.equal(phone.el['prancha-zoom-value'].textContent,'135%');track.onchange();
const zoom=phone.outgoing.pop();assert.equal(zoom.action,'zoom-to');assert.equal(zoom.value,23);
tablet.t.receiveControl(zoom);phone.t.takeControlState(tablet.outgoing.pop());
// Distance mode uses a separate local preference and exact percentages, without
// resetting the question token or modifying the underlying normal font setting.
const currentToken=api.state().token,priorAnswer=s.ans.q2;
phone.t.requestControl('distance-toggle');tablet.t.receiveControl(phone.outgoing.pop());phone.t.takeControlState(tablet.outgoing.pop());
assert.equal(api.state().distance,200);assert.equal(api.state().token,currentToken);
assert.equal(rootClasses.has('bu-distance'),true);assert.equal(styles['--bu-distance-font'],'34px');
assert.equal(track.min,'150');assert.equal(track.max,'250');assert.equal(track.step,'25');assert.equal(track.value,'200');
track.value='250';track.oninput();assert.equal(phone.el['prancha-zoom-value'].textContent,'250%');track.onchange();
const distanceZoom=phone.outgoing.pop();assert.equal(distanceZoom.action,'distance-to');assert.equal(distanceZoom.value,250);
tablet.t.receiveControl(distanceZoom);phone.t.takeControlState(tablet.outgoing.pop());
assert.equal(api.state().distance,250);assert.equal(styles['--bu-distance-font'],'42.5px');
assert.equal(phone.b.find(b=>b.dataset.ctrl==='zoom-in').disabled,true);
assert.equal(api.action(currentToken,'distance-to',300),false);
assert.equal(api.action(currentToken,'distance-to',151),false);
phone.t.requestControl('zoom-out');tablet.t.receiveControl(phone.outgoing.pop());phone.t.takeControlState(tablet.outgoing.pop());
assert.equal(api.state().distance,225);assert.equal(api.state().selected,priorAnswer);
phone.t.requestControl('distance-toggle');tablet.t.receiveControl(phone.outgoing.pop());phone.t.takeControlState(tablet.outgoing.pop());
assert.equal(api.state().distance,0);assert.equal(rootClasses.has('bu-distance'),false);
assert.equal(track.max,'24');assert.equal(api.state().font,17);
assert.equal(preferences['bu-distance-v1'].percent,225);
assert.equal(api.action(currentToken,'distance-to',200),false);
assert.equal(api.state().selected,priorAnswer);
assert.match(js,/id="prancha-control-scroll"/);assert.match(js,/type="range"/);assert.match(js,/data-ctrl="zoom-in"/);assert.match(js,/prancha-tab-draw/);
console.log('OK: seleção separada da confirmação, corte/restauração, confiança, zoom, rolagem, modo distância, persistência da preferência, limites, rejeição de comando antigo, confirmação da seleção visível e feedback confiável (DOM/rede simulados).');

// Executa o adaptador real, extraído do motor do app, com geometria controlada.
// Não substitui o teste de ponta a ponta no navegador.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const hook=html.slice(html.indexOf('  let remoteGesture=null,'),html.indexOf('  leiAnot={remote:context?remote:null'));
assert.ok(hook.includes('const remote='));
const setup=`
let marks=[],draft=null,layout='q1',activeId=null,frame=0,tool='read',selected=-1;
const rect={left:10,top:20,right:810,bottom:920,width:800,height:900};
const svg={getBoundingClientRect:()=>rect,isConnected:true,viewBox:{baseVal:{width:800,height:900}}};
const t={contains:()=>true},document={elementFromPoint:()=>({closest:()=>null})};
const config={penColor:'#202124',highColor:'#e5a221',pen:3,highOpacity:32,opacity:100,smooth:2,fillColor:'#fff',textFont:'clean'};
const context={onActivate(){}},geometry={};
const clone=x=>JSON.parse(JSON.stringify(x));
let undo=[],redo=[],saves=0,read=0,draws=0;
function resetInk(){}function deselect(){selected=-1}function paintOne(){}function draw(){draws++}function ui(){}function toast(){}
function point(e){return [Math.max(0,Math.min(800,e.clientX-10)),Math.max(0,Math.min(900,e.clientY-20))]}
function leiAnotDist(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])}
function leiAnotPoints(kind,a,b){return [a,b]}
function leiHighAutoSize(){return 12}function leiHighAreaPoints(a,b){return [a,b]}
function leiHighGesture(mark,g,a,b){return {...mark,points:[a,b]}}
function hit(p){return marks.findIndex(m=>m.points.some(q=>leiAnotDist(p,q)<10))}
function rememberInk(){}
function changed(before){undo.push(before);redo=[];saves++;draw()}
function requestAnimationFrame(fn){fn();return 0;}
const leiAnot={read(){read++}};
const bar={querySelector(sel){return {click(){if(sel.includes('undo')&&undo.length){redo.push(marks);marks=undo.pop();saves++}else if(sel.includes('redo')&&redo.length){undo.push(marks);marks=redo.pop();saves++}}}}};
`;
const ctx=vm.createContext({console});vm.runInContext(setup+hook+`
globalThis.test={api:remote,get:()=>({marks:clone(marks),draft:clone(draft),saves,read,tool}),setLayout:k=>layout=k,setLocalActive:v=>activeId=v};
`,ctx);
const {api,get,setLayout,setLocalActive}=ctx.test;
const plain=x=>JSON.parse(JSON.stringify(x));

const step=(type,kind,x=40,y=60)=>api.step(type,x,y,kind?{tool:kind,smooth:2}:undefined);
step('start','bad');step('end');assert.equal(get().marks.length,0);
step('start','pen',5,60);step('end');assert.equal(get().marks.length,0);
setLocalActive(3);step('start','pen');step('end');assert.equal(get().marks.length,0);setLocalActive(null);
step('start','pen');step('move',null,43,61);step('move',null,45,65);step('end',null,47,66);
let s=plain(get());assert.equal(s.marks.length,1);assert.equal(s.marks[0].smooth,2);assert.equal(s.marks[0].color,'#202124');assert.deepEqual(s.marks[0].points,[[30,40],[33,41],[35,45],[37,46]]);assert.equal(s.saves,1);
step('start','high',80,90);step('move',null,120,90);step('end',null,130,90);assert.equal(get().marks[1].tool,'high');
step('start','circle',100,100);step('end',null,140,140);assert.equal(get().marks[2].tool,'circle');
api.command('undo');assert.equal(get().marks.length,2);api.command('redo');assert.equal(get().marks.length,3);
step('start','erase');assert.equal(get().marks.length,2);api.cancel();assert.equal(get().marks.length,3);
step('start','erase');step('end');assert.equal(get().marks.length,2);
const before=plain(get().marks);step('start','pen',180,180);api.cancel();setLayout('q2');step('end',null,200,200);assert.deepEqual(plain(get().marks),before);
assert.equal(api.view(),'q2');
assert.equal(get().tool,'read');assert.ok(!hook.includes('dispatchEvent')&&!hook.includes('toggleCut')&&!hook.includes('selAlt'));
console.log('OK: motor compartilhado, caneta, marca-texto, círculo, histórico, borracha e cancelamento.');

// Exercise the actual navigation controller with a minimal DOM/voice double;
// no network or user credentials. Real browser test: teste-navegacao-tematica.cjs.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const rootDir=path.join(__dirname,'..'),html=fs.readFileSync(path.join(rootDir,'index.html'),'utf8');
const catalog=vm.runInNewContext(html.slice(html.indexOf('const BU_TRILHA='),html.indexOf('/* Prioridade DPE-AM:'))+'\nBU_TRILHA');
const state={cf18:{lido:true,aulaTematicaEtapa:2,artigosLidos:{'art-18':true}}},requests=[],launches=[],closes=[];
function node(){return {innerHTML:'',textContent:'',disabled:false,onclick:null,events:{},classList:{remove(){}},addEventListener(k,f){this.events[k]=f}}}
let root;
const ctx=vm.createContext({P:'bu3-',LS:{get(){return structuredClone(state)},set(k,v){for(const id of Object.keys(v))state[id]=structuredClone(v[id]);return true}},document:{getElementById:()=>root},window:{BUProfessor:{lesson:(content,meta,start)=>launches.push({meta,start}),close:()=>closes.push(true),showLessonBoard(){}}},location:{hash:'',protocol:'https:',hostname:'robsonnascimento9595-alt.github.io'},navigator:{onLine:true},fetch:async(url)=>{requests.push(url);return {ok:true,json:async()=>JSON.parse(fs.readFileSync(path.join(rootDir,url.split('?')[0]),'utf8'))}},AbortController,setTimeout,clearTimeout,Response,buGuideFind:id=>{const g=catalog.find(g=>g.blocos.some(b=>b[0]===id));return {g,b:g.blocos.find(b=>b[0]===id)}},buTrilhaSet:()=>({qs:[]}),QB:{},esc:String,console});
vm.runInContext(html.slice(html.indexOf('const BU_CF18_TEMAS='),html.indexOf('function buGuideStep')),ctx);
const mount=(g,b)=>{if(root)root.isConnected=false;vm.runInContext('buTemaDispose()',ctx);let nodes={};root={isConnected:true,querySelector:k=>nodes[k]??=node(),nodes};ctx.location.hash='#trilha/'+g.id+'/'+b[0];ctx.b=b;vm.runInContext('buTemaBind(b)',ctx);return nodes;};
(async()=>{
 const g=catalog[0],b=g.blocos.find(b=>b[0]==='cf18');let n=mount(g,b);assert.equal(requests.length,0);
 await n['#bu-tematica-start'].onclick();assert.equal(launches.at(-1).meta.blockStart,2);assert.equal(requests.length,1);
 n['#bu-basic-board-slot'].events['bu-block-lesson-progress']({detail:{id:'cf18-tematica',next:3}});assert.equal(state.cf18.aulaTematicaV2.next,3);
 await n['#bu-tematica-restart'].onclick();assert.equal(state.cf18.aulaTematicaV2.next,0);assert(state.cf18.lido&&state.cf18.artigosLidos['art-18']);assert.equal(requests.length,1);
 const old=n;for(const g of catalog)for(const b of g.blocos){n=mount(g,b);const before=requests.length;assert(n['#bu-tematica-start'].onclick);assert.equal(requests.length,before);await n['#bu-tematica-board'].onclick();assert.equal(requests.length,before+1);assert(requests.at(-1).includes('/'+b[0]+'.json'));assert.equal(launches.at(-1).start,false);assert(launches.at(-1).meta.blockThemes.length>0);}
 old['#bu-basic-board-slot'].events['bu-block-lesson-progress']({detail:{id:'cf18-tematica',next:1}});assert.equal(state.cf18.aulaTematicaV2.next,0);
 console.log('OK: 50 blocos; lazy loading; retomada e reinício; preservação do histórico; lousa sem voz; evento antigo ignorado.');
})().catch(e=>{console.error(e);process.exitCode=1});

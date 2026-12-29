// Teste sem rede. Usa os mesmos recortes e a função de avanço do player.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const html=read('index.html');
const {videos}=JSON.parse(read('dados/videos.json'));
const ctx=vm.createContext({esc:s=>s});
const between=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
vm.runInContext(between('function buVideoResumeLabel','function buVideoFlushActive')+
 between('const BU_VIDEO_TEORIA=','function buMountVideoPlayer')+'this.map=BU_VIDEO_TEORIA;',ctx);
const ids=videos.filter(v=>v.professor==='Rafael Barbosa').map(v=>v.id);
assert.equal(ctx.buTheoryHTML(null),'');
assert.equal(ctx.buTheoryHTML({id:'sem-trechos'}),'');
let total=0;
for(const id of ids){
 const cuts=ctx.map[id];assert.ok(cuts?.length,id);
 const panel=ctx.buTheoryHTML({id});
 assert.equal((panel.match(/class="bu-theory-link"/g)||[]).length,cuts.length);
 let t=0,paused=0,finished=0,state=1,seeks=[];
 const player={getCurrentTime:()=>t,getPlayerState:()=>state,seekTo:s=>{seeks.push(s);t=s},pauseVideo:()=>paused++};
 const tick=ctx.buTheoryWatch(player,cuts,()=>{},()=>finished++);
 let end=0;
 for(const [a,b,title] of cuts){
  assert.ok(Number.isInteger(a)&&Number.isInteger(b)&&end<=a&&a<b&&title);
  t=end;state=2;tick();assert.equal(t,end);state=1;tick();assert.equal(t,a);
  t=b-0.1;tick();assert.equal(t,b-0.1);assert.equal(paused,0);
  end=b;total++;
 }
 t=end;tick();assert.equal(paused,1);assert.equal(finished,1);
 assert.equal(seeks.length,cuts.filter(([a],i)=>a>(cuts[i-1]?.[1]||0)).length);
}
const podc=ctx.map.DP01U65Gntk;
let jumped;
ctx.buTheoryWatch({getPlayerState:()=>1,getCurrentTime:()=>0,seekTo:s=>jumped=s},podc,()=>{},()=>{},3)();
assert.equal(jumped,podc[3][0]);
assert.equal(podc[ctx.buTheoryIndex(podc,40*60+30)][0],46*60+5);
assert.equal(podc[ctx.buTheoryIndex(podc,53*60+30)][0],61*60+49);
assert.match(html,/player\+\x27<div class="bu-video-notes">\x27\+buTheoryHTML\(yt\)/);
assert.match(html,/playVideo\(false,Number\(btn.dataset.theoryIndex\)\)/);
console.log('OK:',ids.length,'vídeos,',total,'trechos, avanço, pausa, horários e player normal.');

ctx.buVideoResumeRead=()=>null;
vm.runInContext(between('function buVideoSpeedBar','function buSetVideoPanel'),ctx);
assert.doesNotMatch(ctx.buVideoSpeedBar(true,{id:'sem-trechos'}),/bu-theory-next/);
for(const id of ids){
 const controls=ctx.buVideoSpeedBar(true,{id});
 assert.match(controls,/data-seek-step="10"/);
 assert.match(controls,/class="bu-theory-next" aria-label="Próxima teoria"/);
 const cuts=ctx.map[id];
 let now=0,target=null,plays=0;
 const p={getCurrentTime:()=>now,seekTo:(s,allow)=>{assert.equal(allow,true);target=s},playVideo:()=>plays++};
 const check=(at,next)=>{
  now=at;target=null;plays=0;
  assert.equal(ctx.buJumpToNextTheory(p,cuts),next??null);
  assert.equal(target,next?.[0]??null);assert.equal(plays,next?1:0);
 };
 for(const [i,cut] of cuts.entries()){
  const [start,end]=cut;
  if(start>0)check(start-0.5,cut);
  check(start,cuts[i+1]);check((start+end)/2,cuts[i+1]);
  if(end<cuts[i+1]?.[0])check(end,cuts[i+1]);
 }
 check(cuts.at(-1)[1]+1,null);
}
console.log('OK: Próxima teoria antes, dentro e entre trechos, sem reiniciar após o último.');

// O fim é exclusivo, inclusive quando duas etapas são consecutivas.
for(const id of ids){
 const cuts=ctx.map[id],panel=ctx.buTheoryHTML({id});
 assert.match(panel,/<details open><summary>Etapas da teoria/);
 assert.match(panel,/class="bu-theory-clock"/);
 let prev=0;
 for(const [i,[a,b,title]] of cuts.entries()){
  const range=ctx.buVideoResumeLabel(a)+' – '+ctx.buVideoResumeLabel(b);
  assert.ok(panel.includes((i+1)+'. '+range));
  if(a>prev){
   const gap=ctx.buTheoryPosition(cuts,prev);
   assert.equal(gap.current,-1);
   assert.equal(gap.step,'Próxima '+(i+1)+'/'+cuts.length);
   assert.equal(gap.range,range);
  }
  for(const t of [a,b-0.1]){
   const pos=ctx.buTheoryPosition(cuts,t);
   assert.equal(pos.current,i);
   assert.equal(pos.title,title);
   assert.equal(pos.range,range);
   assert.equal(pos.step,'Etapa '+(i+1)+'/'+cuts.length);
  }
  prev=b;
 }
 assert.equal(ctx.buTheoryPosition(cuts,prev).step,'Fim da teoria');
}
const fields={},links=Array.from(podc,()=>({
 setAttribute(key,value){this[key]=value},removeAttribute(key){delete this[key]}
}));
const clock={querySelector:key=>fields[key]={textContent:''}};
const show=ctx.buTheoryClock({querySelector:key=>key==='.bu-theory-clock'?clock:null,querySelectorAll:()=>links},podc);
for(const [t,index] of [[3300,-1],[3709,4],[3750,4],[4105,5],[976,0],[977,1],[2800,3],[7265,-1]]){
 show(t);
 assert.equal(fields.b.textContent,ctx.buVideoResumeLabel(t));
 assert.deepEqual(links.flatMap((link,i)=>link['aria-current']==='time'?[i]:[]),index<0?[]:[index]);
 if(t===3300||t===3750)assert.equal(fields['[data-theory-range]'].textContent,'1:01:49 – 1:08:25');
}
console.log('OK: relógio, destaque, etapas consecutivas, intervalos, retorno e fim.');


// Cronômetro lateral: porcentagem, tempo que falta na velocidade atual e contagem 3-2-1.
for(const id of ids){
 const cuts=ctx.map[id];
 for(const [i,[a,b]] of cuts.entries()){
  const at=(t,v=1)=>ctx.buTheorySideState(cuts,t,v),last=i===cuts.length-1;
  assert.deepEqual([at(a).i,at(a).pct,at(a).left,at(a).start,at(a).end],[i,0,b-a,a,b]);
  assert.equal(Math.round(at((a+b)/2).pct),50);
  assert.equal(at(a,2).left,Math.ceil((b-a)/2));
  if(b-a>8)assert.deepEqual([3.5,2.5,1.5,.5].map(x=>at(b-x).count),last?[0,0,0,0]:[0,3,2,1]);
  if(b-a>8&&!last)assert.equal(at(b-4,2).count,2);
 }
 assert.equal(ctx.buTheorySideState(cuts,cuts.at(-1)[1]),null);
}
console.log('OK: cronômetro lateral, velocidade e contagem 3-2-1 em todos os trechos, sem contagem no último.');

// Abertura: sempre no Só teoria, de onde parou; intervalo vai para a próxima etapa; teoria encerrada recomeça.
for(const id of ids){
 const cuts=ctx.map[id],em=t=>{const v=ctx.buTheoryResume(cuts,t);return [v.index,v.start]};
 assert.deepEqual(em(undefined),[0,cuts[0][0]]);
 assert.deepEqual(em(cuts.at(-1)[1]+5),[0,cuts[0][0]]);
 for(const [i,[a,b]] of cuts.entries()){
  assert.deepEqual(em(a+3),[i,a+3]);
  if(cuts[i+1]&&cuts[i+1][0]>b)assert.deepEqual(em(b),[i+1,cuts[i+1][0]]);
 }
}
assert.match(html,/true,false,BU_VIDEO_TEORIA\[yt\.id\]\?0:null\)/);
console.log('OK: abre no Só teoria e retoma de onde parou.');

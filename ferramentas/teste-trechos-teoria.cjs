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
assert.equal(podc[ctx.buTheoryIndex(podc,40*60+30)][0],61*60+49);
assert.match(html,/player\+buTheoryHTML\(yt\)/);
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

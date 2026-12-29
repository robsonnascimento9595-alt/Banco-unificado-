/* Confere os dados do caderno digital, sem rede: horários iguais aos do player, ids e honestidade do conteúdo. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'),html=read('index.html');
const ctx=vm.createContext({window:{},document:{addEventListener(){}}});ctx.window.addEventListener=()=>{};
const a=html.indexOf('const BU_VIDEO_TEORIA=');
vm.runInContext(html.slice(a,html.indexOf('function buTheoryIndex',a))+';this.map=BU_VIDEO_TEORIA;',ctx);
vm.runInContext(read('dados/cadernos-video/podc.js'),ctx);vm.runInContext(read('caderno-video.js'),ctx);
const {aulas}=ctx.window.BU_CADERNOS_VIDEO,api=ctx.window.BUCadernoVideoInit({P:'bu3-'}),ids=new Set();let n=0;
for(const [yt,aula] of Object.entries(aulas)){
 assert.equal(JSON.stringify(aula.secoes.map(s=>[s.i,s.f,s.t])),JSON.stringify(ctx.map[yt]),yt+': horários diferentes do player');
 for(const [k,s] of aula.secoes.entries()){n++;
  for(const id of [s.id,...(s.b||[]).map(b=>b.id),...(s.theo||[]).map(b=>b.id),...(s.resumo||[]).map(b=>b.id),...(s.lousa||[]).map(b=>b.id),...(s.lousaComplemento||[]).map(b=>b.id)]){assert(!ids.has(id),'id repetido: '+id);ids.add(id)}
  assert(['pendente','conferido'].includes(s.st));
  if(yt==='9KrLsj8eM-A'){
   assert(aula.pilotoLousa&&s.lousa?.length>=3&&s.lousa.every(b=>b.r&&b.html?.includes('bu-lousa-card')),s.id+': lousa incompleta');
   assert(s.lousaComplemento?.length,s.id+': complemento separado ausente');
  }else{assert(!aula.pilotoLousa&&!s.lousa,s.id+': piloto vazou para outro vídeo');assert(s.resumo?.length&&s.resumo.every(b=>b.r&&b.html?.length>50),s.id+': resumo próprio ausente');}
  if(s.st==='pendente')assert(!s.b?.length,s.id+': pendente não pode ter conteúdo do professor');else assert(s.b?.length&&s.fonte,s.id+': falta origem');
  if(s.visto!==undefined)assert(s.visto>=s.i&&s.visto<s.f);
  assert.equal(api._secaoEm(aula,s.i),k);assert.equal(api._secaoEm(aula,s.f-.1),k);
  if(aula.secoes[k+1]?.i!==s.f)assert.equal(api._secaoEm(aula,s.f),-1);
 }}
for(const f of ['caderno-video.js?v=','caderno-video.css?v=','dados/cadernos-video/podc.js?v=']){const v=html.match(new RegExp(f.replace(/[.?]/g,'\\$&')+'(\\d+)'))[1];assert(read('lei-offline.js').includes("'"+f+v+"'"),f)}
const piloto=aulas['9KrLsj8eM-A'];assert.equal(piloto.secoes.length,7);assert.equal(api._secaoEm(piloto,1*3600+24*60+7),4);
assert.deepEqual(Array.from(piloto.secoes.slice(-2).map(s=>s.id)),['p2-identidade','p2-diagnostico']);
assert.match(read('caderno-video.js'),/L\.a\.pilotoLousa\)&&L\.seguir/);
console.log('OK:',Object.keys(aulas).length,'aulas,',n,'trechos; apenas um vídeo recebeu sete lousas.');


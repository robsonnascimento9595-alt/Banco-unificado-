const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),index=read('index.html'),voice=read('teste-voz-professor.html'),prof=read('professor-lei.js');
const catalog=vm.runInNewContext(index.slice(index.indexOf('const BU_TRILHA='),index.indexOf('/* Prioridade DPE-AM:'))+'\nBU_TRILHA');
const blocks=catalog.flatMap(g=>g.blocos),calls=[],events=[],statuses=[];
const ctx=vm.createContext({law:null,location:{origin:'local'},window:{parent:{postMessage:e=>events.push(e)}},studentHasFloor:()=>false,sendLesson:(s,p)=>calls.push(p),status:t=>statuses.push(t),console});
vm.runInContext(voice.slice(voice.indexOf('function normalizeFlow'),voice.indexOf('function normalizeFlow')+voice.slice(voice.indexOf('function normalizeFlow')).indexOf('\n')),ctx);
vm.runInContext(voice.slice(voice.indexOf('function blockThemePrompt'),voice.indexOf('window.professorResponderFCC')),ctx);
vm.runInContext('function parseLawTeachingProfile(){return null};'+voice.slice(voice.indexOf('function parseContext'),voice.indexOf('function showContext')),ctx);
const stage=()=>vm.runInContext('boardLessonStage(s)',ctx);
const drain=(text,heardAudio=true)=>{Object.assign(stage(),{closed:true,text,heardAudio});vm.runInContext('boardStageDrained(s)',ctx);};
let count=0,largest=0;
for(const b of blocks){
 const m=JSON.parse(read('dados/aulas-tematicas/'+b[0]+'.json'));
 const themes=m.themes.map(t=>({title:t.title,focus:t.focus,evidence:'Dados do acervo',text:t.devices.map(d=>d.ref+'\n'+d.linhas.join('\n')).join('\n')||t.focus,trap:t.trap}));
 assert(themes.length&&themes.every(t=>t.text.length>10&&t.text.length<=45000));assert(JSON.stringify(themes).length<=190000);
 largest=Math.max(largest,JSON.stringify(themes).length);count+=themes.length;
 ctx.law={kind:'aula',key:'aula:'+b[0]+'-tematica',lessonRun:17,blockThemes:themes,blockStart:0,texto:'Edição de prova'};
 ctx.meta={...ctx.law,norma:m.subject,artigo:m.title,board:m.subject==='Língua Portuguesa'?'Português':m.subject};const parsed=vm.runInContext('parseContext(meta)',ctx);assert.equal(parsed.blockThemes.length,themes.length);assert(parsed.board);
 ctx.s={nodes:new Set(),ready:true};events.length=0;
 assert.match(vm.runInContext('blockThemePrompt(law,0)',ctx),/pergunta intuitiva/);
 drain('Concluí este tema.',false);assert.equal(events.length,0);
 drain('Concluí este tema. Ainda falta explicar uma exceção.');assert.equal(events.length,0);
 ctx.s={nodes:new Set(),ready:true};
 for(let i=0;i<themes.length;i++){drain('Resumo do tema. Concluí este tema.');assert.equal(events.at(-1).next,i+1);assert.equal(events.at(-1).lessonRun,17);}
 assert.equal(stage().phase,'done');assert.equal(events.length,themes.length);
 ctx.law.blockStart=themes.length-1;ctx.s={nodes:new Set(),ready:true};assert.equal(stage().blockIndex,themes.length-1);
 drain('Concluí este tema.');assert.equal(events.at(-1).next,themes.length);
}
const pilot=JSON.parse(read('dados/aulas-tematicas/cf18.json'));
assert.equal(pilot.themes.length,5);
assert.deepEqual([...new Set(pilot.themes.flatMap(t=>t.devices.map(d=>Number(d.id.split('-')[1]))))],Array.from({length:16},(_,i)=>18+i));
assert(index.includes("return {r:base,block:b[0],titulo,sub:'Aula temática única"));assert(index.includes('buTemaDispose();'));assert(prof.includes('bu-block-lesson-progress'));
console.log('OK: '+blocks.length+' blocos, '+count+' temas, voz simulada avança só após fechamento e áudio, retomada no último tema, maior contexto '+largest+' caracteres.');

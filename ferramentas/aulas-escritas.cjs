/* Valida as aulas escritas e gera dados/aulas-escritas/indice.js (tempo de leitura calculado do texto, ritmo de estudo, 130 palavras/min). */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),dir=path.join(root,'dados/aulas-escritas');
const cat=JSON.parse(fs.readFileSync(dir+'/catalogo.json','utf8')),banco=JSON.parse(fs.readFileSync(root+'/dados/banco.json','utf8')),videos=JSON.parse(fs.readFileSync(root+'/dados/videos.json','utf8'));
const q=new Map(banco.questoes.map(x=>[x.id,x])),prova=new Map((Array.isArray(banco.provas)?banco.provas:Object.values(banco.provas)).map(p=>[p.id,p])),itens=new Set(videos.trilhas.principal.grupos.flatMap(g=>g.items.map(i=>i.id)));
const erros=[],seen=new Set();let soma=0;
const aulas=cat.aulas.sort((a,b)=>a.ordem-b.ordem||a.etapa-b.etapa).map(a=>{
 const md=fs.readFileSync(dir+'/'+a.id+'.md','utf8'),secs=md.split(/^## /m).slice(1),e=m=>erros.push(a.id+': '+m);
 if(!itens.has(a.id))e('não existe na trilha de videos.json');
 if(!/^# /.test(md))e('falta o título #');
 for(const t of ['Introdução','Resumo para revisão rápida','Conclusão'])if(!secs.some(s=>s.startsWith(t)))e('falta a seção '+t);
 for(const s of secs){const t=s.split('\n')[0];if(!/^!s /m.test(s)||!/^!l /m.test(s))e('sem explicação simples/leigo em '+t);
  const L=s.split('\n'),tema=!/^(Introdução|Resumo para revisão rápida|Conclusão)/.test(t),p=L.filter(l=>l.startsWith('!p '));
  if(tema&&(p.length!==1||!/^!p (alta|media|baixa)$/.test(p[0])))e('falta prioridade válida em '+t);
  if(p.length>1)e('prioridade duplicada em '+t);
  L.forEach((l,i)=>{if(l==='!m'&&(!L[i+1]||/^(#|!|>ex |>fcc |>comp |>nc )/.test(L[i+1])))e('memorização sem trecho válido em '+t)});
  L.forEach((l,i)=>{if(l[0]==='|'&&(L[i-1]||'')[0]==='|'&&l.split('|').length!==L[i-1].split('|').length)e('tabela torta em '+t+': '+l.slice(0,60));if((l.match(/\*\*/g)||[]).length%2)e('negrito aberto: '+l.slice(0,60));if(/^>(?!(ex|fcc|peg|mnem|comp|lei|dout|nc) )/.test(l))e('caixa desconhecida: '+l.slice(0,40))})}
 for(const k of ['>ex ','>peg ','>mnem ',...(a.questoes.length?['>fcc ']:['>nc '])])if(!md.includes(k))e('falta caixa '+k);
 const questoes=a.questoes.map(x=>x.startsWith('fcc-')?x:'fcc-'+x);
 for(const id of questoes){const x=q.get(id);if(!x)e('questão inexistente '+id);else{if(x.anulada)e('questão anulada '+id);if(prova.get(x.prova)?.banca!=='FCC')e('não é FCC '+id);if(x.origem==='autoral')e('autoral '+id)}if(seen.has(id))e('questão repetida em outra aula '+id);seen.add(id)}
 for(const m of a.materiais)if(!/^https:\/\//.test(m.u))e('link inválido '+m.u);
 const palavras=md.replace(/^!p (alta|media|baixa)$|^!m$/gm,'').replace(/[|#>*!-]/g,' ').split(/\s+/).filter(Boolean).length;soma+=palavras;
 return {...a,questoes,palavras,secoes:secs.length,min:Math.max(5,Math.ceil(palavras/130/5)*5)};
});
if(erros.length){console.error(erros.join('\n'));process.exit(1)}
fs.writeFileSync(dir+'/indice.js','/* Gerado por ferramentas/aulas-escritas.cjs. Edite catalogo.json. */\nwindow.BU_AULAS_ESCRITAS='+JSON.stringify({versao:cat.versao||1,corte:'2026-10-30',aulas})+';\n');
console.log('OK: '+aulas.length+' aulas, '+soma+' palavras, '+seen.size+' questões vinculadas; '+aulas.map(a=>a.id+' '+a.min+'min/'+a.questoes.length+'q').join(', '));

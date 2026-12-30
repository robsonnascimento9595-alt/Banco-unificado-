/* Gera dados/simulados/<id>.js, caderno cego e gabarito a partir de ferramentas/lotes/<id>.txt.
   Valida formato, destaque do erro, letras e comprimento. Não certifica conteúdo jurídico. */
const fs=require('fs'),path=require('path'),raiz=path.join(__dirname,'..');
const LOTES=require('./lotes/lotes.json');
const URL_FONTE={cf:'https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm',lc80:'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp80.htm',l1762:'https://sapl.al.am.leg.br/norma/6213',lc01:'https://sapl.al.am.leg.br/norma/796',l4077:'https://sapl.al.am.leg.br/norma/8531',ceam:'https://sapl.al.am.leg.br/norma/10048',ec45:'https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc45.htm',ec80:'https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc80.htm',l4320:'https://www.planalto.gov.br/ccivil_03/leis/l4320.htm',l13146:'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13146.htm',l12288:'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2010/lei/l12288.htm',cpc:'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm',l14133:'https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14133.htm',l8987:'https://www.planalto.gov.br/ccivil_03/leis/l8987cons.htm',l11079:'https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2004/lei/l11079.htm',l9784:'https://www.planalto.gov.br/ccivil_03/leis/l9784.htm',l8429:'https://www.planalto.gov.br/ccivil_03/leis/l8429.htm',stfado26:'https://legis.senado.leg.br/norma/31162585',stfadi4275:'https://portal.stf.jus.br/hotsites/escrevendodireitos/painel3.html'};
const MAT=b=>/^g/.test(b)?['Administração','especificas']:/^cf/.test(b)?['Direito Constitucional','especificas']:/^ad/.test(b)?['Direito Administrativo','especificas']:/^inst/.test(b)?['Legislação da Defensoria','basicas']:/^j/.test(b)?['Conhecimentos Jurídicos e Institucionais','basicas']:['Língua Portuguesa','basicas'];
const SELO='Questão inédita — IA — padrão FCC — direcionada à DPE-AM 2027';
const letra=k=>'ABCDE'[k],cap=t=>t[0].toUpperCase()+t.slice(1),plano=t=>t.replace(/<br>/g,'\n').replace(/<[^>]+>/g,'');
function ler(id,cfg){
 const erros=[],qs=fs.readFileSync(path.join(__dirname,'lotes',id+'.txt'),'utf8').split(/^# /m).slice(1).map((bloco,i)=>{
  const [cab,...linhas]=bloco.trim().split('\n'),[b,t,prioridade,dif]=cab.split('|').map(s=>s.trim()),[m,grupo]=MAT(b);
  const q={id:'dpe27-'+cfg.prefixo+'-claude-'+String(i+1).padStart(3,'0'),num:i+1,prova:'',origem:'autoral',autoria:'Claude',ano:2026,prova_alvo:'DPE-AM 2027',identificacao:SELO,m,t,bloco:b,grupo,prioridade,dificuldade:dif+' (estimada)',e:'',o:[],a:-1,x:[],err:[]};
  let L='',F='',T='';
  for(const l of linhas){
   if(l.startsWith('E: '))q.e=l.slice(3);else if(l.startsWith('X: '))q.txt='dpe27-'+cfg.prefixo+'-'+l.slice(3);else if(l.startsWith('L: '))L=l.slice(3);else if(l.startsWith('F: '))F=l.slice(3);else if(l.startsWith('T: '))T=l.slice(3);else if(l.startsWith('S: '))q.s=l.slice(3);
   else if(/^[+-] /.test(l)){const p=l.slice(2).split(' || ');q.o.push(p[0]);if(l[0]==='+'){q.a=q.o.length-1;q.err.push('');q.x.push('Correta: '+p[1])}else{q.err.push(p[1]);q.x.push('Errada: '+p[2])}}
   else if(l.trim()&&l!=='O')erros.push(q.id+' linha estranha: '+l);
  }
  const url=F?F.split(',').map(f=>URL_FONTE[f.trim()]||erros.push(q.id+' fonte '+f)):[];
  q.r=T+'\nFundamento: '+L;q.fundamentacao_legal=L;q.fontes_de_revisao=url;q.status_legislativo=F?'atualizada':'nao_se_aplica';q.corte_legislativo='2026-10-30';q.data_ultima_revisao=cfg.data;
  const rev=cfg.revisao,ok=rev&&!(rev.pendentes||[]).includes(q.id);
  if(rev&&!(rev.revisor&&rev.data&&rev.parecer&&fs.existsSync(path.join(raiz,rev.parecer))))erros.push(q.id+' revisão sem revisor, data ou arquivo de parecer');
  q.revisao_cruzada=ok?{status:'aprovada',revisor:rev.revisor,data:rev.data,parecer:rev.parecer}:{status:'pendente',revisor:'ChatGPT'};if(cfg.conferencia)q.conferencia_interna=cfg.conferencia;
  q.historico_revisoes=[{data:cfg.data,autor:'Claude',campos:['e','o','a','x','err','s'],resumo:'Elaboração autoral no padrão FCC para a DPE-AM. Revisão cruzada do ChatGPT pendente.'}];
  if(q.o.length!==5||new Set(q.o).size!==5||q.a<0||!q.e||!q.s||!L||!T||!/^P[1-4]$/.test(prioridade))erros.push(q.id+' incompleta');
  q.err.forEach((e,k)=>{if(k!==q.a&&!(e&&q.o[k]?.includes(e)))erros.push(q.id+letra(k)+' destaque: '+e)});
  return q;
 });
 const arqT=path.join(__dirname,'lotes',id+'.textos.json'),textos=fs.existsSync(arqT)?Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(arqT,'utf8'))).map(([k,v])=>['dpe27-'+cfg.prefixo+'-'+k,v])):{};
 for(const q of qs)if(q.txt&&!textos[q.txt])erros.push(q.id+' texto '+q.txt);
 // Vincula a revisão real à redação final, inclusive ao texto de apoio, conforme o protocolo incremental.
 if(cfg.revisao){
  const {fingerprint}=require('./auditoria-incremental.cjs');
  for(const q of qs)if(q.revisao_cruzada.status==='aprovada'){
   q.revisao_cruzada.responsavel_redacao=q.autoria;
   q.revisao_cruzada.hash_conteudo=fingerprint({q,texto:q.txt?textos[q.txt]:null});
   q.data_ultima_revisao=cfg.revisao.data;
   q.historico_revisoes.push({data:cfg.revisao.data,autor:cfg.revisao.revisor,campos:['revisao_cruzada'],resumo:'Revisão cruzada documentada por ID e hash; consultar '+cfg.revisao.parecer+'.'});
  }
 }

 let maior=0;const letras=[0,0,0,0,0],longas=[];
 for(const q of qs){letras[q.a]++;const c=q.o[q.a].length,out=Math.max(...q.o.filter((_,k)=>k!==q.a).map(o=>o.length));if(c>=out){maior++;longas.push(q.num)}if(c>=out*1.08)erros.push(q.id+' correta longa '+c+' x '+out)}
 return {qs,erros,letras,maior,longas,textos};
}
module.exports={ler,LOTES};
if(require.main===module)for(const id of process.argv.slice(2).length?process.argv.slice(2):Object.keys(LOTES)){
 const cfg=LOTES[id],{qs,erros,letras,maior,longas,textos}=ler(id,cfg);
 console.log(id,qs.length,'questões · letras',letras.join('/'),'· correta mais longa ou empatada',maior,longas.join());
 if(maior/qs.length>.2)erros.push('mais de 20% de corretas longas');
 if(erros.length){console.log(erros.join('\n'));process.exitCode=1;continue}
 const reais=cfg.reais||{},nomes=cfg.temas,blocos=Object.keys(nomes);
 if(qs.some(q=>!nomes[q.bloco]))throw Error('bloco sem tema em '+id);
 const d={id,titulo:cfg.titulo,criado:cfg.data,autoria:'Claude',origem:'autoral',corte_legislativo:'2026-10-30',status:qs.every(q=>q.revisao_cruzada.status==='aprovada')?'validado':'em_revisao_cruzada',auditoria:cfg.revisao?{revisor:cfg.revisao.revisor,data:cfg.revisao.data,parecer:cfg.revisao.parecer,status:(cfg.revisao.pendentes||[]).length?'parcial':'aprovada'}:{revisor:'ChatGPT',status:'pendente'},textos,ordem:blocos.map(b=>({tema:nomes[b]||b,ids:[...(reais[b]||[]),...qs.filter(q=>q.bloco===b).map(q=>q.id)]})),questoes:qs};
 fs.writeFileSync(path.join(raiz,'dados/simulados',id+'.js'),'window.'+cfg.dado+'='+JSON.stringify(d,null,1)+';\n');
 const dir=path.join(raiz,'auditoria/simulados',id);fs.mkdirSync(dir,{recursive:true});
 const cab='# '+cfg.titulo+'\n\n'+SELO+'. Autoria: Claude. Corte legislativo: 30/10/2026. Não é questão oficial da FCC.\n\n';
 fs.writeFileSync(path.join(dir,'CADERNO-CEGO.md'),cab+'Resolva antes de abrir o gabarito. Registre a resposta por ID.\n\n'+Object.values(textos).map(t=>'## '+t.cab+'\n\n'+t.t+'\n\n').join('')+qs.map(q=>'**'+q.num+'.** `'+q.id+'` · '+q.m+(q.txt?' · '+textos[q.txt].cab.split(' — ')[0]:'')+'\n\n'+plano(q.e)+'\n\n'+q.o.map((o,k)=>'('+letra(k)+') '+o).join('\n')).join('\n\n')+'\n');
 fs.writeFileSync(path.join(dir,'GABARITO-COMENTADO.md'),cab+qs.map(q=>'**'+q.num+'. '+letra(q.a)+'** — `'+q.id+'` · '+q.t+' · '+q.prioridade+' · '+q.dificuldade+'\n\n'+q.x.map((x,k)=>'- ('+letra(k)+') '+x).join('\n')+'\n\n'+q.r+(q.fontes_de_revisao.length?'\nFontes: '+q.fontes_de_revisao.join(' · '):'')).join('\n\n')+'\n');
}

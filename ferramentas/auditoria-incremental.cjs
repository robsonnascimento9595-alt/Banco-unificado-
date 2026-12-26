/* Auditoria incremental de questões. Sem rede, sem reescrever dados, sem executar os JS dos cadernos.
 * O hash liga um parecer à redação; não comprova autoria nem correção jurídica. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const L = 'ABCDE';
const OK_LEI = new Set(['atualizada','nao_se_aplica']);
const STATUS_LEI = new Set([...OK_LEI,'desatualizada','alterada_por_lei','pendente_revisao']);
const META = new Set(['historico_revisoes','data_ultima_revisao','status_legislativo','revisao_cruzada','seg','pg','ocr']);
const canonical = x => Array.isArray(x) ? x.map(canonical) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map(k => [k,canonical(x[k])])) : x;
const same = (a,b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
const hash = x => crypto.createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
const normal = s => String(s ?? '').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();
const material = (q,texto) => ({questao:Object.fromEntries(Object.entries(q).filter(([k])=>!META.has(k))),texto:texto ? {cab:texto.cab,t:texto.t} : null});
const signature = r => hash([normal(r.q.e),Array.isArray(r.q.o)?r.q.o.map(normal).sort():null,normal(r.texto?.cab),normal(r.texto?.t)]);
const fingerprint = r => hash(material(r.q,r.texto));
const isPath = f => f==='dados/banco.json' || /^dados\/simulados\/[^/]+\.js$/.test(f);
const isLaw = f => /^dados\/fontes\//.test(f) || f==='dados/lei-seca.json' || f==='ferramentas/fontes.json';
function parse(file,body) {
  if (file==='dados/banco.json') return JSON.parse(body);
  // Somente atribuição a window.<chave> de JSON; nenhum eval/vm de dados externos.
  const m=body.match(/^\s*(?:(?:\/\*[\s\S]*?\*\/|\/\/[^\n]*\n)\s*)*window\.[A-Za-z0-9_$]+\s*=\s*([\s\S]+?);?\s*$/);
  if (!m) throw Error('Formato de caderno não reconhecido: '+file);
  return JSON.parse(m[1].replace(/;\s*$/,''));
}
function collect(files) {
  const registros=[], lotes=new Map();
  for (const [arquivo,body] of files) {
    if (!isPath(arquivo)) continue;
    const d=parse(arquivo,body), autoral=arquivo!=='dados/banco.json';
    if (!Array.isArray(d.questoes)) throw Error('Sem questões: '+arquivo);
    lotes.set(arquivo,{d,autoral});
    for (const q of d.questoes) registros.push({q,arquivo,autoral,disponivel:autoral?d.status==='validado':OK_LEI.has(q.status_legislativo)&&q.a!==null,texto:q.txt?d.textos?.[q.txt]:null});
  }
  return {registros,lotes};
}
function groups(registros,key) {
  const m=new Map();
  for (const r of registros) {const k=key(r); if(!m.has(k))m.set(k,[]);m.get(k).push(r);}
  return m;
}
function triagemLegal(laws,registros,readAfter,readBefore) {
  if(!laws.length)return [];
  const ids=new Set(),manual=[];
  let cfg={fontes:[]};
  try { cfg=JSON.parse(readAfter('ferramentas/fontes.json')||'{"fontes":[]}'); } catch {}
  for(const f of laws) if(f.startsWith('dados/fontes/'))ids.add(path.basename(f).replace(/\.txt$/,'').replace(/^ls-/,''));
  if(laws.includes('dados/lei-seca.json')){
    try{
      const a=JSON.parse(readBefore('dados/lei-seca.json')),b=JSON.parse(readAfter('dados/lei-seca.json'));
      if(a.corte!==b.corte)manual.push('Corte do edital mudou: todos os fundamentos normativos exigem triagem.');
      const snapshot=n=>({prova:(n?.prova||[]).map(i=>({id:i.id,texto:i.texto,status:i.status})),fonte:n?.fonte});
      for(const id of new Set([...(a.normas||[]),...(b.normas||[])].map(n=>n.id)))
        if(!same(snapshot(a.normas.find(n=>n.id===id)),snapshot(b.normas.find(n=>n.id===id))))ids.add(id);
    }catch{manual.push('Não foi possível comparar o texto de corte de lei-seca.json; triagem manual obrigatória.');}
  }
  if(laws.includes('ferramentas/fontes.json'))manual.push('Cadastro de fontes alterado: conferir se mudou uma norma ou apenas configuração.');
  const fallback={lc01:'LC.?AM.{0,12}0?1/1990|LC Estadual.{0,12}0?1/1990|Complementar.{0,12}0?1/1990',l4077:'4[.]?077/2014',l1762:'1[.]?762/1986',ceam:'Constitui[çc][ãa]o (do (Estado do )?Amazonas|Estadual)|CE.?AM',cf:'\\bCF\\b|Constitui[çc][ãa]o Federal|\\bADCT\\b',lc80:'LC\\s*(Federal\\s*)?80|Complementar\\s*(n[ºo°.]\\s*)?80',l14133:'14[.]?133',dl200:'Decreto-Lei\\s*200|DL\\s*200',ec45:'EC\\s*45/2004',ec80:'EC\\s*80/2014'};
  const groups=[];
  for(const id of ids){
    const fonte=cfg.fontes?.find(f=>f.id===id),pattern=fonte?.busca||fallback[id];
    if(!pattern){groups.push({norma:id,candidatos:[],triagem_manual:true});continue;}
    try{
      const re=new RegExp(pattern,'i'),candidatos=registros.filter(r=>re.test([r.q.fundamentacao_legal,JSON.stringify(r.q.fonte_oficial),JSON.stringify(r.q.fontes_de_revisao),r.q.e].join(' '))).map(r=>({id:r.q.id,arquivo:r.arquivo,status:r.q.status_legislativo}));
      groups.push({norma:id,candidatos,triagem_manual:true});
    }catch{groups.push({norma:id,candidatos:[],triagem_manual:true});}
  }
  return [...groups,...manual.map(msg=>({msg,triagem_manual:true,candidatos:[]}))];
}
function audit(before,after,changedPaths,readReport,readPrevious=()=>null) {
  const a=collect(before),b=collect(after),old=groups(a.registros,r=>r.q.id),now=groups(b.registros,r=>r.q.id);
  const errors=[],warnings=[],items=[],blind=[],commentReview=[],touched=new Set();
  const err=(id,msg)=>errors.push({id,msg}),warn=(id,msg)=>warnings.push({id,msg});
  const laws=changedPaths.filter(isLaw),candidatosLegais=triagemLegal(laws,b.registros,readReport,readPrevious);
  if (laws.length) warn('LEGISLAÇÃO','Fontes alteradas: conferir os dispositivos efetivamente atingidos no corte e cruzar com AUDITORIA.md; este script não conclui vigência nem libera questões.');
  const oldDupl=groups(a.registros,signature);
  for (const [id,refs] of now) if (!id || (refs.length>1 && (old.get(id)?.length!==refs.length || refs.some(r=>changedPaths.includes(r.arquivo))))) err(id||'(sem ID)','ID ausente ou duplicado: '+refs.map(r=>r.arquivo).join(', '));
  for (const [id,refs] of old) if (!now.has(id)) err(id,'ID existente removido. Preservar histórico ou bloquear; remoção exige decisão explícita.');
  for (const r of b.registros) {
    const {q,arquivo,autoral,disponivel}=r,prev=old.get(q.id)?.[0];
    const h=fingerprint(r),oldHash=prev?fingerprint(prev):null;
    const release=disponivel&&!prev?.disponivel,matChanged=h!==oldHash;
    const metaChanged=!!prev&&!same(q,prev.q);
    if (!matChanged&&!metaChanged&&!release) continue;
    touched.add(arquivo);
    const campos=prev?Object.keys({...prev.q,...q}).filter(k=>!same(prev.q[k],q[k])):['nova'];
    if (prev&&!same({cab:prev.texto?.cab,t:prev.texto?.t},{cab:r.texto?.cab,t:r.texto?.t})) campos.push('texto_apoio');
    const onlyComments=!!prev&&matChanged&&campos.every(k=>META.has(k)||['x','err','r','s'].includes(k));
    const kind=!prev?'nova':matChanged?(onlyComments?'comentarios':'conteudo'):release?'liberacao':'metadados';
    items.push({id:q.id,arquivo,kind,campos,hash_conteudo:h,disponivel,estado_legislativo:q.status_legislativo});
    if (['nova','conteudo'].includes(kind)) blind.push(r);
    if (kind==='comentarios') commentReview.push(q.id);
    if (!q.id||!String(q.e??'').trim()) err(q.id,'Enunciado/ID ausente.');
    if (!Array.isArray(q.o)||q.o.length!==5||q.o.some(x=>typeof x!=='string'||!x.trim())||new Set(q.o.map(normal)).size!==5) err(q.id,'Exigir cinco alternativas distintas e preenchidas.');
    if (!(Number.isInteger(q.a)&&q.a>=0&&q.a<5)&&!(q.a===null&&!autoral&&q.anulada===true)) err(q.id,'Gabarito inválido.');
    if (!STATUS_LEI.has(q.status_legislativo)) err(q.id,'Status legislativo inválido.');
    if(prev&&!OK_LEI.has(prev.q.status_legislativo)&&OK_LEI.has(q.status_legislativo)&&(!q.data_ultima_revisao||same(q.historico_revisoes,prev.q.historico_revisoes)||!q.historico_revisoes?.length||(q.status_legislativo==='atualizada'&&!q.fundamentacao_legal)))err(q.id,'Reativação legislativa exige fundamento (quando aplicável), data e nova entrada no histórico.');
    if (q.txt&&!r.texto?.t) err(q.id,'Texto de apoio ausente.');
    if (prev) {
      if (prev.arquivo!==arquivo) err(q.id,'ID transferido de coleção sem revisão.');
      if (q.num!==prev.q.num||q.prova!==prev.q.prova) err(q.id,'Número/prova original alterado.');
      if(!autoral&&(!same(q.seg,prev.q.seg)||q.pg!==prev.q.pg))err(q.id,'Recorte da página original alterado; exige revisão específica autorizada.');
      if (q.gabarito_original!==prev.q.gabarito_original) err(q.id,'Gabarito original alterado.');
      if (q.a!==prev.q.a&&!autoral) err(q.id,'Gabarito do ID oficial alterado; adaptação material exige outro ID.');
      if (q.a!==prev.q.a&&autoral) warn(q.id,'Letra autoral alterada: documentar divergência e revalidar; preservar se possível.');
    }
    if (!autoral&&q.origem==='autoral') err(q.id,'Inédita inserida no banco de questões oficiais.');
    if (!autoral&&!q.adaptacao_legislativa&&/^[A-E]$/.test(q.gabarito_original??'')&&q.a!==null&&L[q.a]!==q.gabarito_original) err(q.id,'Gabarito não coincide com o oficial.');
    if (autoral||q.x!==undefined) {
      if (!Array.isArray(q.x)||q.x.length!==5||q.x.some(x=>typeof x!=='string'||!x.trim())) err(q.id,'Comentários A–E incompletos.');
      else if (q.a!==null&&q.x.some((x,i)=>i!==q.a&&/^\s*Correta\b/i.test(x))) err(q.id,'Comentário chama alternativa errada de correta.');
    } else if (matChanged) warn(q.id,'Questão oficial sem comentários próprios A–E; conferir comentários do app, sem inventar gabarito.');
    if (autoral||q.err!==undefined) {
      if (!Array.isArray(q.err)||q.err.length!==5||(q.a!==null&&q.err[q.a]!=='')) err(q.id,'Destaques err inválidos.');
      else if (q.a!==null&&q.err.some((x,i)=>i!==q.a&&(typeof x!=='string'||!x.trim()||(x!=='*'&&!(typeof q.o?.[i]==='string'&&q.o[i].includes(x)))))) err(q.id,'Destaque não existe na alternativa.');
    }
    if (autoral&&(!q.fundamentacao_legal||!q.s||!q.corte_legislativo||!Array.isArray(q.fontes_de_revisao)||!Array.isArray(q.historico_revisoes)||!q.historico_revisoes.length)) err(q.id,'Inédita sem campos obrigatórios de fundamentação, explicação, corte, fontes ou histórico.');
    if (autoral&&disponivel&&(matChanged||release)) {
      const rev=q.revisao_cruzada||{};
      const report=typeof rev.parecer==='string'&&/^auditoria\/simulados\/[A-Za-z0-9_./-]+\.md$/.test(rev.parecer)&&!rev.parecer.split('/').includes('..')?readReport(rev.parecer):null;
      if (rev.status!=='aprovada'||!rev.revisor||!rev.responsavel_redacao||rev.revisor===rev.responsavel_redacao||rev.hash_conteudo!==h||!report?.includes(q.id)||!report.includes(h)) err(q.id,'Redação nova/alterada liberada sem parecer cruzado independente vinculado ao ID e hash desta versão.');
    }
  }
  for (const [sig,refs] of groups(b.registros,signature)) {
    if (refs.length<2) continue;
    const oldIds=(oldDupl.get(sig)||[]).map(r=>r.q.id).sort(),newIds=refs.map(r=>r.q.id).sort();
    if (!same(oldIds,newIds)) err(newIds.join(', '),'Duplicidade exata de texto/enunciado e alternativas (ordem desconsiderada).');
  }
  for (const [arquivo,{d,autoral}] of b.lotes) {
    if (!autoral||(!changedPaths.includes(arquivo)&&!touched.has(arquivo))) continue;
    if (d.status==='validado') {
      if (!d.auditoria?.revisor||!d.auditoria?.parecer||!d.auditoria?.data) err(arquivo,'Lote validado sem parecer/documentação.');
      for (const q of d.questoes) if (!OK_LEI.has(q.status_legislativo)||q.revisao_cruzada?.status!=='aprovada'||!q.revisao_cruzada?.revisor||!q.revisao_cruzada?.parecer) err(q.id,'Lote validado contém questão legislativa ou revisão cruzada pendente.');
    }
    if (/DPE_AM_2027_|dpe-am-2027-/.test(arquivo)&&d.questoes.length!==60) err(arquivo,'Caderno preditivo DPE-AM exige 60 questões.');
    if (d.questoes.length===60&&/dpe-am-2027-/.test(arquivo)) {
      const counts=[0,0,0,0,0];let longest=0;
      for (const q of d.questoes) if (Number.isInteger(q.a)&&q.a>=0&&q.a<5&&Array.isArray(q.o)&&q.o.length===5&&q.o.every(s=>typeof s==='string')) {
        counts[q.a]++;const len=q.o.map(s=>s.length),other=Math.max(...len.filter((_,i)=>i!==q.a));
        if(len[q.a]>=other)longest++;
        if(len[q.a]>=other*1.08) {
          // Regra nova estrita só para redação alterada, não reabre lote legado.
          if(items.some(i=>i.id===q.id&&['nova','conteudo'].includes(i.kind)))err(q.id,'Correta pelo menos 8% maior que a segunda maior.');
        }
      }
      if(counts.some(n=>n!==12))err(arquivo,'Gabarito deve distribuir 12 de cada letra.');
      if(longest>12)err(arquivo,'Mais de 20% das corretas são as maiores (inclui empates).');
      if(d.questoes.filter(q=>q.grupo==='basicas').length!==20||d.questoes.filter(q=>q.grupo==='especificas').length!==40)err(arquivo,'Matriz DPE-AM exige 20 gerais e 40 específicas.');
    }
  }
  const testes=new Set(['node ferramentas/teste-auditoria-incremental.cjs']);
  const app=changedPaths.includes('index.html')||changedPaths.includes('lei-offline.js');
  const sims=changedPaths.some(f=>f.startsWith('dados/simulados/')||f.startsWith('auditoria/simulados/'));
  if(app||sims){
    for(const f of ['teste-preditivo','teste-preditivo-02','teste-qualidade-preditivo','teste-preditivos-pendentes','teste-diversificacao-preditivos'])testes.add('node ferramentas/'+f+'.cjs');
  }
  if(app||changedPaths.some(f=>f==='dados/banco.json'||isLaw(f)))testes.add('node ferramentas/auditoria.mjs --sem-rede (em cópia descartável: escreve relatório)');
  const resumo={total_base:a.registros.length,total_atual:b.registros.length,novas:items.filter(i=>i.kind==='nova').length,conteudo:items.filter(i=>i.kind==='conteudo').length,comentarios:commentReview.length,liberacao:items.filter(i=>i.kind==='liberacao').length,metadados:items.filter(i=>i.kind==='metadados').length,erros:errors.length,alertas:warnings.length};
  return {resumo,items,errors,warnings,leis_alteradas:laws,candidatos_legais:candidatosLegais,testes:[...testes],blind,commentReview};
}
function caderno(result,base,head) {
  let out='# Revisão cega incremental\n\nBase: '+base+' · versão: '+head+'\n\nSomente novas ou materialmente alteradas. Não abrir gabaritos nem relatório técnico antes de responder.\n';
  for (const {q,texto} of result.blind) {
    out+='\n## '+q.id+'\n\n';
    if(texto)out+=(texto.cab||'Texto de apoio')+'\n\n'+texto.t+'\n\n';
    out+=q.e+'\n\n'+(q.o||[]).map((v,i)=>'('+L[i]+') '+v).join('\n')+'\n';
  }
  return out+(result.blind.length?'':'\nNenhuma questão exige nova resolução cega.\n');
}
function runCLI(argv) {
  function arg(flag,fallback) { const i=argv.indexOf(flag); if(i<0)return fallback; if(!argv[i+1]||argv[i+1].startsWith('--'))throw Error('Valor ausente: '+flag); return argv[i+1]; }
  const baseInput=arg('--base',null),headInput=arg('--head','WORKTREE'),saida=arg('--saida',null);
  if(!baseInput||!saida)throw Error('Uso: node ferramentas/auditoria-incremental.cjs --base <commit validado> [--head <commit|WORKTREE>] --saida <diretório fora do material publicado>');
  const root=execFileSync('git',['rev-parse','--show-toplevel'],{encoding:'utf8'}).trim();
  const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:40*1024*1024});
  const verify=x=>git('rev-parse','--verify','--end-of-options',x+'^{commit}').trim();
  const base=verify(baseInput),head=headInput==='WORKTREE'?'WORKTREE':verify(headInput);
  const tree=x=>git('ls-tree','-r','--name-only','-z',x).split('\0').filter(Boolean);
  const working=()=>[...new Set(git('ls-files','--cached','--others','--exclude-standard','-z').split('\0').filter(Boolean))].filter(p=>fs.existsSync(path.join(root,p))&&fs.statSync(path.join(root,p)).isFile());
  const read=(x,p)=>x==='WORKTREE'?fs.readFileSync(path.join(root,p),'utf8'):git('show',x+':'+p);
  const files=x=>new Map((x==='WORKTREE'?working():tree(x)).filter(isPath).map(p=>[p,read(x,p)]));
  const changed=head==='WORKTREE'?[...new Set([...git('diff','--name-only','-z',base).split('\0'),...git('ls-files','--others','--exclude-standard','-z').split('\0')])].filter(Boolean):git('diff','--name-only','-z',base,head).split('\0').filter(Boolean);
  const result=audit(files(base),files(head),changed,p=>{try{return read(head,p)}catch{return null}},p=>{try{return read(base,p)}catch{return null}});
  const {blind,...rest}=result;
  const dir=path.resolve(root,saida);fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'REVISAO-CEGA.md'),caderno(result,base,head));
  fs.writeFileSync(path.join(dir,'RELATORIO-TECNICO.json'),JSON.stringify({base,head,...rest},null,2)+'\n');
  console.log(JSON.stringify({base,head,...result.resumo,cegas:blind.length,testes:result.testes,saida:dir},null,2));
  for(const e of result.errors)console.error(e.id+': '+e.msg);
  if(result.errors.length)process.exitCode=1;
}
module.exports={audit,caderno,collect,fingerprint};
if(require.main===module){try{runCLI(process.argv.slice(2))}catch(e){console.error(e.message);process.exitCode=1}}

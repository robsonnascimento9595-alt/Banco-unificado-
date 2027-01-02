// Teste do Meu Plano Diário com o catálogo e o acervo do projeto, sem credenciais.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/src=|application\/json/.test(m[1])&&m[2].trim())new vm.Script(m[2]);
const data=JSON.parse(fs.readFileSync(path.join(root,'dados/banco.json'),'utf8'));
const store=new Map([['bu3-vtrilhaDone',{'principal:planejamento':1}],['bu3-trilha-dpe-v1',{cf1:{lido:true}}],['bu3-log',[]],['bu3-st-unrelated',{sent:{q:2}}]]);
const listeners={},window={},ctx=vm.createContext({window,document:{addEventListener:(e,f)=>listeners[e]=f},P:'bu3-',LS:{get:(k,d)=>store.get(k)??d,set:(k,v)=>{store.set(k,structuredClone(v));return true}},QL:data.questoes,QB:Object.fromEntries(data.questoes.map(q=>[q.id,q])),PROVAS:Object.fromEntries(data.provas.map(p=>[p.id,p])),noEscopo:()=>true,canCorrect:q=>q.a!==null&&q.a!==undefined,simOk:q=>q.a!==null&&q.status_legislativo!=='pendente_revisao',buCfFundamental:q=>q.t==='Princípios fundamentais',esc:s=>String(s),srsDue:()=>[],today:()=> '2026-12-28',location:{hash:'#meu-plano-diario'},pageWrap:(a,b,c)=>ctx.page=c,console});
const extract=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
vm.runInContext(extract('const BU_TRILHA=','/* Prioridade DPE-AM:')+'\n'+extract('const BU_CF_QUESTOES_CRUZADAS=','/* Escada:')+'\n'+extract('const BU_CICLO_SEMANAS=','function buCicloLeiRota')+'\n'+extract('function buPilotPool(','function buPilotRoute')+'\n'+extract('function buTheoryLessons(','function buTheoryPractice(')+'\n'+
'function buGuideFind(id){for(const g of BU_TRILHA){const b=g.blocos.find(b=>b[0]===id);if(b)return {g,b}}return null} function buTrilhaBlocos(){return BU_TRILHA.flatMap(g=>g.blocos)} function vidStudyDone(){return LS.get(P+"vtrilhaDone",{})} function buTrilhaLabel(b){return "Arts. "+b[4]+"–"+b[5]} function score(r,s){const st=LS.get(P+"st-"+r,{sent:{},fin:false});const done=s.qs.filter(q=>st.sent[q]!==undefined).length;return {st,n:s.qs.length,done,pct:done?100:0}}',ctx);
// Como no navegador, o arquivo do painel não enxerga os nomes privados do app.
const panel=vm.createContext({window,document:ctx.document,location:ctx.location,console});
vm.runInContext(fs.readFileSync(path.join(root,'plano-diario.js'),'utf8'),panel);
assert.equal(window.BUDaily,undefined);
vm.runInContext('let buGuideQuizEntry; function go(r){this.lastRoute=r} function buGuideOpen(){} function buCicloLeiRota(){} function toast(){} function dlg(){} function closeDlg(){}',ctx);
vm.runInContext(extract('function buDailyPanel(full)','window.BUPosSim=window.BUPosSimInit'),ctx);
assert.match(ctx.buDailyPanel(false),/Meu Plano Diário/);
const api=window.BUDaily,days=api.schedule(),ids=days.filter(d=>d.kind==='study').flatMap(d=>d.ids);
assert.equal(days.length,70);assert.equal(days[0].date,'2026-12-28');assert.equal(days.at(-1).date,'2027-03-07');assert.equal(days.at(-1).kind,'exam');
assert.equal(ids.length,50);assert.equal(new Set(ids).size,50);assert.ok(ids.slice(0,8).every(id=>/^(g|inst)/.test(id)));assert.equal(ids[0],'gpodc');assert.ok(ids.indexOf('adorg')<ids.indexOf('adppp'));assert.ok(ids.indexOf('ptint')<ids.indexOf('cf145'));
const s=api.stages('gpodc');assert.equal(s[0].key,'video-planejamento');assert.equal(s[0].done,true);assert.equal(s[1].key,'theo');
const laws=api.stages('inst4077');assert.equal(laws[0].action,'law');assert.equal(laws[1].key,'theo');
const pick=api.selection('gpodc',true);assert.ok(pick.train.length);assert.ok(pick.fix.length);assert.equal(new Set([...pick.train,...pick.fix]).size,pick.train.length+pick.fix.length);
for(const q of [...pick.train,...pick.fix]){const v=ctx.QB[q];assert.ok(v&&!v.anulada&&!['pendente_revisao','desatualizada','alterada_por_lei'].includes(v.status_legislativo));assert.equal(ctx.PROVAS[v.prova].banca,'FCC')}
for(let i=1;i<=3;i++)assert.ok(api.set('plano-q-gpodc-treino'+i).qs.length<=5);
assert.ok(api.set('plano-q-gpodc-fix').qs.every(q=>!pick.train.includes(q)));assert.equal(api.set('plano-q-inexistente-fix'),null);
const before=JSON.stringify(pick);store.set('bu3-log',pick.train.map(q=>({q})));assert.equal(JSON.stringify(api.selection('gpodc')),before);
assert.match(api.home(),/Meu Plano Diário/);assert.match(api.home(),/Resolver questões/);assert.equal(api.essential(days[0]).id,'gpodc');assert.equal(api.essential(days[0]).hasPractice,true);assert.equal(api.essential(days[0]).done,false);assert.ok(days.filter(d=>d.kind==='study').every(d=>api.essential(d).id===d.ids[0]));assert.match(api.home(),/Ver todas as tarefas/);assert.equal(api.nextStage(days[0]).step.key,'theo');assert.match(html,/bu-daily-legacy/);api.page();assert.match(ctx.page,/Calendário completo/);assert.match(ctx.page,/07\/03/);
listeners.click({target:{closest:()=>({dataset:{dailyOpen:'gpodc',dailyStage:'review'}})}});assert.equal(ctx.lastRoute,'revisoes');
listeners.change({target:{dataset:{dailyCheck:'gpodc',dailyStage:'theo'},checked:true}});assert.equal(store.get('bu3-plano-diario-v1:gpodc:theo'),true);assert.deepEqual(store.get('bu3-st-unrelated'),{sent:{q:2}});assert.equal(store.get('bu3-trilha-dpe-v1').cf1.lido,true);
const firstTrain=api.set('plano-q-gpodc-treino1');store.set('bu3-st-plano-q-gpodc-treino1',{sent:Object.fromEntries(firstTrain.qs.map(q=>[q,0])),fin:true});assert.equal(api.essential(days[0]).done,true);assert.match(api.home(),/Foco mínimo realizado/);assert.equal(api.stages('gpodc').find(x=>x.key==='fix').done,false);
const fix=api.set('plano-q-gpodc-fix');store.set('bu3-st-plano-q-gpodc-fix',{sent:Object.fromEntries(fix.qs.map(q=>[q,0])),fin:false});assert.equal(api.stages('gpodc').find(x=>x.key==='fix').done,false);store.get('bu3-st-plano-q-gpodc-fix').fin=true;assert.equal(api.stages('gpodc').find(x=>x.key==='fix').done,true);
assert.match(html,/plano-q-.*fix.*S\.mode='final'/);assert.match(fs.readFileSync(path.join(root,'sync-privado.js'),'utf8'),/plano-diario-v1:\.\*/);
console.log('OK: 70 dias, 50 tópicos únicos, prioridades, vídeo antes de Theo, lei sem vídeo, FCC elegível, treino/fixação distintos, roteiro e calendário, salvamento e preservação do histórico, gabarito final.');

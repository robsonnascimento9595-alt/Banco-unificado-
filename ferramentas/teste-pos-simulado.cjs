const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),origin='https://robsonnascimento9595-alt.github.io',base=origin+'/Banco-unificado-/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  const page=await ctx.newPage(),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  await ctx.route('**/*',async route=>{
   const url=new URL(route.request().url());if(url.origin!==origin||!url.pathname.startsWith('/Banco-unificado-/'))return route.abort();
   let f=path.join(root,decodeURIComponent(url.pathname.slice('/Banco-unificado-/'.length))||'index.html');
   if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return route.fulfill({status:404,body:'not found'});
   if(f.includes('/aulas-tematicas/'))requests.push(path.basename(f));
   return route.fulfill({path:f});
  });
  await page.goto(base+'#simulados');await page.locator('#bu-preditivo-card').waitFor();
  assert.equal(await page.locator('#bu-pos-simulado-card').count(),0);
  // Synthetic test history only; no real learner data in this repository.
  const original=await page.evaluate(()=>{
   const d=window.BU_PREDITIVO_DPE_2027_02.questoes,s={fin:true,day:'2026-12-20',sent:{},ans:{},confSent:{},why:{},qs:d.map(q=>q.id),tab:'r'};
   const weak=new Set([7,13,20,25,43,51]);
   for(const q of d){s.ans[q.id]=s.sent[q.id]=weak.has(q.num)?(q.a+1)%5:q.a;s.confSent[q.id]='certeza';if(weak.has(q.num))s.why[q.id]='Não sabia o conteúdo';}
   s.confSent[d[13].id]='chute';s.confSent[d[9].id]='duvida';delete s.confSent[d[57].id];const json=JSON.stringify(s);localStorage.setItem('bu3-st-preditivo-dpe-am-2027-02',json);return json;
  });
  await page.reload();await page.locator('#bu-pos-simulado-card').waitFor();
  await page.locator('#bu-pos-simulado-card button').click();
  assert.match(await page.locator('main').innerText(),/6 erros · 1 acertos por chute · 1 com dúvida · 1 sem confiança/);
  for(const key of ['gest','inst','jur','adm','cf','port']){
   await page.evaluate(k=>location.hash='pos-simulado/'+k,key);await page.locator('#bu-pos-lesson').waitFor();
   const n=requests.length;assert.equal(await page.locator('#bu-board').count(),0);
   await page.locator('#bu-pos-board').click();await page.locator('#bu-board').waitFor();
   assert(requests.length>=n);assert.match(await page.locator('#bu-board').innerText(),/Exemplo prático/);
   assert.equal(await page.locator('#bu-professor-panel').count(),0);
  }
  await page.evaluate(()=>location.hash='pos-simulado/gest');await page.locator('#bu-pos-start').click();await page.locator('#bu-professor-panel iframe').waitFor();
  const iframe=page.frames().find(f=>f.url().includes('teste-voz-professor.html'));assert(iframe);
  await iframe.waitForFunction(()=>typeof law!=='undefined'&&law?.blockThemes?.length===1);
  assert.equal(await iframe.evaluate(()=>law.blockStart),0);
  await iframe.evaluate(()=>parent.postMessage({type:'bu-professor-block-progress',key:law.key,lessonRun:law.lessonRun,next:1},location.origin));
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('bu3-pos-simulado-aula-v1')).gest.next===1);
  await page.evaluate(()=>location.hash='pos-simulado/gest');
  const button=page.locator('#bu-pos-lesson button[data-go="pos-q-gest"]');assert(await button.count());
  await button.click();await page.locator('#qm').waitFor();assert.match(await page.locator('body').innerText(),/Fixação pós-simulado/);
  assert.equal(await page.evaluate(()=>localStorage.getItem('bu3-st-preditivo-dpe-am-2027-02')),original);
  assert.deepEqual(errors,[]);
  console.log('OK: diagnóstico sintético, seis matérias, lousa sob demanda, voz simulada, progresso e fixação; histórico original preservado.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

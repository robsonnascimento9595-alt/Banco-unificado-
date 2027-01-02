const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname),f=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.statusCode=404;return res.end()}res.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)});
(async()=>{let browser;
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block',hasTouch:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  await page.clock.setFixedTime(new Date('2027-01-01T12:00:00Z'));
  const videos={'principal:planejamento':1,'principal:modelos':'leitura','principal:governanca':1,'principal:qualidade':1,'principal:materiais-patrimonio':1};
  const log=[{q:'fcc-al-ms-2026-25-t002-q64',ok:0},{q:'fcc-al-ms-2026-25-t002-q64',ok:1}];
  const seed={'bu3-vtrilhaDone':videos,'bu3-trilha-dpe-v1':{gpess:{lido:true},gorc:{lido:true},gproc:{lido:true,round:2,artigosLidos:{teste:true}}},'bu3-log':log,'bu3-st-unrelated':{sent:{q:2}}};
  await page.addInitScript(seed=>{if(!localStorage.getItem('bu-test-inicio')){for(const [k,v] of Object.entries(seed))localStorage.setItem(k,JSON.stringify(v));localStorage.setItem('bu-test-inicio','1')}},seed);
  await page.goto(base+'/#home',{waitUntil:'domcontentloaded'});
  const home=page.locator('#bu-theory-cycles-home');await home.waitFor({timeout:30000});
  assert.equal(await home.locator('[data-theory-cycle]').count(),6);
  assert.equal(await home.locator('[data-theory-cycle="gest"]').getAttribute('data-theory-pct'),'86');
  assert.equal(await home.locator('[data-theory-cycle][open]').count(),1);
  assert.equal(await home.locator('[data-theory-cycle][open]').getAttribute('data-theory-cycle'),'gest');
  // The sixth studied topic is preserved; the partial video for the last topic is not theory completion.
  await page.locator('[data-filter="confirm"]').click();assert.equal(await home.locator('[data-theory-step="gmat"]').count(),1);
  await page.locator('[data-filter="all"]').click();
  await home.locator('[data-theory-step="gmat"] > summary').click();
  await home.locator('[data-theory-step="gmat"][open] button[data-act="teoria-trilha-marcar"]').click();
  await page.locator('#bu-guide-0').click();
  await home.locator('[data-theory-cycle="inst"][open]').waitFor();
  assert.equal(await home.locator('[data-theory-cycle="gest"]').getAttribute('data-theory-pct'),'100');
  assert.equal(await home.locator('[data-theory-cycle="gest"][open]').count(),0);
  await home.locator('[data-theory-cycle="gest"] > summary').click();
  assert.equal(await home.locator('[data-theory-cycle="gest"][open]').count(),1);
  assert.equal(await home.locator('[data-theory-cycle][open]').count(),1);
  assert(await home.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'sem estouro horizontal em celular');
  await page.setViewportSize({width:768,height:1024});
  assert(await home.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'sem estouro horizontal no tablet');
  assert(await page.locator('.bu-oled-footer').evaluate(el=>Math.abs(el.getBoundingClientRect().bottom-innerHeight)<2),'rodapé fixo');
  await page.locator('[data-act="oled-menu"]').click();assert.equal(await page.locator('[data-act="oled-menu"]').getAttribute('aria-expanded'),'true');
  await page.locator('[data-act="oled-menu"]').click();
  await page.setViewportSize({width:1200,height:800});
  await page.goto(base+'/#material-especifico');const subject=page.locator('.bu-hub-subject').filter({has:page.getByText('Noções de Administração',{exact:true})});await subject.waitFor();
  assert.match(await subject.locator('summary').textContent(),/7\/7 estudados \(100%\)/);
  await subject.locator('summary').click();await subject.locator('[data-act="teoria-trilha-marcar"][data-id="gmat"]').click();await page.locator('#bu-guide-0').click();
  assert.match(await subject.locator('summary').textContent(),/6\/7 estudados \(86%\)/);
  await page.goto(base+'/#ciclo-estudos');const plan=page.locator('#bu-theory-cycles-plan');await plan.waitFor();
  assert.equal(await plan.locator('[data-theory-cycle="gest"][open]').count(),1);
  await page.goto(base+'/#home');await home.waitFor();
  assert.equal(await home.locator('[data-theory-cycle="gest"][open]').count(),1);
  await page.reload({waitUntil:'domcontentloaded'});await home.waitFor();
  const saved=await page.evaluate(()=>Object.fromEntries(['bu3-log','bu3-vtrilhaDone','bu3-st-unrelated','bu3-trilha-dpe-v1'].map(k=>[k,JSON.parse(localStorage.getItem(k))])));
  assert.deepEqual(saved['bu3-log'],log);assert.deepEqual(saved['bu3-vtrilhaDone'],videos);assert.deepEqual(saved['bu3-st-unrelated'],seed['bu3-st-unrelated']);
  assert.deepEqual(saved['bu3-trilha-dpe-v1'].gproc,seed['bu3-trilha-dpe-v1'].gproc);
  assert.equal(saved['bu3-trilha-dpe-v1'].gmat.lido,false);assert.deepEqual(errors,[]);
  // O atalho [Q n] abre a bateria integral, inclusive autorais liberadas, não apenas o filtro visível.
  await page.setViewportSize({width:390,height:844});
  const counts=await page.evaluate(()=>{
    const rows=buCicloFila(),seen=new Set(),counts={};
    for(const c of buTheoryCycles(rows)){
      const id=c.g.id,r='ciclo-q-'+id,set=getSet(r),ids=set.qs,button=document.querySelector('[data-go="'+r+'"]');
      if(!button||button.textContent!=='[Q '+ids.length+']')throw Error('Contador divergente: '+id);
      if(ids.length!==new Set(ids).size)throw Error('IDs repetidos: '+id);
      if(c.rows.some(o=>o.x.set.qs.some(q=>!ids.includes(q))))throw Error('Perda de questão vinculada: '+id);
      for(const qid of ids){
        const q=QB[qid];seen.add(qid);
        if(!simOk(q)||q.anulada||q.origem==='autoral'&&q.revisao_cruzada?.status!=='aprovada')throw Error('Questão bloqueada: '+qid);
      }
      counts[id]=[ids.length,ids.filter(q=>QB[q].origem==='autoral').length];
    }
    const skydive=buPreditivoSet('preditivo-skydive-02').qs;
    if(skydive.some(id=>!seen.has(id)))throw Error('Questão do Skydive ausente');
    return counts;
  });
  assert.equal(Object.keys(counts).length,6);assert(Object.values(counts).every(([n,ia])=>n>ia&&ia>0));
  assert(await home.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'atalhos sem estouro horizontal no celular');
  await page.setViewportSize({width:768,height:1024});
  assert(await home.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'atalhos sem estouro horizontal no tablet');
  const qport=home.locator('button[data-go="ciclo-q-port"]');
  assert.equal(await qport.textContent(),'[Q '+counts.port[0]+']');
  // O ciclo de Português está fechado; tocar no atalho navega diretamente à bateria.
  assert.equal(await qport.evaluate(el=>el.closest('details').open),false);
  await qport.click();await page.waitForURL('**/#ciclo-q-port');await page.locator('#qm .stem').waitFor();
  assert.equal(await page.locator('.qb .cnt').textContent(),'1 de '+counts.port[0]);
  const chosen=await page.evaluate(()=>{const i=SET.qs.findIndex(id=>QB[id].autoria==='Skydive');return {i,id:SET.qs[i],a:QB[SET.qs[i]].a};});
  assert(chosen.i>=0);await page.locator('.qb button[data-tab="m"]').click();
  assert.equal(await page.locator('#qm button[data-act="goq"]').count(),counts.port[0]);
  await page.locator('#qm button[data-act="goq"][data-i="'+chosen.i+'"]').click();
  assert.match(await page.locator('#qm .bu-origem').textContent(),/Autoral · Skydive/);
  assert.equal(await page.locator('#qm .gabh').count(),0);
  await page.locator('#qm .alt[data-k="'+chosen.a+'"] .qtext').click();await page.locator('button[data-act="send"]:visible').first().click();
  await page.locator('#qm .gabh.ok').waitFor();
  const separate=await page.evaluate(id=>({logged:JSON.parse(localStorage.getItem('bu3-log')),ia:buAutoralHistory()[id],sent:S.sent[id]}),chosen.id);
  assert.deepEqual(separate.logged,log);assert.equal(separate.ia.ok,true);assert.equal(separate.sent,chosen.a);
  await page.locator('.qh [data-go="home"]').click();await home.waitFor();
  await home.locator('button[data-go="ciclo-q-port"]').click();await page.waitForURL('**/#ciclo-q-port');
  await page.locator('#qm .gabh.ok').waitFor();assert.equal(await page.locator('.qb .cnt').textContent(),(chosen.i+1)+' de '+counts.port[0]);
  await page.reload({waitUntil:'domcontentloaded'});await page.locator('#qm .gabh.ok').waitFor();
  assert.equal(await page.locator('.qb .cnt').textContent(),(chosen.i+1)+' de '+counts.port[0]);
  assert.deepEqual(errors,[]);
  console.log('OK: atalhos [Q n], questões por ciclo, Skydive, separação FCC/autoral, retomada e layout:',JSON.stringify(counts));
  console.log('OK: trilha em celular/tablet, avanço, reabrir, confirmação/desfazer, material/planejamento e persistência após recarregar.');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

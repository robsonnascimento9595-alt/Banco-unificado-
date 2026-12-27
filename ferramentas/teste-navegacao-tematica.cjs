// Regressão no Chromium/Playwright: o painel temático saiu da trilha, mas histórico e questões permanecem.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.join(__dirname,'..'),origin='https://robsonnascimento9595-alt.github.io',base=origin+'/Banco-unificado-/',html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const groups=vm.runInNewContext(html.slice(html.indexOf('const BU_TRILHA='),html.indexOf('/* Prioridade DPE-AM:'))+'\nBU_TRILHA');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),page=await context.newPage(),errors=[],requests=[];
 page.on('pageerror',e=>errors.push(e.message));
 await context.route('**/*',async route=>{
  const url=new URL(route.request().url());if(url.origin!==origin||!url.pathname.startsWith('/Banco-unificado-/'))return route.abort();
  let file=path.join(root,decodeURIComponent(url.pathname.slice('/Banco-unificado-/'.length))||'index.html');
  if(!fs.existsSync(file)||fs.statSync(file).isDirectory())return route.fulfill({status:404,body:'not found'});
  if(file.includes('/aulas-tematicas/'))requests.push(path.basename(file));
  return route.fulfill({path:file});
 });
 await page.goto(base+'#trilha/cf/cf18');
 await page.locator('[data-tema-block=cf18]').waitFor();
 await page.evaluate(()=>{let s=JSON.parse(localStorage.getItem('bu3-trilha-dpe-v1')||'{}');s.cf18={...s.cf18,aulaTematicaEtapa:2,lido:true,artigosLidos:{'art-18':true}};localStorage.setItem('bu3-trilha-dpe-v1',JSON.stringify(s));});
 await page.reload();await page.locator('[data-tema-block=cf18]').waitFor();
 const historic=await page.evaluate(()=>JSON.parse(localStorage.getItem('bu3-trilha-dpe-v1')).cf18);
 assert(historic.lido&&historic.artigosLidos['art-18']&&historic.aulaTematicaEtapa===2);
 // All topics retain study and question sections without the removed thematic card.
 for(const g of groups)for(const b of g.blocos){
  await page.evaluate(r=>location.hash=r,'trilha/'+g.id+'/'+b[0]);await page.locator('[data-tema-block="'+b[0]+'"]').waitFor();
  assert.equal(await page.locator('.bu-course-theme').count(),0);assert.equal(await page.locator('#bu-tematica-start').count(),0);
  assert.equal(await page.locator('#bu-tematica-pratica').count(),1);assert.equal(await page.locator('#bu-course-estudo').count(),1);
  assert.equal(await page.locator('#bu-course-questoes').count(),1);
 }
 assert.deepEqual(requests,[]);
 await page.setViewportSize({width:1024,height:768});
 await page.evaluate(()=>location.hash='trilha/gest/gpodc');
 await page.locator('[data-tema-block=gpodc]').waitFor();
 assert.equal(await page.locator('.bu-course-panel').getAttribute('data-bu-block-tone'),'1');
 await page.evaluate(()=>location.hash='videos');await page.locator('.bu-video-block').first().waitFor();
 const first=page.locator('.bu-video-block').nth(0),second=page.locator('.bu-video-block').nth(1);
 assert.equal(await first.getAttribute('data-bu-block-tone'),'1');assert.equal(await second.getAttribute('data-bu-block-tone'),'2');
 const backgrounds=await Promise.all([first,second].map(el=>el.evaluate(n=>getComputedStyle(n).backgroundColor)));assert.notEqual(backgrounds[0],backgrounds[1]);
 assert.equal(await page.locator('.bu-video-more').getAttribute('open'),null);
 assert.equal(await page.locator('.bu-video-main-actions [data-etapa=questoes]').getAttribute('data-id'),'gpodc');
 assert.equal(await page.locator('#bu-hub-video-done').count(),1);
 assert.deepEqual(errors,[]);
 console.log('OK: 50 tópicos sem aula temática, histórico preservado, sem downloads desnecessários, cores e painel de vídeo no tablet.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

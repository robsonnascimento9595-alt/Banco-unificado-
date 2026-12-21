// Teste com Chromium/Playwright: simula a origem Pages sem efetuar chamadas reais à API de voz.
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
 await page.goto(base+'#trilha/cf/cf18');await page.locator('#bu-tematica-start').waitFor();
 assert.equal(requests.length,0,'abrir bloco não baixa aula');
 // Seed actual historic progress and verify migration.
 await page.evaluate(()=>{let s=JSON.parse(localStorage.getItem('bu3-trilha-dpe-v1')||'{}');s.cf18={...s.cf18,aulaTematicaEtapa:2,lido:true,artigosLidos:{'art-18':true}};localStorage.setItem('bu3-trilha-dpe-v1',JSON.stringify(s));});
 await page.reload();await page.locator('#bu-tematica-start').waitFor();assert.match(await page.locator('#bu-tematica-start').innerText(),/Continuar/);
 await page.locator('#bu-tematica-board').click();await page.locator('#bu-board').waitFor();assert.deepEqual(requests,['cf18.json']);assert.equal(await page.locator('#bu-professor-panel').count(),0);
 await page.locator('#bu-tematica-restart').click();await page.locator('#bu-professor-panel iframe').waitFor();
 const iframe=page.frames().find(f=>f.url().includes('teste-voz-professor.html'));assert(iframe);
 await iframe.waitForFunction(()=>typeof law!=='undefined'&&law?.blockThemes?.length===5);
 assert.equal(await iframe.evaluate(()=>law.blockStart),0);
 await iframe.evaluate(()=>parent.postMessage({type:'bu-professor-block-progress',key:law.key,lessonRun:law.lessonRun,next:1},location.origin));
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('bu3-trilha-dpe-v1')).cf18.aulaTematicaV2?.next===1);
 const past=await page.evaluate(()=>JSON.parse(localStorage.getItem('bu3-trilha-dpe-v1')).cf18);assert(past.lido&&past.artigosLidos['art-18']);
 await page.evaluate(()=>location.hash='trilha/adm/adatos');await page.locator('[data-tema-block=adatos]').waitFor();assert.equal(await page.locator('#bu-professor-panel').count(),0);assert.equal(await page.locator('#bu-board').count(),0);assert.deepEqual(requests,['cf18.json']);
 await page.locator('#bu-tematica-board').click();await page.locator('#bu-board').waitFor();assert.equal(requests.at(-1),'adatos.json');assert.match(await page.locator('#bu-board').innerText(),/Elementos e mérito/);
 // Iterate every block in the existing catalog. The outline is rendered only when requested.
 for(const g of groups)for(const b of g.blocos){
  const before=requests.length;await page.evaluate(r=>location.hash=r,'trilha/'+g.id+'/'+b[0]);await page.locator('[data-tema-block="'+b[0]+'"]').waitFor();
  assert.equal(requests.length,before);await page.locator('#bu-tematica-notes').click();await page.locator('#bu-board').waitFor();assert.match(await page.locator('#bu-board').innerText(),/Anotações/);
  assert.equal(requests.at(-1),b[0]+'.json');
 }
 await page.setViewportSize({width:1024,height:768});
 await page.evaluate(()=>location.hash='trilha/cf/cf18');await page.locator('[data-tema-block=cf18]').waitFor();await page.locator('#bu-tematica-start').click();await page.locator('#bu-professor-panel iframe').waitFor();
 const f2=page.frames().find(f=>f.url().includes('teste-voz-professor.html'));await f2.waitForFunction(()=>typeof law!=='undefined'&&law?.blockThemes?.length===5);assert.equal(await f2.evaluate(()=>law.blockStart),1);
 assert.deepEqual(errors,[]);console.log('OK: 50 blocos com lousa/anotações, carregamento sob demanda, migração, reinício, retomada, limpeza ao navegar, celular e tablet; sem erros JS. Voz simulada, sem credenciais.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

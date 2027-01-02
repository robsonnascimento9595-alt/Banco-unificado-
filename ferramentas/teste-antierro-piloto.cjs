const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json'};
const server=http.createServer((req,res)=>{const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname),f=path.resolve(root,'.'+(name==='/'?'/index.html':name));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.statusCode=404;return res.end()}res.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)});
(async()=>{let browser;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:768,height:1024},hasTouch:true,serviceWorkers:'block'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 await page.clock.setFixedTime(new Date('2027-01-02T12:00:00Z'));
 await page.addInitScript(()=>{window.pilotSpoken=[];Object.defineProperty(window,'speechSynthesis',{value:{cancel(){},getVoices(){return []},speak(u){window.pilotSpoken.push(u.text)}}});if(!localStorage.getItem('pilot-seed')){localStorage.setItem('bu3-meta','5');localStorage.setItem('bu3-st-unrelated','{"sent":{"preserve":2}}');localStorage.setItem('pilot-seed','1')}});
 await page.goto(base+'/#home',{waitUntil:'domcontentloaded'});await page.locator('#bu-theory-cycles-home').waitFor({timeout:30000});
 const pool=await page.evaluate(()=>QL.filter(q=>noEscopo(q)&&buAntierroElegivel(q)&&q.o.some((_,k)=>buAntierroTexto(q,k))).map(q=>({id:q.id,k:q.o.findIndex((_,k)=>buAntierroTexto(q,k)),related:!!buAntierroRelacionada(q)})));
 assert(pool.length>4,'acervo real elegível');pool.sort((a,b)=>Number(b.related)-Number(a.related));console.log('Questões com pelo menos uma correção breve:',pool.length);
 const open=async(q)=>{await page.evaluate(id=>go('q-'+slug(id)),q.id);await page.waitForFunction(id=>SET?.qs[S.cur]===id,q.id);await page.locator('#qm .stem').waitFor();};
 const answer=async(q)=>{await page.locator('#qm .alt[data-k="'+q.k+'"] .body').click();await page.locator('button[data-act="send"]:visible').first().click();};
 for(let i=0;i<3;i++){
   const q=pool[i];await open(q);assert.equal(await page.locator('.bu-antierro').count(),0);
   await answer(q);await page.locator('.gabh.bad').waitFor();
   assert.equal(await page.locator('.bu-antierro').count(),i<2?1:0);
   assert.equal(await page.evaluate(()=>pilotSpoken.length),Math.min(i+1,2));
   if(i===0){assert.equal(await page.locator('#bu-error-offer').count(),0);assert(await page.locator('.bu-antierro').evaluate(e=>e.scrollWidth<=e.clientWidth+1));if(q.related)assert.equal(await page.locator('[data-act="antierro-treinar"]').count(),1);}
 }
 const data=await page.evaluate(()=>({pilot:JSON.parse(localStorage.getItem('bu3-antierro-piloto-v1')),log:JSON.parse(localStorage.getItem('bu3-log')),unrelated:localStorage.getItem('bu3-st-unrelated'),srs:JSON.parse(localStorage.getItem('bu3-srs'))}));
 assert.equal(data.pilot.items.length,2);assert.equal(data.log.length,3);assert.equal(data.unrelated,'{"sent":{"preserve":2}}');assert(data.srs[pool[0].id]);
 await open(pool[0]);await page.locator('.bu-antierro').waitFor();assert.equal(await page.evaluate(()=>pilotSpoken.length),2);
 await page.locator('[data-act="antierro-ouvir"]').click();assert.equal(await page.evaluate(()=>pilotSpoken.length),3);
 if(pool[0].related){const id=await page.evaluate(()=>buAntierroRelacionada(QB[SET.qs[S.cur]])?.id);await page.locator('[data-act="antierro-treinar"]').click();await page.waitForFunction(id=>SET?.qs[S.cur]===id,id);await page.locator('#qm .stem').waitFor();assert.equal(await page.locator('.alt.ok').count(),0);assert.equal(await page.locator('.bu-antierro').count(),0);}
 await open(pool[3]);await page.evaluate(()=>{S.mode='final';save();quiz()});await answer(pool[3]);assert.equal(await page.locator('.alt.ok').count(),0);assert.equal(await page.locator('.bu-antierro').count(),0);assert.equal(await page.evaluate(()=>pilotSpoken.length),3);
 await page.evaluate(()=>go('perfil'));await page.locator('[data-act="antierro-toggle"]').click();assert.equal(await page.evaluate(()=>buAntierroAtivo()),false);
 assert.deepEqual(errors,[]);console.log('OK: metade da meta, áudio simulado, questão relacionada, revisão, ocultação, progresso e desligamento.');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

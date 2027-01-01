// Teste de integração real WebRTC entre duas páginas Chromium, com banco de fixture
// interceptado localmente. Nenhuma questão de teste entra no banco oficial.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const root = path.join(__dirname,'..');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const fixture={versao:1,provas:[{id:'fixture',concurso:'DPE-AM teste local',banca:'FCC',ano:2026,cargo:'Assistente Técnico Administrativo',gabarito:'definitivo'}],textos:{},relatorio:[],questoes:[1,2].map(num=>({id:'fixture-'+num,prova:'fixture',num,m:'Língua Portuguesa',t:'Teste de interface',grupo:'basicas',e:'Questão de interface '+num+'. Leia este enunciado e marque o trecho de teste. '+('Texto de teste para rolagem. '.repeat(9)),o:['Primeira alternativa para escrever e circular','Segunda alternativa para marcar texto','Terceira alternativa para validar a resposta','Quarta alternativa para navegação','Quinta alternativa para teste'],a:0,status_legislativo:'nao_se_aplica',gabarito_original:'A',x:['A','B','C','D','E']}))};
// The fixture injects a test-only bridge inside the application's lexical scope.
const html=index.replace('window.BUPosSim=window.BUPosSimInit?.','window.__mesaFixture={ready(){return BU_BANK_READY&&!!QB["fixture-1"]&&!!QB["fixture-2"]},mount(){route="mesa-fixture";SET={title:"Teste",kind:"mat",dur:600,qs:["fixture-1","fixture-2"]};S=blank();S.qs=SET.qs.slice();quiz();},state(){return {cur:S.cur,ans:S.ans,sent:S.sent,cut:S.cut}},goNext(){act("next")}};\nwindow.BUPosSim=window.BUPosSimInit?.');
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),pn=url.pathname;
 if(pn==='/'||pn==='/index.html'){res.setHeader('content-type','text/html; charset=utf-8');return res.end(html);}
 if(pn==='/dados/banco.json'){res.setHeader('content-type','application/json');return res.end(JSON.stringify(fixture));}
 if(pn==='/prancha-remota.js'||pn==='/prancha-qr.js'||pn==='/prancha.html'){res.setHeader('content-type',pn.endsWith('.js')?'text/javascript':'text/html; charset=utf-8');return res.end(fs.readFileSync(path.join(root,pn.slice(1))));}
 if(pn.endsWith('.js')){res.setHeader('content-type','text/javascript');return res.end('');}
 if(pn.endsWith('.json')){res.setHeader('content-type','application/json');return res.end('{}');}
 res.statusCode=204;res.end();
});
async function sleep(ms){return new Promise(r=>setTimeout(r,ms));}
(async()=>{
 let browser;
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox']});
  const tc=await browser.newContext({viewport:{width:900,height:880},serviceWorkers:'block'}),pc=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const tablet=await tc.newPage(),phone=await pc.newPage(),errors=[];
  for(const p of [tablet,phone]){p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());}
  await tablet.goto(base+'/index.html');await tablet.waitForFunction(()=>window.__mesaFixture?.ready());
  await tablet.evaluate(()=>window.__mesaFixture.mount());await tablet.waitForSelector('.q-anot-area .lei-desenho-svg');
  await phone.goto(base+'/prancha.html');
  await tablet.locator('[data-bu-prancha]').click();
  await tablet.waitForFunction(()=>document.querySelector('#prancha-code').value.length>50);
  const offer=await tablet.locator('#prancha-code').inputValue();
  await tablet.locator('#prancha-qr').waitFor();await tablet.locator('#prancha-manual summary').click();
  await phone.locator('#prancha-manual summary').click();
  await phone.locator('#prancha-code').fill('');await phone.locator('#prancha-go').click();await phone.waitForFunction(()=>document.querySelector('#prancha-status').textContent.includes('Cole primeiro'));
  await phone.locator('#prancha-code').fill(offer);await phone.locator('#prancha-go').click();await phone.waitForFunction(()=>document.querySelector('#prancha-code').readOnly&&document.querySelector('#prancha-code').value.length>50);
  await tablet.locator('#prancha-go').click();
  await tablet.locator('#prancha-code').fill(await phone.locator('#prancha-code').inputValue());
  await tablet.locator('#prancha-go').click();
  await phone.waitForSelector('#prancha-controls');await tablet.waitForFunction(()=>document.querySelector('#bu-prancha-panel').hidden);
  await phone.waitForFunction(()=>document.querySelector('#prancha-status').textContent.includes('questão pronta'));
  const state=()=>tablet.evaluate(()=>window.__mesaFixture.state());
  const marks=async(id='fixture-1')=>tablet.evaluate(id=>JSON.parse(localStorage.getItem('bu3-q-desenho-'+id)||'{}')._sharedV1?.records||[],id);
  const count=async n=>{for(let i=0;i<30;i++){if((await marks()).length===n)return;await sleep(80);}assert.equal((await marks()).length,n);};
  async function gesture(tool,pts,hold=0){
    await phone.locator('[data-mode='+tool+']').click();
    const b=await phone.locator('#prancha-pad').boundingBox();
    await phone.mouse.move(b.x+pts[0][0]*b.width,b.y+pts[0][1]*b.height);await phone.mouse.down();
    if(hold)await sleep(hold);
    for(const p of pts.slice(1)){await phone.mouse.move(b.x+p[0]*b.width,b.y+p[1]*b.height);await sleep(22);}
    await phone.mouse.up();await sleep(180);
  }
  await tablet.locator('.q-anot-area .stem').scrollIntoViewIfNeeded();await sleep(250);
  const rect=await tablet.locator('.q-anot-area .stem').boundingBox();
  const x=(rect.x+25)/900,y=(Math.max(rect.y,120)+25)/880;
  const x1=Math.min(.82,x+.18);
  const pts=[[x,y],[x+.035,y+.015],[x+.07,y-.008],[x+.105,y+.016],[x1,y]];
  await gesture('pen',pts);await count(1);
  assert.equal((await marks())[0].mark.tool,'pen');assert.ok((await marks())[0].mark.points.length>=4);
  assert.ok((await marks())[0].mark.smooth>0);
  assert.deepEqual((await state()).ans,{});assert.deepEqual((await state()).cut,{});assert.deepEqual((await state()).sent,{});
  await gesture('circle',[[x,y+.05],[x+.09,y+.15]]);await count(2);
  assert.equal((await marks())[1].mark.tool,'circle');
  await gesture('high',[[x,y+.025],[x+.15,y+.025]]);await count(3);assert.equal((await marks())[2].mark.tool,'high');
  await phone.locator('[data-command=undo]').click();await count(2);
  await phone.locator('[data-command=redo]').click();await count(3);
  await gesture('pen',[[x+.01,y+.005],[x+.07,y]],550);assert.ok((await marks()).length<3,'long hold erased marks');
  // Risco visual sobre a alternativa, sem confirmação ou eliminação automática.
  const alt=tablet.locator('.q-anot-area .alt .qtext').first();await alt.scrollIntoViewIfNeeded();
  const ab=await alt.boundingBox(), ay=(ab.y+ab.height/2)/880, ax=(ab.x+5)/900;
  const beforeRisk=(await marks()).length;
  await gesture('line',[[ax,ay],[Math.min(.96,(ab.x+Math.min(ab.width-5,180))/900),ay]]);
  await count(beforeRisk+1);
  assert.deepEqual((await state()).cut,{});assert.deepEqual((await state()).ans,{});assert.deepEqual((await state()).sent,{});
  const before=await marks();
  await phone.locator('[data-command=next]').click();await tablet.waitForFunction(()=>window.__mesaFixture.state().cur===1);
  await phone.waitForFunction(()=>document.querySelector('#prancha-status').textContent.includes('questão pronta'));
  await phone.locator('[data-command=prev]').click();await tablet.waitForFunction(()=>window.__mesaFixture.state().cur===0);
  assert.deepEqual(await marks(),before);
  // Mouse mode moves cursor without creating ink; clicking is explicit.
  await phone.locator('[data-mode=mouse]').click();const pb=await phone.locator('#prancha-pad').boundingBox();
  await phone.mouse.click(pb.x+pb.width*.5,pb.y+pb.height*.4);
  await tablet.waitForSelector('#prancha-cursor');assert.deepEqual(await marks(),before);
  const st=await state();assert.deepEqual(st.cut,{});assert.deepEqual(st.sent,{});
  // Scroll strip remains separate; if page fits this fixture, increase test-only content height.
  await tablet.evaluate(()=>{document.querySelector('#app').style.minHeight='1600px';});
  const sb=await phone.locator('#prancha-scroll').boundingBox(),offset=await tablet.evaluate(()=>scrollY);
  await phone.mouse.move(sb.x+sb.width/2,sb.y+sb.height*.85);await phone.mouse.down();
  await phone.mouse.move(sb.x+sb.width/2,sb.y+sb.height*.2,{steps:10});await phone.mouse.up();
  await sleep(300);assert.ok(await tablet.evaluate(()=>scrollY)>offset,'scroll strip moves tablet');
  assert.deepEqual(await marks(),before);
  // Testa também o fluxo que dispensa WhatsApp: link do QR aberto no telefone,
  // resposta encaminhada pela aba que a câmera do tablet abriria.
  await tablet.locator('#prancha-reopen').click();await tablet.locator('#prancha-restart').click();
  await tablet.locator('#prancha-qr').waitFor();
  await tablet.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:async x=>{window.__qrShare=x.url}}));
  await tablet.locator('#prancha-share').click();
  const qrOffer=await tablet.evaluate(()=>window.__qrShare);assert.ok(qrOffer.includes('#o='));
  await phone.goto(qrOffer);await phone.locator('#prancha-qr').waitFor();
  await phone.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:async x=>{window.__qrShare=x.url}}));
  await phone.locator('#prancha-share').click();
  const qrAnswer=await phone.evaluate(()=>window.__qrShare);assert.ok(qrAnswer.includes('#a='));
  const relay=await tc.newPage();await relay.goto(qrAnswer);
  await phone.locator('#prancha-controls').waitFor();await tablet.locator('#prancha-reopen').waitFor();
  await phone.waitForFunction(()=>document.querySelector('#prancha-status').textContent.includes('questão pronta'));
  await relay.close();
  assert.deepEqual(errors,[]);console.log('OK: pareamento WebRTC real, traço suave, círculo, marca-texto, desfazer/refazer, borracha longa, persistência e troca de questão, cursor e rolagem sem mudar respostas.');
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

'use strict';
const assert=require('node:assert/strict');
const {parse}=require('../voz-video.js');
const cases=[
 ['Theo, pause',{type:'pause'}],['Téo, play',{type:'play'}],['Theo, pausa a aula',{type:'pause'}],
 ['Theo, continuar',{type:'play'}],['Ei, Theo',{type:'wake'}],['pause',{type:'pause'},true],['pause',null],
 ['O professor vai falar sobre volume',null],['O texto tem a palavra Theo pause',null],
 ['Theo volume 75%',{type:'volume',value:75}],['Theo baixe o volume para quarenta por cento',{type:'volume',value:40}],
 ['Theo aumente o volume em sessenta e cinco por cento',{type:'volume',value:65}],['Theo coloque o volume em 0%',{type:'volume',value:0}],
 ['Theo abaixe o volume',{type:'volumeDelta',value:-10}],['Theo aumente o som',{type:'volumeDelta',value:10}],
 ['Theo baixe o volume em dez pontos percentuais',{type:'volumeDelta',value:-10}],
 ['Theo volume máximo',{type:'volume',value:100}],['Theo volume 110%',{type:'invalid',message:'Informe um volume de 0 a 100%.'}],
 ['Theo velocidade 1,25x',{type:'speed',value:1.25}],['Theo velocidade um vírgula vinte e cinco',{type:'speed',value:1.25}],
 ['Theo velocidade um e meio',{type:'speed',value:1.5}],['Theo velocidade 150%',{type:'speed',value:1.5}],
 ['Theo diminua a velocidade',{type:'speedDelta',value:-1}],['Theo aumente a velocidade',{type:'speedDelta',value:1}],
 ['Theo mais devagar',{type:'speedDelta',value:-1}],['Theo velocidade normal',{type:'speed',value:1}],
 ['Theo próximo vídeo',{type:'next'}],['Theo vá para o próximo vídeo',{type:'next'}],['Theo vídeo anterior',{type:'previous'}],
 ['Theo próxima teoria',{type:'theory'}],['Theo avance trinta segundos',{type:'seek',value:30}],
 ['Theo volte dois minutos',{type:'seek',value:-120}],['Theo volte',{type:'seek',value:-10}],
 ['Theo mute',{type:'mute'}],['Theo ligue o som',{type:'unmute'}],['Theo onde parei',{type:'resume'}],
 ['Theo desligue o modo voz',{type:'stop'}],['Theo qualquer coisa',{type:'unknown'}]
];
for(const [input,expected,armed] of cases)assert.deepEqual(parse(input,armed),expected,input);
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
assert(html.includes('voz-video.js?v=1'));
assert(html.includes('bar.buVoiceActions=command=>'));
assert(html.includes('player.setVolume(target)'));
assert(html.includes("pick(nextVideo.key);$('bu-hub-play')?.click()"));
assert(html.includes('window.BUVideoVoice?.mount(controls'));
assert(!html.includes('localStorage.clear()'));
console.log(cases.length+' comandos, gatilho e integração: OK');
// Exercita o motor de voz real com DOM e reconhecimento simulados.
const vm=require('node:vm');
let timerCount=0, timers=new Map(), speech, mutation, hidden=false, currentBar, latestStatus;
class Element{
 constructor(tag='div'){this.tag=tag;this.attrs={};this.dataset={};this.isConnected=true;this.children=[];this.span={textContent:''};this.className=''}
 setAttribute(k,v){this.attrs[k]=v}
 append(...xs){for(const x of xs){x.parentElement=this;this.children.push(x);if(x.className==='bu-voice-status')latestStatus=x}}
 querySelector(q){if(q==='span')return this.span;return this.children.find(x=>q.endsWith('.'+x.className))||null}
}
const doc={body:new Element(),head:new Element(),get hidden(){return hidden},createElement:t=>new Element(t),handlers:{},addEventListener(k,fn){this.handlers[k]=fn}};
class Recognition{
 constructor(){speech=this}
 start(){this.onstart()}
 abort(){this.aborted=true;this.onend()}
 say(transcript){const row=[{transcript}];row.isFinal=true;this.onresult({resultIndex:0,results:[row]})}
}
const fakeWindow={document:doc,SpeechRecognition:Recognition,addEventListener(){}};
const ctx={window:fakeWindow,MutationObserver:class{constructor(f){mutation=f}observe(){}disconnect(){}},setTimeout:(f,ms)=>{timers.set(++timerCount,{f,ms});return timerCount},clearTimeout:id=>timers.delete(id)};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','voz-video.js'),'utf8'),ctx);
const calls=[];
function mount(options={}){
 if(currentBar)currentBar.isConnected=false;
 const stage=new Element(),bar=new Element();stage.append(bar);currentBar=bar;
 bar.buVoiceActions=c=>{calls.push([c.type,c.value]);return 'OK'};
 fakeWindow.BUVideoVoice.mount(bar,options);
 return stage.children.find(c=>c.className==='bu-voice-toggle');
}
let button=mount({navigate:dir=>{calls.push(['nav',dir]);button=mount();return 'Próxima aula'}});
assert.equal(speech,undefined,'microfone não inicia sozinho');button.onclick();assert.equal(button.attrs['aria-pressed'],'true');
speech.say('pause');assert.deepEqual(calls,[]);
speech.say('Theo pause');speech.say('Theo');speech.say('play');speech.say('Theo volume quarenta por cento');
assert.deepEqual(calls,[['pause',undefined],['play',undefined],['volume',40]]);
const existing=speech;speech.say('Theo próximo vídeo');assert.equal(button.attrs['aria-pressed'],'true');assert.equal(speech,existing);
speech.say('Theo velocidade 1,5x');assert.deepEqual(calls.slice(-2),[['nav',1],['speed',1.5]]);
speech.onend();const reconnect=[...timers.values()].find(t=>t.ms===350);assert(reconnect);reconnect.f();assert.notEqual(speech,existing);
speech.say('Theo desligue o modo voz');assert.equal(button.attrs['aria-pressed'],'false');assert(speech.aborted);
button.onclick();hidden=true;doc.handlers.visibilitychange();assert(speech.aborted);assert.equal(button.attrs['aria-pressed'],'false');
hidden=false;button.onclick();currentBar.isConnected=false;mutation();assert(speech.aborted);
button=mount();button.onclick();speech.onerror({error:'not-allowed'});assert(speech.aborted);assert.equal(button.attrs['aria-pressed'],'false');assert.match(latestStatus.textContent,/Permita o microfone/);
console.log('Ciclo de escuta, comandos, navegação, reconexão, saída e permissão: OK');
// Executa a função integrada ao player de verdade, com a API do YouTube simulada.
const start=html.indexOf('bar.buVoiceActions=command=>'),end=html.indexOf('print.onclick=',start);
assert(start>=0&&end>start);
const player={volume:100,rate:1,paused:false,muted:false,pauseVideo(){this.paused=true},playVideo(){this.paused=false},setVolume(n){this.volume=n},getVolume(){return this.volume},isMuted(){return this.muted},unMute(){this.muted=false},mute(){this.muted=true},setPlaybackRate(n){this.rate=n}};
const bar={};
const playerCtx={bar,player,ready:true,failed:false,active:()=>true,flush(){},buSetVideoPanel(){},syncVolume(){},volumeStep(n){player.volume+=n;return player.volume},step(n){player.rate+=.25*n;return player.rate},sync(){},rates:[.5,1,1.25,1.5,2],clearTimeout(){},fineTimer:0,restorePending:false,restoredTarget:null,requestedRate:null,requestedUntil:0,rememberRate(){},seek:n=>50+n,buVideoResumeLabel:String,lastAudibleVolume:60,previous:null,nextTheory:null};
vm.runInNewContext(html.slice(start,end),playerCtx);
const run=(type,value)=>bar.buVoiceActions({type,value});
run('pause');assert(player.paused);run('play');assert(!player.paused);
run('volume',40);assert.equal(player.volume,40);run('volumeDelta',-10);assert.equal(player.volume,30);
run('mute');assert(player.muted);run('unmute');assert(!player.muted);
run('speed',1.5);assert.equal(player.rate,1.5);run('speedDelta',-1);assert.equal(player.rate,1.25);
assert.match(run('seek',10),/60/);assert.match(run('theory'),/Não há/);assert.match(run('resume'),/Não há/);
playerCtx.ready=false;assert.match(run('pause'),/Aguarde/);
console.log('Ações integradas à API simulada do YouTube: OK');

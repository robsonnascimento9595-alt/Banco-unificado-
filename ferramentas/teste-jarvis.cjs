'use strict';
const assert=require('node:assert/strict'),J=require('../gemini-jarvis');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
(async()=>{
 assert.equal(J.setup('gemini-test').setup.realtimeInputConfig.automaticActivityDetection.disabled,false);
 assert.equal(J.setup('models/gemini-test').setup.model,'models/gemini-test');
 const f=J.resampler(48000),a=f(new Float32Array(1024).fill(.25)),b=f(new Float32Array(1024).fill(.25));
 assert.equal(a.length+b.length,Math.floor(2048/3));assert.ok([...a,...b].every(x=>Math.abs(x-.25)<1e-5));
 assert.deepEqual([...J.pcmBytes(new Float32Array([-1,0,1]))],[0,128,0,0,255,127]);
 assert.equal(J.decodePCM(J.pcmBytes(new Float32Array([-1])))[0],-1);
 const review={valid:true,marked:'E',correct:'A'},snapshot={key:'daily-q1:E',texto:'Questão sobre eficiência.',review,image:'YWJj'};
 const attrs={},status={textContent:''},button={setAttribute:(k,v)=>attrs[k]=v,parentElement:{querySelector:()=>status},textContent:''};
 let socket,trackStops=0,nodesStopped=0,fetches=0,capture;
 const node=()=>({connect(){},disconnect(){}});
 class AC{
  constructor(){this.sampleRate=48000;this.currentTime=1;this.destination={};}
  resume(){return Promise.resolve();}close(){return Promise.resolve();}
  createGain(){return {...node(),gain:{value:1}};}
  createMediaStreamSource(){return node();}
  createScriptProcessor(){capture=node();return capture;}
  createBuffer(_,n,rate){return {duration:n/rate,copyToChannel(){}};}
  createBufferSource(){return {...node(),start(){},stop(){nodesStopped++;}};}
 }
 const env={document:{querySelector:()=>button,addEventListener(){}},addEventListener(){},
  sessionStorage:{getItem:()=> 's'.repeat(32),setItem(){},removeItem(){}},localStorage:{getItem:()=>null},
  navigator:{mediaDevices:{getUserMedia:async()=>({getTracks:()=>[{stop(){trackStops++;}}]})}},AudioContext:AC,AbortController,
  fetch:async (url,options)=>{fetches++;assert.equal(new URL(url).hostname,'professor-ao-vivo.robsson305.workers.dev');assert.equal(options.headers.Authorization,'Bearer '+'s'.repeat(32));return {ok:true,json:async()=>({model:'gemini-test',token:'temporary'})};},
  WebSocket:class{constructor(url){assert.equal(new URL(url).hostname,'generativelanguage.googleapis.com');socket=this;this.readyState=1;this.bufferedAmount=0;this.sent=[];}send(msg){this.sent.push(JSON.parse(msg));}close(){this.readyState=3;}},
  btoa:s=>Buffer.from(s,'binary').toString('base64'),atob:s=>Buffer.from(s,'base64').toString('binary')
 };
 const jarvis=J.create(env);jarvis.sync(snapshot.key);jarvis.toggle({...snapshot,review:{valid:false}});assert.equal(fetches,0);
 jarvis.toggle(snapshot);await tick();assert.ok(socket);socket.onopen();assert.equal(socket.sent[0].setup.realtimeInputConfig.automaticActivityDetection.disabled,false);
 socket.onmessage({data:JSON.stringify({setupComplete:{}})});await tick();
 assert.equal(socket.sent[1].realtimeInput.video.data,'YWJj');assert.match(socket.sent[2].realtimeInput.text,/Gabarito validado A/);
 capture.onaudioprocess({inputBuffer:{getChannelData:()=>new Float32Array(2048).fill(.1)}});assert.equal(socket.sent.at(-1).realtimeInput.audio.mimeType,'audio/pcm;rate=16000');
 socket.onmessage({data:JSON.stringify({serverContent:{modelTurn:{parts:[{inlineData:{mimeType:'audio/pcm;rate=24000',data:'AAAAAA=='}}]}}})});await tick();assert.equal(status.textContent,'Falando…');
 socket.onmessage({data:JSON.stringify({serverContent:{interrupted:true}})});await tick();assert.equal(nodesStopped,1);assert.equal(status.textContent,'Ouvindo…');
 jarvis.sync('another-question');assert.equal(trackStops,1);assert.equal(socket.readyState,3);assert.equal(attrs['aria-pressed'],'false');
 console.log('OK: PCM, reamostragem, VAD nativa, contexto visual, interrupção e encerramento ao navegar.');
})().catch(e=>{console.error(e);process.exitCode=1;});

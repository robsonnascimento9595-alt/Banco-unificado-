/* Controle de videoaulas por voz, opt-in e sem alterar o progresso do Banco Unificado. */
(function(root){
'use strict';
const normalize = s => String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
 .replace(/(\d)\s*[,\.]\s*(\d)/g,'$1.$2').replace(/[^a-z0-9.%\s]/g,' ').replace(/\s+/g,' ').trim();
const units={zero:0,um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,treze:13,catorze:14,quatorze:14,quinze:15,dezesseis:16,dezessete:17,dezoito:18,dezenove:19,vinte:20,trinta:30,quarenta:40,cinquenta:50,sessenta:60,setenta:70,oitenta:80,noventa:90,cem:100,cento:100};
const numberToken=t=>/^\d+(?:\.\d+)?$/.test(t)?Number(t):Object.prototype.hasOwnProperty.call(units,t)?units[t]:null;
function amount(s){
 // Digits or Portuguese numerals; support "um vírgula vinte e cinco", "um e meio".
 const w=s.split(' ');for(let i=0;i<w.length;i++){
  const first=numberToken(w[i].replace(/%$|x$/,''));if(first===null)continue;
  if(w[i+1]==='e'&&w[i+2]==='meio')return first+.5;
  if(w[i+1]==='virgula'||w[i+1]==='ponto'){
   const a=numberToken(w[i+2]||'');if(a===null)return null;
   let frac=String(a);const b=numberToken(w[i+4]||'');
   if(a>=20&&a%10===0&&w[i+3]==='e'&&b!==null&&b<10)frac=String(a+b);
   else if(a===0&&numberToken(w[i+3]||'')!==null)frac='0'+numberToken(w[i+3]);
   else if(a<10&&numberToken(w[i+3]||'')!==null&&numberToken(w[i+3])<10)frac+=numberToken(w[i+3]);
   return Number(first+'.'+frac);
  }
  const second=numberToken(w[i+2]||'');
  if(first>=20&&first%10===0&&w[i+1]==='e'&&second!==null&&second<10)return first+second;
  return first;
 }return null;
}
function parse(raw,armed=false){
 let s=normalize(raw).replace(/\s*\.$/,'');
 const wake=/^(?:(?:oi|ei|ola|ok)\s+)?(?:theo|teo)\b\s*/;
 if(wake.test(s)){s=s.replace(wake,'');if(!s)return {type:'wake'}}
 else if(!armed)return null;
 s=s.replace(/^(?:por favor|pode|por gentileza)\s+/,'').replace(/\s+(?:por favor|por gentileza)$/,'');
 if(/^(?:desligue|desativ[ae]|pare|encerre) (?:o |os )?(?:modo (?:de )?voz|microfone|comandos(?: de voz)?|escuta)$/.test(s))return {type:'stop'};
 if(/^(?:pause|pausa|pausar|pare|parar|interrompa|segure)(?: (?:o |a )?(?:video|aula|reproducao))?$/.test(s))return {type:'pause'};
 if(/^(?:play|plei|reproduza|reproduzir|continue|continuar|retome|retomar|despause|de play|da play|volte a tocar)(?: (?:o |a )?(?:video|aula|reproducao))?$/.test(s))return {type:'play'};
 if(/^(?:(?:va|passe|avance|pule|troque) (?:para )?(?:o |a )?)?(?:proxim[oa]|seguinte)(?: (?:video|aula))?$/.test(s))return {type:'next'};
 if(/^(?:(?:va|passe|volte) (?:para )?(?:o |a )?)?(?:(?:video|aula) anterior|anterior(?: (?:video|aula))?)$/.test(s))return {type:'previous'};
 if(/^(?:proxim[oa] (?:teoria|trecho|etapa)(?: de teoria)?|pule (?:para )?(?:a |o )?proxim[oa] (?:teoria|trecho|etapa))$/.test(s))return {type:'theory'};
 if(/^(?:onde parei|volte (?:para )?onde parei|retome de onde parei)$/.test(s))return {type:'resume'};
 if(/^(?:mute|mudo|silencie|silenciar|sem som|tire o som)$/.test(s))return {type:'mute'};
 if(/^(?:unmute|desmute|ative o som|volte o som|ligue o som|som de volta)$/.test(s))return {type:'unmute'};
 const down=/\b(?:baix[ae]|baixe|abaix[ae]|reduz[ai]|reduza|diminua|diminui|diminuir|menos|menor|reduzir|baixar|abaixar|desaceler[ae]|desacelerar)\b/.test(s);
 const up=/\b(?:aument[ae]|aumentar|sub[ae]|subir|eleve|mais|maior|aceler[ae]|acelerar)\b/.test(s);
 const dir=down?-1:up?1:0;
 if(/\b(?:volume|som|audio)\b/.test(s)){
  if(/\b(?:maximo|total)\b/.test(s))return {type:'volume',value:100};
  if(/\b(?:minimo|zero)\b/.test(s))return {type:'volume',value:0};
  const n=amount(s.includes(' para ')?s.split(' para ').at(-1):s);
  if(n!==null&&n>=0&&n<=100)return dir&&/\bpontos? percentuais?\b/.test(s)?{type:'volumeDelta',value:dir*n}:{type:'volume',value:n};
  if(n!==null)return {type:'invalid',message:'Informe um volume de 0 a 100%.'};
  if(dir)return {type:'volumeDelta',value:dir*10};
 }
 if(/\b(?:velocidade|ritmo|devagar|rapido|lento|depressa|aceler[ae]|desaceler[ae])\b/.test(s)){
  if(/\b(?:normal|original)\b/.test(s))return {type:'speed',value:1};
  let n=amount(s.includes(' para ')?s.split(' para ').at(-1):s);
  if(n!==null){if(/%|por cento/.test(s))n/=100;
   if(n>=.1&&n<=4)return {type:'speed',value:n};return {type:'invalid',message:'Informe uma velocidade entre 0,1x e 4x.'}}
  if(/\b(?:devagar|lento)\b/.test(s))return {type:'speedDelta',value:-1};
  if(dir||/rapido|depressa/.test(s))return {type:'speedDelta',value:dir||1};
 }
 if(/^(?:avance|avancar|adianta|adiante|adiantar|pule|pular|volte|voltar|retroceda|retroceder|atrase|recu[ae])\b/.test(s)){
  const n=amount(s),back=/^(?:volte|voltar|retroced|atras|recu)/.test(s),factor=/\bminutos?\b/.test(s)?60:1;
  if(n===null||n>=0&&n*factor<=3600)return {type:'seek',value:(back?-1:1)*(n===null?10:n*factor)};
  return {type:'invalid',message:'Informe até 60 minutos para avançar ou voltar.'};
 }
 return {type:'unknown'};
}
if(typeof module==='object'&&module.exports)module.exports={parse,amount,normalize};
if(!root||!root.document)return;
const doc=root.document,Speech=root.SpeechRecognition||root.webkitSpeechRecognition;
let current=null,rec=null,enabled=false,listen=false,restartTimer=null,noticeTimer=null,armedUntil=0,errors=0,observer=null;
let lastMessage='',mode='off';
const help='Diga “Theo, pause”, “Theo, play”, “Theo, volume para 40%”, “Theo, diminua a velocidade”, “Theo, próximo vídeo” ou “Theo, desligue o modo voz”.';
const canUse=()=>enabled&&current?.bar.isConnected&&!doc.hidden;
function draw(){
 if(!current?.bar.isConnected)return;
 const {button,status}=current;
 button.setAttribute('aria-pressed',String(enabled));
 button.dataset.state=mode;button.title=(enabled?'Desativar comandos de voz. ':'Ativar comandos de voz. ')+help;
 button.setAttribute('aria-label',enabled?'Desativar comandos de voz Theo':'Ativar comandos de voz Theo');
 button.querySelector('span').textContent=enabled?(listen?'Theo ouvindo':'Theo · iniciando'):'Theo';
 status.textContent=lastMessage;status.hidden=!lastMessage;
}
function notify(message,duration=3800){
 clearTimeout(noticeTimer);lastMessage=message;draw();
 if(duration)noticeTimer=setTimeout(()=>{lastMessage='';draw()},duration);
}
function off(message='Comandos de voz desligados.'){
 enabled=false;listen=false;mode='off';armedUntil=0;clearTimeout(restartTimer);
 const old=rec;rec=null;if(old)try{old.abort()}catch(_){}
 observer?.disconnect();observer=null;notify(message);
}
function restart(delay){
 clearTimeout(restartTimer);
 if(!canUse()){off();return}
 restartTimer=setTimeout(begin,delay);
}
function run(command){
 if(command.type==='wake'){armedUntil=Date.now()+6500;notify('Pode falar…');return}
 armedUntil=0;
 if(command.type==='stop'){off();return}
 if(command.type==='unknown'){notify('Não entendi o comando. '+help,6500);return}
 if(command.type==='invalid'){notify(command.message);return}
 const c=current;if(!c?.bar.isConnected)return;
 let result;
 try{
  if(command.type==='next'||command.type==='previous')result=c.options.navigate?.(command.type==='next'?1:-1);
  else if(command.type==='play'&&!c.bar.buVoiceActions)result=c.options.play?.();
  else if(command.type==='resume'&&!c.bar.buVoiceActions)result=c.options.resume?.();
  else result=c.bar.buVoiceActions?.(command);
 }catch(_){result='Não foi possível executar este comando.'}
 notify(typeof result==='string'?result:'Dê play na aula e tente novamente.');
}
function begin(){
 if(!canUse()){off();return}
 if(!Speech){off('Reconhecimento de voz indisponível neste navegador. Tente o Chrome.');return}
 if(rec)return;
 let r;
 try{r=new Speech()}catch(_){off('Não foi possível iniciar o reconhecimento de voz.');return}
 rec=r;mode='starting';listen=false;draw();
 r.lang='pt-BR';r.continuous=true;r.interimResults=false;r.maxAlternatives=1;
 r.onstart=()=>{if(rec!==r||!enabled)return;listen=true;mode='listening';draw()};
 r.onresult=e=>{
  if(rec!==r||!canUse())return;errors=0;
  for(let i=e.resultIndex;i<e.results.length;i++){
   if(!e.results[i].isFinal)continue;
   const transcript=e.results[i][0].transcript;
   const c=parse(transcript,Date.now()<armedUntil);if(c)run(c);
   if(!enabled)break;
  }
 };
 let delay=350;
 r.onerror=e=>{
  if(rec!==r||!enabled)return;
  if(['not-allowed','service-not-allowed','audio-capture','language-not-supported'].includes(e.error)){
   off(e.error==='audio-capture'?'Microfone indisponível.':'Permita o microfone ou use um navegador compatível.');return;
  }
  if(e.error==='aborted'||e.error==='no-speech'){delay=600;return}
  errors++;delay=Math.min(4000,600*2**errors);
  if(errors>=4){off('Reconhecimento de voz indisponível. Verifique a conexão e tente novamente.');return}
  notify('Reconectando o microfone…');
 };
 r.onend=()=>{if(rec!==r)return;rec=null;listen=false;mode='starting';draw();if(enabled)restart(delay)};
 try{r.start()}catch(_){rec=null;errors++;if(errors>=4)off('Não foi possível iniciar o microfone.');else restart(900)}
}
function on(){
 if(!Speech){notify('Este navegador não oferece reconhecimento de voz. Tente o Chrome.',6500);return}
 enabled=true;errors=0;mode='starting';armedUntil=0;
 // Só dentro da página e apenas após o toque explícito do usuário.
 observer=new MutationObserver(()=>{if(enabled&&!current?.bar.isConnected)off()});
 observer.observe(doc.body,{childList:true,subtree:true});
 notify(help,8000);begin();
}
function mount(bar,options){
 if(!bar?.parentElement)return;
 let button=bar.parentElement.querySelector(':scope > .bu-voice-toggle'),status=bar.parentElement.querySelector(':scope > .bu-voice-status');
 if(!button){
  button=doc.createElement('button');button.type='button';button.className='bu-voice-toggle';
  button.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-3 0h6"/></svg><span>Theo</span>';
  status=doc.createElement('div');status.className='bu-voice-status';status.setAttribute('role','status');status.hidden=true;
  bar.parentElement.append(button,status);
  button.onclick=()=>{if(current?.bar!==bar)return;if(enabled)off();else on()};
 }
 if(current?.bar!==bar)current={bar,button,status,options:options||{}};
 else if(options)current.options=options;
 draw();
}
doc.addEventListener('visibilitychange',()=>{if(doc.hidden&&enabled)off('Modo voz desligado ao ocultar a página.')});
root.addEventListener('pagehide',()=>{if(enabled)off()});
const style=doc.createElement('style');
style.textContent='.bu-video-stage>.bu-voice-toggle{position:absolute;z-index:8;top:max(8px,env(safe-area-inset-top));right:max(8px,env(safe-area-inset-right));display:flex;align-items:center;gap:5px;padding:6px 9px;min-height:44px;background:#171717d9;color:white;border:1px solid #ffffff55;border-radius:9px;font-size:12px;font-weight:700;line-height:1.1;cursor:pointer;touch-action:manipulation}.bu-video-stage>.bu-voice-toggle[aria-pressed=true]{background:#c66f3b;color:white;border-color:#fff7}.bu-voice-toggle[data-state=listening] svg{filter:drop-shadow(0 0 4px #fff)}.bu-video-stage>.bu-voice-status{position:absolute;z-index:9;top:58px;right:8px;width:max-content;max-width:min(300px,80%);padding:8px 10px;background:#171717ed;color:#fff;border-radius:8px;font-size:.8rem;line-height:1.4;pointer-events:none}.bu-video-stage>.bu-voice-status[hidden]{display:none}.bu-video-stage.bu-video-capturing>:is(.bu-voice-toggle,.bu-voice-status){visibility:hidden}';
doc.head.append(style);
root.BUVideoVoice={mount,notice:notify,isEnabled:()=>enabled};
})(typeof window==='object'?window:null);

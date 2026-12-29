/* Private encrypted study backup. No credentials or plaintext are sent to GitHub. */
(function(){
 'use strict';
 const endpoint='https://banco-unificado-sync.robsson305.workers.dev/';
 const enc=new TextEncoder(),dec=new TextDecoder();
 let key=null,token='',base=0,baseline=null,baseData=null,timer=0,busy=false,enabled=false,pending=false,epoch=0,status='',remember=false,ready=false,readyPromise=null,debounce=0,queued=false,interaction=0,foregroundQueued=false,reloading=false;
 const excluded=k=>/^(bu3-(bkp-|lei-dispositivo$|professor-float|professor-voice|synced$|sync-|gh-bkp$))/.test(k)||/token|api.?key|secret|senha|password/i.test(k);
 const valid=k=>typeof k==='string'&&k.startsWith('bu3-')&&!excluded(k);
 function snapshot(){const out={};const keys=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(valid(k))keys.push(k);}for(const k of keys.sort())out[k]=localStorage.getItem(k);return out;}
 function canonical(x){return JSON.stringify(Object.fromEntries(Object.entries(x).sort(([a],[b])=>a.localeCompare(b))));}
 function b64(x){let s='';for(let i=0;i<x.length;i+=16384)s+=String.fromCharCode(...x.subarray(i,i+16384));return btoa(s);}
 function un64(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0));}
 async function derive(password){const material=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:enc.encode('Banco-Unificado-sync-2026-v1'),iterations:310000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
 async function pack(data){let bytes=enc.encode(JSON.stringify({version:1,dados:data}));let flag=0;if(typeof CompressionStream==='function'){bytes=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());flag=1;}const iv=crypto.getRandomValues(new Uint8Array(12));const sealed=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:Uint8Array.of(flag)},key,bytes));const payload=new Uint8Array(13+sealed.length);payload[0]=flag;payload.set(iv,1);payload.set(sealed,13);const out=b64(payload);if(out.length>1550000)throw Error('Backup excede o limite do servidor; nada foi enviado.');return out;}
 async function unpack(payload){const bytes=un64(payload),flag=bytes[0];if(bytes.length<30||![0,1].includes(flag))throw Error('Backup inválido.');let plain;try{plain=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(1,13),additionalData:Uint8Array.of(flag)},key,bytes.slice(13)));}catch(_){throw Error('Senha de criptografia incorreta ou backup inválido.');}if(flag===1){if(typeof DecompressionStream!=='function')throw Error('Navegador não suporta este backup.');plain=new Uint8Array(await new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());}const d=JSON.parse(dec.decode(plain));if(d.version!==1||!d.dados||typeof d.dados!=='object'||Array.isArray(d.dados)||!Object.entries(d.dados).every(([k,v])=>valid(k)&&typeof v==='string'))throw Error('Formato de backup inválido.');return d.dados;}
 async function api(method='GET',body){let r;try{r=await fetch(endpoint,{method,headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(20000)});}catch(_){throw Error('Servidor privado ainda indisponível ou sem conexão.');}if(r.status===409)throw Error('Outro aparelho enviou uma versão nova. Confira antes de substituir.');if(!r.ok)throw Error('Servidor retornou HTTP '+r.status+'.');const d=await r.json();if(!Number.isSafeInteger(d.revision)||d.revision<0)throw Error('Resposta inválida do servidor.');return d;}

 const ARCH='bu3-merge-archive-v1';
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const clean=k=>!['__proto__','constructor','prototype'].includes(k);
 const stable=x=>Array.isArray(x)?x.map(stable):obj(x)?Object.fromEntries(Object.keys(x).filter(clean).sort().map(k=>[k,stable(x[k])])):x;
 const eq=(a,b)=>JSON.stringify(stable(a))===JSON.stringify(stable(b));
 const read=x=>{try{return JSON.parse(x)}catch(_){return x}};
 const stamp=x=>obj(x)?Number(x.atualizado||x.t||x.ultima||x.updatedAt||0)||0:0;
 // Preserve multiplicities for historical attempts; never sum identical copies of a shared history.
 function union(a,b,id=x=>JSON.stringify(stable(x))){
  const out=a.slice(),counts=new Map(),seen=new Map();
  for(const x of a){const k=id(x);counts.set(k,(counts.get(k)||0)+1);}
  for(const x of b){const k=id(x),n=(seen.get(k)||0)+1;seen.set(k,n);if(n>(counts.get(k)||0))out.push(x);}
  return out;
 }
 function mergeSnapshots(local,remote,ancestor=null){
  const conflicts=[],out=Object.create(null);
  function conflict(path,l,r,preferLocal){conflicts.push({path,local:l===undefined?null:l,remote:r===undefined?null:r,localAbsent:l===undefined,remoteAbsent:r===undefined});return preferLocal?l:r;}
  function merge(l,r,a,path,known,preferLocal=false){
   if(eq(l,r))return l;
   if(known){if(eq(l,a))return r;if(eq(r,a))return l;}
   if(l===undefined)return known&&a!==undefined?conflict(path,l,r,preferLocal):r;
   if(r===undefined)return known&&a!==undefined?conflict(path,l,r,preferLocal):l;
   if(obj(l)&&obj(r)){
    if(stamp(l)!==stamp(r)&&Math.max(stamp(l),stamp(r))>0&&!/^bu3-st-/.test(path))return stamp(l)>stamp(r)?l:r;
    const o=Object.create(null),ka=new Set([...Object.keys(l),...Object.keys(r),...(obj(a)?Object.keys(a):[])]);
    for(const k of ka){if(!clean(k))continue;const v=merge(l[k],r[k],obj(a)?a[k]:undefined,path+'/'+k,known,preferLocal);if(v!==undefined)o[k]=v;}return o;
   }
   return conflict(path,l,r,preferLocal);
  }
  const keys=new Set([...Object.keys(local),...Object.keys(remote),...Object.keys(ancestor||{})]);
  for(const k of keys){
   if(!valid(k)||k===ARCH)continue;
   const l=local[k],r=remote[k],a=ancestor?.[k],known=ancestor!==null;
   if(l===r){if(l!==undefined)out[k]=l;continue;}
   if(known&&l===a){if(r!==undefined)out[k]=r;continue;}
   if(known&&r===a){if(l!==undefined)out[k]=l;continue;}
   if(l===undefined||r===undefined){const v=merge(l,r,a,k,known,l!==undefined);if(v!==undefined)out[k]=v;continue;}
   const lv=read(l),rv=read(r),av=read(a);let v;
   if(k==='bu3-orientador-v1'&&obj(lv)&&obj(rv)){
    // A resume pointer is atomic. Never merge the route from one device with the scroll from another.
    const time=x=>Number(x.updatedAt||x.pending?.t||0);
    v=time(lv)>time(rv)?lv:rv;
   }else if(/^bu3-plano-diario-v1:[a-z0-9]+:selecao$/.test(k)&&obj(lv)&&obj(rv)){
    // Preserve an atomic train/fix split; archive competing offline choices.
    v=conflict(k,lv,rv,Number(lv.updatedAt||0)<Number(rv.updatedAt||0));
   }else if(/^bu3-cadernoVideoPos-v1:[A-Za-z0-9_-]{11}$/.test(k)&&obj(lv)&&obj(rv)){
    // Keep reading anchor atomic and bookmark atomic independently.
    const posL=Number(lv.updatedAt||0),posR=Number(rv.updatedAt||0),basePos=posL>=posR?lv:rv;
    const mkL=Number(lv.marcaAt||lv.updatedAt||0),mkR=Number(rv.marcaAt||rv.updatedAt||0);
    const hasMkL=obj(lv.marca),hasMkR=obj(rv.marca);
    v={...basePos};
    if(hasMkL&&hasMkR){if(mkL>=mkR){v.marca=lv.marca;v.marcaAt=lv.marcaAt||mkL}else{v.marca=rv.marca;v.marcaAt=rv.marcaAt||mkR}}
    else if(hasMkL){v.marca=lv.marca;v.marcaAt=lv.marcaAt||mkL}
    else if(hasMkR){v.marca=rv.marca;v.marcaAt=rv.marcaAt||mkR}
    else{delete v.marca;delete v.marcaAt}
    v.updatedAt=Math.max(posL,posR);
   }else if(/^bu3-cadernoVideoMarcas-v1:[A-Za-z0-9_-]{11}$/.test(k)&&obj(lv)&&obj(rv)){
    // Merge highlights, ink and notes per block without losing edits made on different blocks.
    const pbL=obj(lv.porBloco)?lv.porBloco:{},pbR=obj(rv.porBloco)?rv.porBloco:{},pbA=obj(av?.porBloco)?av.porBloco:{};
    const porBloco=Object.create(null);
    const outM=Object.create(null);
    const pick=(tipo,id,lVal,rVal,aVal)=>{
     if(eq(lVal,rVal))return lVal;
     if(known&&eq(lVal,aVal))return rVal;
     if(known&&eq(rVal,aVal))return lVal;
     if(lVal===undefined)return known&&aVal!==undefined?conflict(k+'/'+tipo+'/'+id,lVal,rVal,false):rVal;
     if(rVal===undefined)return known&&aVal!==undefined?conflict(k+'/'+tipo+'/'+id,lVal,rVal,true):lVal;
     const tl=Number(pbL[tipo+':'+id]||lv.updatedAt||0),tr=Number(pbR[tipo+':'+id]||rv.updatedAt||0);
     if(tl!==tr)return tl>tr?lVal:rVal;
     if(tipo==='ink'&&Array.isArray(lVal)&&Array.isArray(rVal))return union(rVal,lVal);
     return conflict(k+'/'+tipo+'/'+id,lVal,rVal,Number(lv.updatedAt||0)>=Number(rv.updatedAt||0));
    };
    for(const [campo,tipo] of [['hl','hl'],['ink','ink'],['notas','nota'],['inkMeta','inkMeta']]){
     const ml=obj(lv[campo])?lv[campo]:{},mr=obj(rv[campo])?rv[campo]:{},ma=obj(av?.[campo])?av[campo]:{};
     const ids=new Set([...Object.keys(ml),...Object.keys(mr),...Object.keys(ma)]);
     const res=Object.create(null);
     for(const id of ids){
      if(!clean(id))continue;
      const val=pick(tipo,id,ml[id],mr[id],ma[id]);
      if(val!==undefined)res[id]=val;
      const pt=Math.max(Number(pbL[tipo+':'+id]||0),Number(pbR[tipo+':'+id]||0),Number(pbA[tipo+':'+id]||0));
      if(pt>0)porBloco[tipo+':'+id]=pt;
     }
     if(Object.keys(res).length)outM[campo]=res;
    }
    if(Object.keys(porBloco).length)outM.porBloco=porBloco;
    outM.updatedAt=Math.max(Number(lv.updatedAt||0),Number(rv.updatedAt||0));
    v=outM;
   }else if(k.startsWith('bu3-professor-chat-v1:')&&Array.isArray(lv?.entries)&&Array.isArray(rv?.entries)){
    const entries=new Map();
    for(const e of [...lv.entries,...rv.entries])if(obj(e)&&typeof e.id==='string'&&typeof e.text==='string'&&(!entries.has(e.id)||Number(e.t||0)>=Number(entries.get(e.id).t||0)))entries.set(e.id,e);
    let size=0;const recent=[...entries.values()].sort((a,b)=>(a.t||0)-(b.t||0)).slice(-24).reverse().filter(e=>{size+=e.text.length;return size<=18000;}).reverse();
    v={entries:recent,updatedAt:Math.max(lv.updatedAt||0,rv.updatedAt||0)};
   }else if(k==='bu3-trilha-dpe-v1'&&obj(lv)&&obj(rv)){
    v=Object.create(null);
    for(const id of new Set([...Object.keys(lv),...Object.keys(rv)])){
     if(!clean(id))continue;
     const l=lv[id],r=rv[id];
     if(!obj(l)||!obj(r)){v[id]=l||r;continue;}
     const both={...r,...l},newer=Number(l.updatedAt||0)>Number(r.updatedAt||0)?l:r;
     v[id]={...both,...newer,artigosLidos:{...r.artigosLidos,...l.artigosLidos},round:Math.max(l.round||0,r.round||0)};
     for(const aid of new Set([...Object.keys(l.artigosLidos||{}),...Object.keys(r.artigosLidos||{})]))if(clean(aid)&&(l.artigosLidos?.[aid]===true||r.artigosLidos?.[aid]===true))v[id].artigosLidos[aid]=true;
     if(l.primeiraPassagem||r.primeiraPassagem)v[id].primeiraPassagem=true;
     // Preserve independently completed articles and theory; an explicit newer reset is honored by three-way merge when only one side changed.
     v[id].lido=!!(l.lido||r.lido);
     // A posição temática é atômica e tem relógio próprio; outras anotações não a sobrescrevem.
     const lp=l.aulaTematicaV2,rp=r.aulaTematicaV2;if(obj(lp)||obj(rp)){const selected=!obj(lp)?rp:!obj(rp)?lp:Number(lp.updatedAt||0)>Number(rp.updatedAt||0)?lp:rp;v[id].aulaTematicaV2=selected;if(id==='cf18')v[id].aulaTematicaEtapa=selected.next;}
    }
   }else if(k==='bu3-lei-seca-v1'&&obj(lv)&&obj(rv)&&typeof window.leiMesclar==='function'){
    try{v=window.leiMesclar(JSON.parse(l),JSON.parse(r));}catch(_){v=merge(lv,rv,av,k,known);}
   }else if(/^bu3-lei-diagnostico(?:-reserva)?-v1$/.test(k)&&typeof window.leiDiagMesclar==='function'){
    v=window.leiDiagMesclar(lv,rv);
   }else if(k==='bu3-log'&&Array.isArray(lv)&&Array.isArray(rv)){
    v=union(rv,lv).sort((x,y)=>String(x.d||'').localeCompare(String(y.d||'')));
   }else if(['bu3-err','bu3-fav','bu3-rvl','bu3-red'].includes(k)&&Array.isArray(lv)&&Array.isArray(rv)){
    const identity=x=>JSON.stringify(k==='bu3-err'?[x.q,x.r,x.day,x.k]:k==='bu3-red'?[x.id]:k==='bu3-fav'?[x.q]:[x.q,x.r]);
    const map=x=>Object.fromEntries(x.map(y=>[identity(y),y]));
    const merged=merge(map(lv),map(rv),Array.isArray(av)?map(av):undefined,k,known);
    v=Object.values(merged||{});
   }else if(k==='bu3-qimp'&&obj(lv)&&obj(rv)){
    v={...merge(lv,rv,av,k,known),provas:union(rv.provas||[],lv.provas||[],x=>x.id),questoes:union(rv.questoes||[],lv.questoes||[],x=>x.id)};
   }else if(/^bu3-st-/.test(k)&&obj(lv)&&obj(rv)){
    // Position and timer travel together; merge individual answers/marks from both devices.
    const newer=stamp(lv)>stamp(rv)?lv:rv,other=newer===lv?rv:lv;
    v={...other,...newer};
    const maps=['ans','sent','logged','mk','sk','cut','vx','hist','why','conf','confSent','rv','qt','us'];
    for(const f of maps){const m=merge(lv[f],rv[f],obj(av)?av[f]:undefined,k+'/'+f,known,newer===lv);if(m!==undefined)v[f]=m;else delete v[f];}
    for(const [q,answer] of Object.entries(v.sent||{})){if(own(v.ans||{},q))v.ans[q]=answer;}
    // Do not silently combine different rounds/positions without keeping the originals.
    if((lv.qs&&rv.qs&&!eq(lv.qs,rv.qs))||lv.fin!==rv.fin||conflicts.some(x=>x.path.startsWith(k+'/'))){conflicts.push({path:k,local:lv,remote:rv});}
   }else v=merge(lv,rv,av,k,known,stamp(lv)>stamp(rv));
   if(v!==undefined)out[k]=JSON.stringify(v);
  }
  const archived=union(Array.isArray(read(remote[ARCH]))?read(remote[ARCH]):[],Array.isArray(read(local[ARCH]))?read(local[ARCH]):[]);
  if(conflicts.length&&!archived.some(x=>eq(x.items,conflicts)))archived.push({time:new Date().toISOString(),items:conflicts});
  // Keep the block consistent with the most recent atomic resume pointer.
  const guide=read(out['bu3-orientador-v1']);if(guide?.pending?.block)out['bu3-orientador-bloco-v1']=JSON.stringify(guide.pending.block);
  if(archived.length)out[ARCH]=JSON.stringify(archived);
  return {data:out,conflicts:conflicts.length};
 }
 function paintShortcut(){const b=document.getElementById('bu-home-sync');if(!b)return;const label=b.querySelector('span');const t=status||'Sincronizar tablet e celular';const ok=/^(Sincronizado|Integrado|Progresso dos dois aparelhos integrado)/.test(t);const wait=busy||/^(Sincronizando|Conectado\. Verificando)/.test(t);b.dataset.syncState=wait?'busy':ok?'ok':'idle';b.title=t;b.setAttribute('aria-label','Sincronizar tablet e celular. '+t);if(label)label.textContent=wait?'Enviando…':ok?'Sincronizado':'Sincronizar';}
 function message(t){status=t;const node=document.getElementById('bu-sync-status');if(node)node.textContent=t;const badge=document.getElementById('bu-sync-badge');if(badge)badge.textContent=t;paintShortcut();}
 function backup(data,name='banco-unificado-antes-da-nuvem'){const u=URL.createObjectURL(new Blob([JSON.stringify({app:'banco-unificado',versao:4,dados:data})],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=name+'-'+Date.now()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);}
 async function integrateFile(file){
  if(!file||busy||reloading)return;
  busy=true;
  try{
   const j=JSON.parse(await file.text());
   if(j?.app!=='banco-unificado'||!obj(j.dados))throw Error('Selecione um backup completo do Banco Unificado (.json).');
   const incoming=Object.fromEntries(Object.entries(j.dados).filter(([k,v])=>valid(k)&&typeof v==='string'));
   if(!Object.keys(incoming).length)throw Error('O arquivo não contém progresso de estudo.');
   window.BUStudy?.flush?.();
   const local=snapshot(),merged=mergeSnapshots(local,incoming,null);
   if(canonical(merged.data)===canonical(local)){message('Este aparelho já contém os dados desse backup.');return;}
   if(!confirm('Integrar o backup do outro aparelho com o progresso atual? Uma cópia de segurança será baixada antes de aplicar.'))return;
   backup(local,'banco-unificado-antes-da-integracao');
   restore(merged.data,local);window.BUStudy?.beforeRestore?.();
   message('Backup integrado. O progresso dos dois aparelhos foi reunido.');
   reloading=true;location.replace(location.pathname+location.search+'#home');location.reload();
  }catch(e){message(e.message||'Não foi possível integrar o arquivo.');}finally{busy=false;}
 }
 function db(){return new Promise((resolve,reject)=>{const q=indexedDB.open('banco-unificado-sync-private',1);q.onupgradeneeded=()=>q.result.createObjectStore('private');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});}
 async function storage(mode,fn){const d=await db();try{return await new Promise((resolve,reject)=>{const tx=d.transaction('private',mode),q=fn(tx.objectStore('private'));tx.oncomplete=()=>resolve(q.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Armazenamento interrompido.'));});}finally{d.close();}}
 async function persist(){
  if(!remember||!key)return;
  const wrap=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  const iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},wrap,enc.encode(token));
  await storage('readwrite',s=>s.put({key,wrap,iv,cipher,base,baseData},'session'));
 }
 async function forget(){try{await storage('readwrite',s=>s.delete('session'));}catch(_){}}
 function stop(){clearInterval(timer);clearTimeout(debounce);debounce=0;queued=false;timer=0;enabled=false;key=null;token='';base=0;baseline=null;baseData=null;pending=false;remember=false;epoch++;}
 async function lock(){stop();await forget();message('Desconectado neste aparelho.');}
 function aligned(data,revision){const next=canonical(data),changed=base!==revision||baseline!==next;base=revision;baseData=data;baseline=next;pending=false;if(changed)persist().catch(()=>message('Sincronização ativa, mas não foi possível guardar a conexão neste aparelho.'));}
 async function upload(data,rev){const payload=await pack(data);const result=await api('POST',{base:rev,payload});aligned(data,result.revision);message('Sincronizado · revisão '+base+'.');}
 function safeRoute(){return ['', '#home','#perfil'].includes(location.hash)&&!document.hidden&&!document.querySelector('dialog[open],#dlg:not([hidden])');}
 function showPending(){pending=true;message('Progresso do outro aparelho disponível. Volte à tela inicial para integrar ou use Sincronizar agora.');}
 function notify(k){if(!enabled||!valid(k)||!(/^(bu3-(orientador-v1|orientador-bloco-v1|retomadas-v1|trilha-dpe-v1|vtrilhaDone|teoria-escrita-v1|teoria-marcas-v1-.*|lei-seca-v1|lei-diagnostico.*|log|st-.*|aulas-basicas-v1|professor-didatica-v1|professor-chat-v1:.*|plano-diario-v1:.*))$/.test(k)))return;clearTimeout(debounce);debounce=setTimeout(()=>check(),900);}
 function restore(data,old){
  // Keep an independent encrypted-cloud version and make local replacement reversible.
  try{for(const k of Object.keys(old))if(!own(data,k))localStorage.removeItem(k);for(const [k,v] of Object.entries(data))if(old[k]!==v)localStorage.setItem(k,v);}
  catch(e){for(const k of Object.keys(data))if(!own(old,k))localStorage.removeItem(k);for(const [k,v] of Object.entries(old))localStorage.setItem(k,v);throw Error('Sem espaço local. O progresso original foi preservado; exporte um backup.');}
 }
 async function check(manual=false,startup=false,foreground=false){
  if(!key||reloading)return;if(busy){queued=true;if(foreground)foregroundQueued=true;return;}busy=true;if(manual)message('Sincronizando tablet e celular…');const session=epoch,activity=interaction;
  const canApply=()=>startup||safeRoute()||(foreground&&!document.hidden);
  try{
   if(manual)window.BUStudy?.flush?.();
   const remote=await api();if(session!==epoch)return;
   const data=remote.revision===0?{}:await unpack(remote.payload);
   const local=snapshot(),finger=canonical(local),remoteFinger=canonical(data);
   if(finger===remoteFinger){aligned(local,remote.revision);message('Sincronizado · revisão '+base+'.');return;}
   if(remote.revision===0||(baseData!==null&&remote.revision===base&&remoteFinger===baseline)){await upload(local,remote.revision);return;}
   // Incoming changes must not overwrite live in-memory quiz/lesson state.
   if(manual&&!safeRoute()&&!confirm('Salvar a atividade atual e integrar os dados dos dois aparelhos? A página será recarregada.')){showPending();return;}
   const ancestor=baseData!==null&&remote.revision>=base?baseData:null;
   const merged=mergeSnapshots(local,data,ancestor);
   // First reconcile the durable cloud copy using revision compare-and-swap.
   let revision=remote.revision;
   if(canonical(merged.data)!==remoteFinger){const payload=await pack(merged.data);if(session!==epoch||canonical(snapshot())!==finger){queued=true;return;}const result=await api('POST',{base:remote.revision,payload});revision=result.revision;}
   if(session!==epoch)return;
   if(canonical(snapshot())!==finger){queued=true;return;}
   // Publish the merged durable copy even during a lesson, but never replace the live screen during active study.
   if(canonical(merged.data)!==finger&&!manual&&(!canApply()||(!startup&&interaction!==activity))){showPending();return;}
   if(canonical(merged.data)!==finger){
    restore(merged.data,local);window.BUStudy?.beforeRestore?.();
    base=revision;baseData=merged.data;baseline=canonical(merged.data);pending=false;
    message(merged.conflicts?'Integrado. Versões divergentes guardadas no histórico de sincronização.':'Progresso dos dois aparelhos integrado.');
    if(remember){try{await persist();}catch(_){message('Progresso integrado. Reconecte após recarregar.');}}
    // Start at the orientador, not at the outdated article hash from this device.
    reloading=true;location.replace(location.pathname+location.search+'#home');location.reload();return;
   }
   aligned(merged.data,revision);
   message(merged.conflicts?'Integrado · versões divergentes preservadas no histórico.':'Sincronizado · revisão '+base+'.');
  }catch(e){message(e.message||'Falha na sincronização.');}finally{busy=false;paintShortcut();if(queued&&enabled&&!reloading){queued=false;const fg=foregroundQueued,at=interaction;foregroundQueued=false;clearTimeout(debounce);debounce=setTimeout(()=>check(false,false,fg&&interaction===at),1000);}}
 }
 function startAuto(){enabled=true;clearInterval(timer);timer=setInterval(()=>{if(enabled&&!document.hidden)check();},10000);}
 async function resume(startup=false){
  if(ready)return readyPromise;ready=true;
  readyPromise=(async()=>{
  try{const saved=await storage('readonly',s=>s.get('session'));if(!saved||key)return;const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:saved.iv},saved.wrap,saved.cipher);key=saved.key;token=dec.decode(plain);remember=true;base=saved.base||0;baseData=saved.baseData||null;baseline=baseData?canonical(baseData):null;startAuto();message('Conectado. Verificando progresso…');await check(false,startup);}
  catch(_){message('Conecte a nuvem privada neste aparelho para sincronizar.');}
  })();return readyPromise;
 }
 function mount(host){if(!host)return;host.innerHTML='<h2>Sincronização privada · tablet e celular</h2><p class="mut">Use as mesmas duas chaves nos aparelhos. O progresso é criptografado antes de sair do navegador; as chaves não vão para o GitHub.</p><label>Chave de acesso<input id="bu-sync-token" class="inp" type="password" autocomplete="off"></label><label>Senha de criptografia (mínimo 32 caracteres)<input id="bu-sync-pass" class="inp" type="password" autocomplete="off"></label><label><input type="checkbox" id="bu-sync-remember" checked> Manter conectado neste aparelho pessoal</label><div class="row"><button id="bu-sync-unlock" class="btn">Conectar e integrar</button><button id="bu-sync-lock" class="sm">Desconectar</button></div><p id="bu-sync-status" role="status" class="mut"></p><div class="row"><button id="bu-sync-check" class="btn">Sincronizar agora</button><button id="bu-sync-archive" class="sm">Baixar versões divergentes</button></div><label for="bu-sync-file">Integrar backup do outro aparelho (sem substituir o atual)</label><input id="bu-sync-file" class="inp" type="file" accept=".json,.txt,application/json,text/plain"><button id="bu-sync-import" class="btn ghost">Integrar backup do tablet ou celular</button><p class="mut">Não precisa de conexão à nuvem para integrar um arquivo de backup. Exporte o arquivo pelo Perfil no outro aparelho.</p><p class="mut">Envio automático após alterações de estudo, com conferência a cada 10 segundos enquanto o app está aberto. Ao abrir, o progresso local aparece primeiro e a nuvem é conferida em segundo plano. A integração automática espera uma tela segura e não interrompe o estudo ativo. Durante o estudo ativo, o envio continua sem trocar sua tela. Se houver divergências no mesmo item, as duas versões ficam preservadas no arquivo de histórico. Faça também backups periódicos pelo Perfil.</p>';
  const get=id=>document.getElementById(id);
  get('bu-sync-unlock').onclick=async()=>{if(busy)return;const a=get('bu-sync-token').value.trim(),p=get('bu-sync-pass').value,keep=get('bu-sync-remember').checked;if(a.length<32||p.length<32||a===p){message('Use duas chaves distintas de pelo menos 32 caracteres.');return;}busy=true;try{if(key){message('Já conectado neste aparelho. Use Sincronizar agora ou desconecte explicitamente para trocar as chaves.');return;}key=await derive(p);token=a;const remote=await api();if(remote.payload)await unpack(remote.payload);remember=keep;await persist();startAuto();get('bu-sync-token').value='';get('bu-sync-pass').value='';message('Conectado. Integrando progresso…');}catch(e){stop();message(e.message+' As chaves continuam nos campos para tentar novamente sem redigitar.');}finally{busy=false;}if(key)await check(true);};
  get('bu-sync-lock').onclick=()=>{if(!busy)lock();};
  get('bu-sync-check').onclick=()=>{if(!key){message('Conecte primeiro com as mesmas chaves do outro aparelho.');return;}check(true);};
  get('bu-sync-import').onclick=()=>{const f=get('bu-sync-file').files[0];if(!f){message('Selecione o arquivo de backup do outro aparelho.');return;}integrateFile(f);};
  get('bu-sync-archive').onclick=()=>{const raw=localStorage.getItem(ARCH);if(!raw){message('Não há versões divergentes arquivadas.');return;}backup({[ARCH]:raw},'banco-unificado-versoes-divergentes');};
  message(status||(key?'Conectado · revisão '+base:'Conecte os dois aparelhos com as mesmas chaves.'));
 }
 async function quick(){await resume();if(!key){message('Conecte primeiro com as mesmas chaves do outro aparelho.');return {connected:false,status};}if(busy){queued=true;message('Sincronização em andamento; os dados serão conferidos novamente.');return {connected:true,status};}await check(true);return {connected:true,status};}
 window.BUSync={mount,lock,notify,paintShortcut,quick,prepare:async()=>{await resume(false);return !reloading;},check:()=>check(true)};
 document.addEventListener('pointerdown',()=>{interaction++;},{capture:true,passive:true});
 document.addEventListener('keydown',()=>{interaction++;},{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(enabled){if(document.hidden)window.BUStudy?.flush?.();clearTimeout(debounce);check(false,false,!document.hidden);}});
 window.addEventListener('pagehide',()=>{if(enabled){window.BUStudy?.flush?.();check();}});
 window.addEventListener('online',()=>{if(enabled)check();});
 window.addEventListener('hashchange',()=>{if(enabled){clearTimeout(debounce);debounce=setTimeout(()=>check(),500);}});
 window.addEventListener('pageshow',e=>{if(enabled)check(false,false,!!e.persisted);});
})();

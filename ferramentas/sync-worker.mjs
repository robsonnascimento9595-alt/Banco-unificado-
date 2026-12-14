/* Separate Worker: banco-unificado-sync. Bind D1 as DB and set SYNC_ACCESS_TOKEN as Secret. */
const ORIGIN='https://robsonnascimento9595-alt.github.io';
const MAX=1600000;
export default {async fetch(req,env){
 const headers={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type','Cache-Control':'no-store','Content-Type':'application/json','Vary':'Origin'};
 const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers});
 if(req.headers.get('Origin')!==ORIGIN)return reply({error:'origin'},403);
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(!env.DB||typeof env.SYNC_ACCESS_TOKEN!=='string'||env.SYNC_ACCESS_TOKEN.length<32)return reply({error:'configuration'},503);
 const hash=async x=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x)));
 const a=await hash(req.headers.get('Authorization')||''),b=await hash('Bearer '+env.SYNC_ACCESS_TOKEN);let diff=0;for(let i=0;i<a.length;i++)diff|=a[i]^b[i];
 if(diff)return reply({error:'unauthorized'},401);
 try{
  if(req.method==='GET'){
   const row=await env.DB.prepare('SELECT revision, payload FROM study_sync WHERE id=1').first();
   return reply(row||{revision:0,payload:null});
  }
  if(req.method!=='POST')return reply({error:'method'},405);
  if(Number(req.headers.get('Content-Length')||0)>MAX+1024)return reply({error:'size'},413);
  const raw=await req.text();if(raw.length>MAX+1024)return reply({error:'size'},413);
  let d;try{d=JSON.parse(raw)}catch(_){return reply({error:'json'},400)}
  if(!Number.isSafeInteger(d.base)||d.base<0||typeof d.payload!=='string'||d.payload.length<20||d.payload.length>MAX||!/^[A-Za-z0-9+/=]+$/.test(d.payload))return reply({error:'invalid'},400);
  await env.DB.prepare('INSERT OR IGNORE INTO study_sync(id,revision,payload) VALUES(1,0,NULL)').run();
  const r=await env.DB.prepare('UPDATE study_sync SET revision=revision+1,payload=? WHERE id=1 AND revision=?').bind(d.payload,d.base).run();
  if(r.meta.changes!==1)return reply({error:'conflict'},409);
  return reply({revision:d.base+1});
 }catch(_){return reply({error:'database'},503);}
}};

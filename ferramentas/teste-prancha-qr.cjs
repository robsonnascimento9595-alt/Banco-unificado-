/* Regressão do pareamento local por QR, sem rede ou dependências. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const qr=await import('../prancha-qr.js');
 const base='https://robsonnascimento9595-alt.github.io/Banco-unificado-/index.html';
 const sid='0123456789abcdef0123456789abcdef';
 const offer={type:'offer',sdp:'v=0\r\no=- 12345 2 IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\na=ice-ufrag:K38G\r\na=ice-pwd:ZmjUxmH3XqEvRAQ6SZmV\r\na=fingerprint:sha-256 '+Array(32).fill('D7').join(':')+'\r\n'+Array.from({length:8},(_,i)=>'a=candidate:'+i+' 1 udp 2122260223 100.73.41.'+i+' 5500'+i+' typ host generation 0\r\n').join('')};
 const payload=await qr.packDescription(offer),link=qr.pairLink(base,'o',sid,payload);
 assert(link.includes('prancha.html#o='));
 assert.deepEqual(qr.parsePair(link,base),{kind:'o',sid,payload});
 assert.deepEqual(await qr.unpackDescription(payload,'offer'),offer);
 await assert.rejects(()=>qr.unpackDescription(payload,'answer'),/incorreto/);
 assert.equal(qr.parsePair(link.replace('robsonnascimento9595-alt.github.io','example.org'),base),null);
 assert.equal(qr.parsePair(link.replace(sid,'abc'),base),null);
 assert.equal(qr.parsePair(link+'&a='+payload,base),null);
 const original=global.CompressionStream;global.CompressionStream=undefined;
 const raw=await qr.packDescription(offer);global.CompressionStream=original;
 assert.deepEqual(await qr.unpackDescription(raw,'offer'),offer);
 const blocks=[];const canvas={getContext:()=>({fillStyle:'',fillRect(...args){blocks.push(args)}})};
 const modules=qr.drawQR(canvas,link);
 assert(modules>21&&modules<=177);assert.equal(canvas.width,(modules+8)*5);assert(blocks.length>100);
 assert.deepEqual(blocks[0],[0,0,canvas.width,canvas.height]);
 if(process.env.BU_QR_TEST_IMAGE){
  const n=canvas.width,buf=Buffer.alloc(n*n,255);
  for(const [x,y,w,h] of blocks.slice(1))for(let i=y;i<y+h;i++)buf.fill(0,i*n+x,i*n+x+w);
  fs.writeFileSync(process.env.BU_QR_TEST_IMAGE,Buffer.concat([Buffer.from('P5\n'+n+' '+n+'\n255\n'),buf]));
  fs.writeFileSync(process.env.BU_QR_TEST_IMAGE+'.txt',link);
 }
 const app=fs.readFileSync(path.join(__dirname,'../prancha-remota.js'),'utf8');
 assert.match(app,/RTCPeerConnection\(\{iceServers:\[\]\}\)/);
 assert.match(app,/new BroadcastChannel\(relayName\)/);
 assert.match(app,/getUserMedia/);
 assert.match(app,/stopScan\(\);/);
 assert.match(app,/prancha-manual/);
 assert.match(app,/data-command="undo"/);
 assert.match(app,/data-command="next"/);
 assert.match(app,/data-mode="erase"/);
 assert.match(app,/function fromPhone/);
 console.log('OK: QR local, compactação, validação de sessão/origem/tipo e controles existentes.');
})().catch(e=>{console.error(e);process.exitCode=1});

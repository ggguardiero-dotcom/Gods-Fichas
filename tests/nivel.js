// Testa o limite de dB dos sons: medição na importação, ajuste em dB, limitador e envio do ajuste para a sala.
const {chromium}=require('playwright');const path=require('path');const url=require('url');
const URL=url.pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const W=ms=>new Promise(r=>setTimeout(r,ms));let falhas=0;
const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)falhas++};
(async()=>{const br=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const p=await br.newPage({viewport:{width:1200,height:800}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'#teste=nivel');await W(500);await p.mouse.click(5,5);await W(300);
await p.evaluate(()=>{
 window.mkwav=(fn,secs=1,nch=1,sr=22050)=>{const n=Math.round(secs*sr),b=new ArrayBuffer(44+n*nch*2),v=new DataView(b),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n*nch*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,nch,true);v.setUint32(24,sr,true);v.setUint32(28,sr*nch*2,true);v.setUint16(32,nch*2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*nch*2,true);
  for(let i=0;i<n;i++)for(let c=0;c<nch;c++){const x=Math.max(-1,Math.min(1,fn(i,sr)));v.setInt16(44+(i*nch+c)*2,Math.round(x*32767),true)}
  let s='';const u=new Uint8Array(b);for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return{dat:'data:audio/wav;base64,'+btoa(s),bytes:u}};
 window.sine=a=>(i,sr)=>a*Math.sin(2*Math.PI*440*i/sr)});
// 1) medição
const m=await p.evaluate(async()=>{const r={},A=async(k,w)=>{r[k]=await sndAnalyze(w.dat)};
 await A('alto',mkwav(sine(.99)));await A('baixo',mkwav(sine(.02)));await A('medio',mkwav(sine(.08)));await A('mudo',mkwav(()=>0));await A('estereo',mkwav(sine(.99),1,2));
 await A('pico',mkwav((i,sr)=>.05*Math.sin(2*Math.PI*440*i/sr)+(i>=1000&&i<1066?.9*Math.sin(2*Math.PI*1000*i/sr):0)));
 await A('curto',mkwav((i,sr)=>i<sr*.2?.5*Math.sin(2*Math.PI*440*i/sr):0,2));
 r.lixo=await sndAnalyze('data:audio/wav;base64,AAAA');r.naoaudio=await sndAnalyze('oi');return r});
ok(m.alto<=-14&&m.alto>=-16,'som muito alto é abaixado (sine a 0,99 → '+m.alto+' dB)');
ok(m.baixo==12,'som muito baixo sobe até o limite de +12 dB ('+m.baixo+' dB)');
ok(Math.abs(m.medio-6.9)<.4,'som médio vai para o volume alvo de −18 dB (ajuste '+m.medio+' dB, esperado ≈ +6,9)');
ok(m.mudo===0,'arquivo mudo não é alterado');
ok(Math.abs(m.estereo-m.alto)<.3,'estéreo e mono dão o mesmo ajuste ('+m.estereo+' ≈ '+m.alto+')');
ok(m.pico>=4&&m.pico<=6.6,'som baixo com pico alto não sobe além do que o limitador segura ('+m.pico+' dB, em vez de +11)');
ok(m.curto<0&&m.curto>-14,'o silêncio do arquivo não conta na média (curto: '+m.curto+' dB, esperado ≈ −5)');
ok(m.lixo===null&&m.naoaudio===null,'arquivo que não é áudio não quebra (sem ajuste)');
// 2) o limitador e o ganho de verdade (render offline)
const o=await p.evaluate(async()=>{const run=async(amp,db)=>{const sr=44100,c=new OfflineAudioContext(1,sr,sr),b=c.createBuffer(1,sr,sr),d=b.getChannelData(0);for(let i=0;i<sr;i++)d[i]=amp*Math.sin(2*Math.PI*440*i/sr);const s=c.createBufferSource();s.buffer=b;sndChain(c,s,c.destination,db);s.start();const r=(await c.startRendering()).getChannelData(0);let pk=0,q=0;for(let i=0;i<r.length;i++){const a=Math.abs(r[i]);if(a>pk)pk=a;q+=r[i]*r[i]}return{pk,rms:Math.sqrt(q/r.length)}};
 return{forte:await run(1.9,12),baixo:await run(.05,12),alto:await run(.99,-15),mid:await run(.3,0)}});
ok(o.forte.pk<=.96&&o.forte.pk>.85,'som estourado (+5,6 dBFS com +12 dB) sai limitado ao teto ('+o.forte.pk.toFixed(3)+' ≤ 0,96)');
ok(Math.abs(o.baixo.rms-.05*3.981*.7071)<.01,'ganho de +12 dB aplicado ao som baixo (rms '+o.baixo.rms.toFixed(3)+')');
ok(Math.abs(o.alto.rms-.99*.1778*.7071)<.01,'ganho de −15 dB aplicado ao som alto (rms '+o.alto.rms.toFixed(3)+')');
ok(Math.abs(o.mid.pk-.3)<.01,'sons normais passam sem distorção ('+o.mid.pk.toFixed(3)+')');
// 3) ao tocar: o ajuste é ligado ao áudio
const w=await p.evaluate(async()=>{HTMLMediaElement.prototype.play=function(){return Promise.resolve()};const ctx=fxCtx();await ctx.resume();const w1=mkwav(sine(.5)),r={};
 const a=sndRun(w1.dat,false,1,'t',-6);r.on=!!a._g;r.db=a._db;r.gv=a._g&&a._g.gain.value;
 const b=sndRun(w1.dat,false,1,'t',99);r.max=b._db;const c=sndRun(w1.dat,false,1,'t','x');r.nan=c._db;
 const w2=mkwav(sine(.9)),d=sndRun(w2.dat,false,1,'t');r.sem=d._db;await new Promise(x=>setTimeout(x,400));const e=sndRun(w2.dat,false,1,'t');r.depois=e._db;r.vol=e.volume;
 sndStopAll();r.stop=!!document;return r});
ok(w.on&&w.db==-6&&Math.abs(w.gv-Math.pow(10,-6/20)*.5)<.001,'ao tocar, o ganho de −6 dB e o limitador entram no caminho do som');
ok(w.max==12&&w.nan==12,'ajuste absurdo vindo da sala é limitado a +12 dB (e valor inválido é ignorado)');
ok(w.sem===0&&w.depois<0&&w.vol===1,'som ainda não medido toca já com o limitador e, depois de medido, usa o ajuste ('+w.depois+' dB); o volume do mestre continua valendo');
// 4) importação pelo painel sonoro
const im=await p.evaluate(async()=>{const x=mkwav(sine(.02));const f=new File([x.bytes],'baixinho.wav',{type:'audio/wav'});await sndImport([f],false);const s=bd().sounds[bd().sounds.length-1];return{g:s.g,res:document.getElementById('res').textContent,win:sndWin(false).includes('nível ajustado +12')}});
ok(im.g==12&&/nível ajustado \+12 dB/.test(im.res),'importar no painel sonoro mede e avisa o ajuste ('+im.res.trim()+')');
ok(im.win,'o botão do som mostra o ajuste ao passar o mouse');
// 5) som da habilidade/arma
const ar=await p.evaluate(async()=>{const c=persList()[0];S.cur=c.id;c.armas=[{n:'Espada',d:'1d6'}];c.hab=[{t:'Milagre',n:'X',e:'',lim:30,b:{},d:'',ef:'',o:0}];ui.view='';render();const x=mkwav(sine(.97));await fxImport(new File([x.bytes],'forte.wav',{type:'audio/wav'}),'armas',0);const o=c.armas[0],f=fxOf(o);const r={g:o.sndg,fg:f&&f.g,msg:document.getElementById('res').textContent};
 act({dataset:{a:'fxdel',t:'armas',i:'0'}});r.apagou=o.sndg===undefined;return r});
ok(ar.g<=-13&&ar.fg==ar.g&&/nível ajustado/.test(ar.msg),'som da arma: ajuste guardado na arma e passado ao tocar ('+ar.g+' dB)');
ok(ar.apagou,'remover o som da arma remove o ajuste também');
// 6) mestre envia o ajuste para os jogadores
const br2=await p.evaluate(async()=>{const calls=[];window.dbUrl=()=>'http://x';window.dbx=async(m,pth,b)=>{calls.push({m,pth,b});return m=='GET'?null:{}};
 const x=mkwav(sine(.9));const id='stest1';await SNDB.put(id,x.dat);bd().sounds.push({id,name:'Trovão',loop:0,sz:10});R={code:'ABC',role:'m',up:new Set(),name:'M'};
 await sndPlay(id);const s=calls.find(c=>/\/sons\//.test(c.pth)),e=calls.find(c=>/\/som$/.test(c.pth));return{sg:s&&s.b.g,eg:e&&e.b.g,saved:bd().sounds.find(y=>y.id==id).g}});
ok(typeof br2.sg=='number'&&br2.sg==br2.eg&&br2.saved==br2.sg,'ao tocar para a sala, o ajuste vai junto do som e do aviso ('+br2.sg+' dB); sons antigos são medidos na hora');
const jg=await p.evaluate(async()=>{const x=mkwav(sine(.9));const id='stest2';let got=null;const o=window.sndRun;window.sndRun=function(d,l,v,n,g){got={n,g};return null};
 window.dbx=async(m,pth)=>m=='GET'?(/\/som$/.test(pth)?{ev:'play',id,n:'Trovão',loop:0,vol:1,g:-9,k:'k1'}:{n:'Trovão',d:x.dat}):{};R={code:'ABC',role:'p',name:'J',sk:'antigo'};await pollSom();window.sndRun=o;R=null;return got});
ok(jg&&jg.n=='Trovão'&&jg.g==-9,'o jogador toca o som com o mesmo ajuste do mestre');
ok(errs.length==0,'sem erros de JavaScript '+errs.join('; '));
await br.close();console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)})()

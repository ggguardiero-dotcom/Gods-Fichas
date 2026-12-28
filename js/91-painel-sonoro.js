/* 91-painel-sonoro — Painel sonoro e inicialização final */
/* ===== PAINEL SONORO ===== */
const SND_MAX=2.5e6,SND_LIM=30,SNDA=new Set(),SNDC=new Map();
const SNDX={mp3:'audio/mpeg',wav:'audio/wav',ogg:'audio/ogg',m4a:'audio/mp4',aac:'audio/aac',flac:'audio/flac',opus:'audio/ogg',webm:'audio/webm'};
const sndIs=f=>!!f&&(/^audio\//.test(f.type||'')||/\.(mp3|wav|ogg|m4a|aac|flac|opus|webm)$/i.test(f.name||''));
const SNDB=(()=>{let db=null;const mem=new Map(),open=()=>db?Promise.resolve(db):new Promise(res=>{try{const r=indexedDB.open('gods-sons',1);r.onupgradeneeded=()=>r.result.createObjectStore('a');r.onsuccess=()=>{db=r.result;res(db)};r.onerror=()=>res(null);r.onblocked=()=>res(null)}catch(e){res(null)}});
return{async put(id,v){mem.set(id,v);const d=await open();if(!d)return;await new Promise(r=>{try{const t=d.transaction('a','readwrite');t.objectStore('a').put(v,id);t.oncomplete=r;t.onerror=r;t.onabort=r}catch(e){r()}})},
async get(id){if(mem.has(id))return mem.get(id);const d=await open();if(!d)return null;return await new Promise(r=>{try{const q=d.transaction('a').objectStore('a').get(id);q.onsuccess=()=>{if(q.result)mem.set(id,q.result);r(q.result||null)};q.onerror=()=>r(null)}catch(e){r(null)}})},
async del(id){mem.delete(id);const d=await open();if(!d)return;await new Promise(r=>{try{const t=d.transaction('a','readwrite');t.objectStore('a').delete(id);t.oncomplete=r;t.onerror=r}catch(e){r()}})}}})();
function sndWin(pin){const l=bd().sounds,vol=Math.round((ui.svol??1)*100);
return`<div class="snd"><div class="snz" data-ds="1">🎵 Arraste arquivos de som para cá ou <label class="btnl" style="display:inline-block;padding:3px 9px;cursor:pointer">📁 Importar<input type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.opus" multiple hidden data-a="snfile"></label><br><small>MP3, WAV, OGG... até 2,5 MB cada. Prefira efeitos curtos.</small></div>
<div class="snl" data-keep="snl">${l.length?l.map(x=>ui.snren==x.id?`<div class="snr"><input data-sn="${E(x.id)}" value="${E(x.name)}" maxlength="40" id="snin" placeholder="Nome do som"><button class="sm" data-a="snren" data-id="${E(x.id)}" title="Concluir">✓</button></div>`:`<div class="snr" data-sid="${E(x.id)}"><span class="snh" title="Arraste para reordenar">⠿</span><button class="snp" data-a="snplay" data-id="${E(x.id)}" title="Tocar para os jogadores${x.g==null?'':' · nível ajustado '+(x.g>=0?'+':'')+x.g+' dB'}">▶ ${E(x.name)}${pin&&x.loop?' 🔁':''}</button>${pin?'':`<button class="sm" data-a="snprev" data-id="${E(x.id)}" title="Ouvir só você (prévia)">🎧</button><button class="sm${x.loop?' on':''}" data-a="snloop" data-id="${E(x.id)}" title="${x.loop?'Repete até parar (ligado)':'Tocar uma vez (clique para repetir)'}">🔁</button><button class="sm" data-a="snren" data-id="${E(x.id)}" title="Renomear">✏️</button><button class="sm" data-a="sndel" data-id="${E(x.id)}" title="Apagar" style="background:var(--bad);color:#fff">🗑️</button>`}</div>`).join(''):'<small class="mut">Nenhum som ainda. Importe ou arraste arquivos de áudio.</small>'}</div>
<div class="fl" style="flex-wrap:wrap;border-top:1px solid var(--line);padding-top:6px"><span title="Volume para os jogadores">🔊</span><input type="range" id="snvol" min="0" max="100" value="${vol}" style="flex:1;min-width:80px;--p:${vol}%"><small id="snvl" style="width:34px">${vol}%</small><button class="sm" data-a="snstop" style="background:var(--bad);color:#fff" title="Parar todos os sons (mestre e jogadores)">⏹ Parar</button></div></div>`}
async function sndImport(files,openWin){const l=bd().sounds;let n=0,bad=[],gs=[];
for(const f of files){if(l.length>=SND_LIM){bad.push('limite de '+SND_LIM+' sons');break}if(f.size>SND_MAX){bad.push(f.name+' (maior que 2,5 MB)');continue}
const url=await new Promise(res=>{const r=new FileReader();r.onload=()=>res(String(r.result||''));r.onerror=()=>res('');r.readAsDataURL(f)});if(!url){bad.push(f.name);continue}
const ext=((/\.([a-z0-9]+)$/i.exec(f.name)||[])[1]||'').toLowerCase(),mime=/^audio\//.test(f.type)?f.type:(SNDX[ext]||'audio/mpeg'),dat=url.replace(/^data:[^;,]*/,'data:'+mime),id='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)+n;
await SNDB.put(id,dat);const g=await sndAnalyze(dat);l.push({id,name:xs(f.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').trim(),40)||'Som',loop:0,sz:f.size,...(g==null?{}:{g})});gs.push(g);n++}
if(openWin)addWin('snd','');save();render();try{$('#res').innerHTML=(n?`🔊 ${n} som(ns) importado(s)${n==1&&gs[0]!=null?` — nível ajustado ${gs[0]>=0?'+':''}${gs[0]} dB`:' — nível ajustado automaticamente'}. `:'')+(bad.length?'⚠️ Não importei: '+E(bad.join(', ')):'')}catch(e){}}
async function sndDelete(id){const l=bd().sounds,i=l.findIndex(x=>x.id==id);if(i<0)return;l.splice(i,1);await SNDB.del(id);SNDC.delete(id);if(R&&R.role=='m'&&R.up)R.up.delete(id);try{if(R&&R.role=='m')dbx('DELETE','salas/'+R.code+'/sons/'+id)}catch(e){}save()}
function sndRun(dat,loop,vol,name,g){const a=new Audio(dat);a.loop=!!loop;a._b=Math.max(0,Math.min(1,vol));a.volume=a._b*sndPv();sndWire(a,dat,g);SNDA.add(a);a.onended=()=>{SNDA.delete(a);sndUnwire(a)};a.onerror=()=>{SNDA.delete(a);sndUnwire(a)};
const p=a.play();if(p&&p.catch)p.catch(err=>{SNDA.delete(a);sndUnwire(a);if(err&&err.name=='NotAllowedError'){ui.sndPend={dat,loop,vol,name,g};toast('🔊 Toque na tela para ouvir os sons do mestre',6000)}});return a}
function sndPv(){return R&&R.role=='p'?Math.max(0,Math.min(1,ui.pvol??1)):1}
function sndStopAll(){SNDA.forEach(a=>{try{a.pause()}catch(e){}sndUnwire(a)});SNDA.clear();ui.sndPend=null}
document.addEventListener('pointerdown',()=>{const p=ui.sndPend;if(p&&!ui.smute){ui.sndPend=null;sndRun(p.dat,p.loop,p.vol,p.name,p.g)}},true);
async function sndPlay(id){const x=bd().sounds.find(s=>s.id==id);if(!x)return;const dat=await SNDB.get(id);if(!dat){try{$('#res').innerHTML='⚠️ Arquivo do som não encontrado. Importe de novo.'}catch(e){}return}
sndRun(dat,x.loop,ui.svol??1,x.name,x.g);if(x.g==null)sndAnalyze(dat).then(g=>{if(g!=null&&x.g==null){x.g=g;save()}});
if(!R||R.role!='m'||!dbUrl()){try{$('#res').innerHTML='🔊 Tocando só para você (entre numa sala para tocar para os jogadores).'}catch(e){}return}
try{if(!R.up)R.up=new Set();if(x.g==null){const g=await sndAnalyze(dat);if(g!=null){x.g=g;save()}}if(!R.up.has(id)){$('#res').innerHTML='⏳ Enviando o som aos jogadores…';await dbx('PUT','salas/'+R.code+'/sons/'+id,{n:xs(x.name,40),d:dat,...(x.g==null?{}:{g:x.g})});R.up.add(id)}
await dbx('PUT','salas/'+R.code+'/som',{ev:'play',id,n:xs(x.name,40),loop:x.loop?1:0,vol:ui.svol??1,...(x.g==null?{}:{g:x.g}),k:Date.now().toString(36)+Math.random().toString(36).slice(2,5)});$('#res').innerHTML='🔊 Tocando para todos: <b>'+E(x.name)+'</b>'}
catch(e){try{$('#res').innerHTML='⚠️ Não consegui enviar o som aos jogadores. Tocou só para você.'}catch(_){}}}
/* sons que já estavam no quadro antes do limite de dB: mede em segundo plano (uma vez) para já tocarem no nível certo */
async function sndWarm(){try{let ch=false;for(const x of bd().sounds.filter(y=>y.g==null)){const dat=await SNDB.get(x.id);if(!dat)continue;const g=await sndAnalyze(dat);if(g!=null){x.g=g;ch=true}}if(ch)save()}catch(e){}}
setTimeout(sndWarm,2500);
async function sndPreview(id){const dat=await SNDB.get(id),x=bd().sounds.find(s=>s.id==id);if(dat&&x)sndRun(dat,false,ui.svol??1,x.name,x.g)}
async function sndStopBroadcast(){sndStopAll();if(!R||R.role!='m'||!dbUrl())return;try{await dbx('PUT','salas/'+R.code+'/som',{ev:'stop',k:Date.now().toString(36)+Math.random().toString(36).slice(2,5)});$('#res').innerHTML='⏹ Sons parados.'}catch(e){}}
let sndBusy=false;
async function pollSom(){if(!R||R.role!='p'||sndBusy)return;sndBusy=true;try{const ev=await dbx('GET','salas/'+R.code+'/som');
if(!ev||typeof ev!='object'||!ev.k){R.sk=R.sk||'';return}
if(R.sk===undefined){R.sk=ev.k;return}
if(ev.k===R.sk)return;R.sk=ev.k;
if(ev.ev=='stop'){sndStopAll();return}
if(ev.ev!='play'||!/^[-\w]{2,40}$/.test(String(ev.id||'')))return;
if(ui.smute)return;
let dat=SNDC.get(ev.id),gf;if(!dat){const f=await dbx('GET','salas/'+R.code+'/sons/'+ev.id);dat=f&&typeof f.d=='string'&&/^data:audio\//.test(f.d)?f.d:'';if(dat)SNDC.set(ev.id,dat);gf=f&&f.g}
if(dat){sndRun(dat,+ev.loop==1,Math.max(0,Math.min(1,+ev.vol||0)),xs(ev.n,40),ev.g!=null?ev.g:gf)}}catch(e){}finally{sndBusy=false}}
document.addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('.snh');if(!h)return;const row=h.closest('.snr'),box=row&&row.parentNode;if(!box)return;e.preventDefault();row.classList.add('mv');let moved=false;
const mv=ev=>{moved=true;const rs=[...box.querySelectorAll('.snr')];for(const r of rs){if(r===row)continue;const b=r.getBoundingClientRect();if(ev.clientY>b.top&&ev.clientY<b.bottom){const mid=b.top+b.height/2;if(ev.clientY<mid)box.insertBefore(row,r);else box.insertBefore(row,r.nextSibling);break}}const b=box.getBoundingClientRect();if(ev.clientY<b.top+14)box.scrollTop-=8;else if(ev.clientY>b.bottom-14)box.scrollTop+=8};
const up=()=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);row.classList.remove('mv');if(!moved)return;const ids=[...box.querySelectorAll('.snr')].map(r=>r.dataset.sid),l=bd().sounds;l.sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id));save();render()};
document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)});

document.addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('.irh');if(!h||e.button>0)return;const row=h.closest('.eqr'),box=row&&row.parentNode;if(!box)return;const l=row.dataset.l;e.preventDefault();row.classList.add('mv');let moved=false;
const mv=ev=>{moved=true;const rs=[...box.querySelectorAll(':scope>.eqr')];let hit=false;for(const r of rs){if(r===row)continue;const b=r.getBoundingClientRect();if(ev.clientY>b.top&&ev.clientY<b.bottom){hit=true;const mid=b.top+b.height/2;if(ev.clientY<mid)box.insertBefore(row,r);else box.insertBefore(row,r.nextSibling);break}}if(!hit&&rs.length>1){const f=rs[0],la=rs[rs.length-1];if(ev.clientY<f.getBoundingClientRect().top&&f!==row)box.insertBefore(row,f);else if(ev.clientY>la.getBoundingClientRect().bottom&&la!==row)box.insertBefore(row,la.nextSibling)}
const sc=document.querySelector('.drwb');const vh=innerHeight;if(ev.clientY<60)(sc&&sc.scrollHeight>sc.clientHeight?sc:window).scrollBy(0,-12);else if(ev.clientY>vh-60)(sc&&sc.scrollHeight>sc.clientHeight?sc:window).scrollBy(0,12)};
const up=()=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);row.classList.remove('mv');if(!moved)return;const ord=[...box.querySelectorAll(':scope>.eqr')].map(r=>+r.dataset.i),c=cc(),a=c&&c[l];if(!Array.isArray(a)||ord.length!=a.length||ord.some(i=>!(i>=0&&i<a.length))){render();return}c[l]=ord.map(i=>a[i]);save();render()};
document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)});
document.addEventListener('pointerdown',e=>{if(ui.spop&&!(e.target.closest&&e.target.closest('.spw'))){ui.spop=false;render()}},true);
(()=>{let g=null;
document.addEventListener('click',e=>{if(ui.nimgMv&&e.target.closest&&e.target.closest('.niw')){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('pointerdown',e=>{const t=e.target;if(!t||!t.closest||e.button>0)return;const w=t.closest('.niw');if(!w)return;
const rs=!!t.closest('.nrs'),mv=!!t.closest('.nmv')||(!rs&&e.pointerType!='touch'&&!!t.closest('.nimg'));if(!rs&&!mv)return;
const st=w.closest('.nstage');if(!st)return;const sr=st.getBoundingClientRect(),wr=w.getBoundingClientRect();
g={w,st,rs,sx:e.clientX,sy:e.clientY,l:wr.left-sr.left,t:wr.top-sr.top,ww:wr.width,sw:sr.width,moved:false,ab:w.classList.contains('abs'),id:e.pointerId};
if(!rs&&!t.closest('.nmv')){}else e.preventDefault();});
document.addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;const dx=e.clientX-g.sx,dy=e.clientY-g.sy;
if(!g.moved){if(Math.hypot(dx,dy)<6)return;g.moved=true;w_start()}
const w=g.w;if(g.rs){const nw=Math.max(70,Math.min(g.sw-(g.ab?g.l:0),g.ww+dx));w.classList.add('sz');w.style.width=(nw/g.sw*100).toFixed(2)+'%'}
else{const nl=Math.max(0,Math.min(g.sw-60,g.l+dx)),nt=Math.max(0,g.t+dy);w.style.left=(nl/g.sw*100).toFixed(2)+'%';w.style.top=Math.round(nt)+'px'}fitStages();e.preventDefault()},{passive:false});
function w_start(){const w=g.w;w.classList.add('mv');if(!g.rs&&!g.ab){w.classList.add('abs','sz');w.style.width=(g.ww/g.sw*100).toFixed(2)+'%';w.style.left=(g.l/g.sw*100).toFixed(2)+'%';w.style.top=Math.round(g.t)+'px';g.ab=true}}
const end=e=>{if(!g||(e&&e.pointerId!==g.id))return;const o=g;g=null;o.w.classList.remove('mv');if(!o.moved)return;ui.nimgMv=1;setTimeout(()=>{ui.nimgMv=0},120);
const c=cc();if(!c)return;const pp=o.w.dataset.np,sr=o.st.getBoundingClientRect(),wr=o.w.getBoundingClientRect(),abs=o.w.classList.contains('abs');
sp(c,pp,{w:+(wr.width/sr.width*100).toFixed(2),x:abs?+((wr.left-sr.left)/sr.width*100).toFixed(2):null,y:abs?Math.round(wr.top-sr.top):null});save();fitStages()};
document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end)})();
document.addEventListener('input',e=>{const t=e.target;if(t&&t.id=='ocq'){ui.ocq=t.value;const l=eid('ocl');if(l)l.innerHTML=ocList(cc())}});
let shBusy=false,shT=0;
function showOv(u,ms){try{const o=document.getElementById('shov');if(o)o.remove();clearTimeout(shT)}catch(e){}
const d=document.createElement('div');d.id='shov';d.innerHTML='<img alt="">';d.firstChild.src=u;d.addEventListener('click',()=>{d.remove();clearTimeout(shT)});document.body.appendChild(d);
shT=setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),750)},ms||4500)}
async function pollShow(){if(!R||shBusy)return;shBusy=true;try{const ev=await dbx('GET','salas/'+R.code+'/show');
if(!ev||typeof ev!='object'||!ev.k){R.shk=R.shk||'';return}
if(R.shk===undefined){R.shk=ev.k;return}
if(ev.k===R.shk)return;R.shk=ev.k;
if(ev.p&&ev.p===myPid())return;if(R.role=='m'&&!ev.p)return;
if(ev.s&&SFXF[ev.s])fxPlay(ev.s);else if(ev.sid)fxRemote(ev);
if(!/^[-\w]{3,60}$/.test(String(ev.i||'')))return;
let u=ICACHE[ev.i];if(!u){const v=await dbx('GET','salas/'+R.code+'/imgs/'+ev.i);if(imgOk(v)){u=v;ICACHE[ev.i]=v}}
if(u){const ms=+ev.d>0?Math.min(+ev.d,10000):0;showOv(u,ms);FXD=Date.now()+(ms||4500)+750}}catch(e){}finally{shBusy=false}}
async function showToPlayers(src){if(!R||R.role!='m'||!/^data:image\//.test(src||''))return;const warn=t=>{try{$('#res').innerHTML=t}catch(e){}};
warn('⏳ Enviando a imagem aos jogadores…');
let u=src;if(src.length>700000&&!/^data:image\/gif/.test(src)){u=await new Promise(r=>{fetch(src).then(x=>x.blob()).then(b=>imgFile(new File([b],'i',{type:b.type}),1000,.8,r)).catch(()=>r(''))});if(!u)u=src}
try{const r=await dbx('POST','salas/'+R.code+'/imgs',u);if(!r||!r.name)throw 0;ICACHE[r.name]=u;
await dbx('PUT','salas/'+R.code+'/show',{i:r.name,k:Date.now().toString(36)+Math.random().toString(36).slice(2,5),t:Date.now(),p:myPid(),m:1});
await dbx('POST','salas/'+R.code+'/chat',{p:myPid(),n:xs(R.name,30),m:1,x:'',i:r.name,ts:Date.now()});await pollExtras();
warn('📺 Imagem mostrada aos jogadores por 5 segundos e anexada ao chat.')}catch(e){warn('⚠️ Não consegui enviar a imagem aos jogadores.')}}
(()=>{let src='';const cl=()=>{const m=document.getElementById('ctxm');if(m)m.remove()};
document.addEventListener('contextmenu',e=>{if(!R||R.role!='m')return;let t=e.target;if(!t||t.tagName!='IMG'){try{t=(document.elementsFromPoint(e.clientX,e.clientY)||[]).find(x=>x.tagName=='IMG'&&/^data:image\//.test(x.currentSrc||x.src||''))}catch(_){t=null}}if(!t||t.tagName!='IMG')return;const u=t.currentSrc||t.src||'';if(!/^data:image\//.test(u))return;e.preventDefault();cl();src=u;
const m=document.createElement('div');m.id='ctxm';m.innerHTML='<button type="button" data-ctx="show">📺 Mostrar aos jogadores (5 s)</button>';document.body.appendChild(m);
const w=m.offsetWidth,h=m.offsetHeight,vw=document.documentElement.clientWidth,vh=innerHeight;m.style.left=Math.max(6,Math.min(vw-w-6,e.clientX))+'px';m.style.top=Math.max(6,Math.min(vh-h-6,e.clientY))+'px'});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#ctxm button');if(b){e.stopPropagation();e.preventDefault();cl();showToPlayers(src);return}cl()},true);
document.addEventListener('keydown',e=>{if(e.key=='Escape'){cl();const v=document.getElementById('lvz');if(v)v.remove();else if(ui.mbk){ui.mbk=0;render()}else if(ui.lvm&&ui.view=='livro'){ui.lvm=null;render()}}});addEventListener('scroll',cl,true);addEventListener('resize',cl);document.addEventListener('pointerdown',e=>{if(!(e.target.closest&&e.target.closest('#ctxm')))cl()},true)})();

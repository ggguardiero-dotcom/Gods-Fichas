/* 75-sons-habilidades — sons sintetizados (sem arquivos) para habilidades e armas
   + a imagem da habilidade aparece na tela da sala ao usar (sem ir para o chat) */
const SFX=[
['Armas',[['espada','⚔️ Espada'],['pancada','🔨 Pancada (machado, martelo)'],['soco','👊 Soco'],['flecha','🏹 Flecha'],['escudo','🛡️ Escudo'],['explosao','💥 Explosão']]],
['Elementos',[['fogo','🔥 Fogo'],['gelo','❄️ Gelo'],['raio','⚡ Raio'],['agua','💧 Água'],['vento','🌪️ Vento'],['terra','🪨 Terra']]],
['Magia',[['magia','✨ Magia'],['cura','💚 Cura'],['barreira','🔰 Barreira'],['buff','⬆️ Buff'],['debuff','⬇️ Debuff'],['controle','⛓️ Controle'],['sombra','🌑 Sombra'],['divino','🙏 Divino'],['rugido','🐾 Rugido'],['sino','🔔 Sino']]]];
const SFXID=SFX.flatMap(g=>g[1].map(x=>x[0]));
const sfxOpts=sel=>`<option value="">— sem som —</option>`+SFX.map(([g,l])=>`<optgroup label="${g}">${l.map(([v,n])=>`<option value="${v}" ${sel==v?'selected':''}>${n}</option>`).join('')}</optgroup>`).join('');
const sfxSel=(path,sel,t,i)=>`<label class="fl" style="gap:6px;margin-top:6px"><small>🔊 Som ao usar</small><select data-b="${path}" style="flex:1;min-width:0">${sfxOpts(sel)}</select><button type="button" class="sm" data-a="fxp" data-t="${t}" data-i="${i}" title="Ouvir o som">▶</button></label>`;
let FXC=null;
function fxCtx(){try{if(!FXC)FXC=new(window.AudioContext||window.webkitAudioContext)();if(FXC.state=='suspended')FXC.resume();return FXC}catch(e){return null}}
document.addEventListener('pointerdown',()=>{fxCtx()},{capture:true,once:true});
/* blocos de síntese: o = {t início, d duração, f freq, f2 freq final, ty tipo, v volume, at ataque} */
function fxTone(a,out,t0,o){const os=a.createOscillator(),g=a.createGain(),d=o.d||.3;os.type=o.ty||'sine';os.frequency.setValueAtTime(o.f,t0+(o.t||0));if(o.f2)os.frequency.exponentialRampToValueAtTime(o.f2,t0+(o.t||0)+d);
const s=t0+(o.t||0);g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(Math.max(.0002,o.v||.2),s+(o.at||.01));g.gain.exponentialRampToValueAtTime(.0001,s+d);os.connect(g);g.connect(out);os.start(s);os.stop(s+d+.05)}
function fxNoise(a,out,t0,o){const d=o.d||.2,b=a.createBuffer(1,Math.max(1,Math.floor(a.sampleRate*d)),a.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;
const s=t0+(o.t||0),src=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();src.buffer=b;f.type=o.ft||'lowpass';f.frequency.setValueAtTime(o.f||1000,s);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,s+d);f.Q.value=o.q||1;
g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(Math.max(.0002,o.v||.3),s+(o.at||.01));g.gain.exponentialRampToValueAtTime(.0001,s+d);src.connect(f);f.connect(g);g.connect(out);src.start(s)}
const SFXF={
espada:(a,o,t)=>{fxNoise(a,o,t,{d:.28,ft:'bandpass',f:1200,f2:7000,q:.8,v:.6,at:.03});fxTone(a,o,t,{t:.12,d:.5,f:2600,v:.07,ty:'triangle'})},
pancada:(a,o,t)=>{fxTone(a,o,t,{d:.3,f:150,f2:40,v:1});fxNoise(a,o,t,{d:.12,f:900,v:.7})},
soco:(a,o,t)=>{fxTone(a,o,t,{d:.14,f:220,f2:70,v:.9});fxNoise(a,o,t,{d:.07,f:1800,v:.5})},
flecha:(a,o,t)=>{fxNoise(a,o,t,{d:.2,ft:'bandpass',f:800,f2:3500,q:1.2,v:.3,at:.05});fxTone(a,o,t,{t:.17,d:.4,f:330,f2:300,v:.25,ty:'triangle'})},
escudo:(a,o,t)=>{[520,780,1170,1630].forEach((f,i)=>fxTone(a,o,t,{d:.55-i*.08,f,v:.22/(i+1)+.04,ty:i%2?'triangle':'square'}));fxNoise(a,o,t,{d:.05,ft:'highpass',f:3000,v:.4})},
explosao:(a,o,t)=>{fxNoise(a,o,t,{d:1,f:2200,f2:90,v:1,at:.02});fxTone(a,o,t,{d:.9,f:90,f2:28,v:.9})},
fogo:(a,o,t)=>{fxNoise(a,o,t,{d:.9,ft:'bandpass',f:700,q:.7,v:.35,at:.25});for(let i=0;i<7;i++)fxNoise(a,o,t,{t:.05+Math.random()*.7,d:.05,ft:'highpass',f:2500+Math.random()*3000,v:.25})},
gelo:(a,o,t)=>{[2400,3200,4100,5200,3700].forEach((f,i)=>fxTone(a,o,t,{t:i*.06,d:.45,f,v:.11}));fxNoise(a,o,t,{d:.4,ft:'highpass',f:6000,v:.08,at:.1})},
raio:(a,o,t)=>{fxNoise(a,o,t,{d:.1,ft:'highpass',f:2000,v:1});fxTone(a,o,t,{d:.28,f:1800,f2:180,v:.3,ty:'sawtooth'});fxNoise(a,o,t,{t:.08,d:.6,f:300,v:.45})},
agua:(a,o,t)=>{for(let i=0;i<6;i++){const f=280+Math.random()*250;fxTone(a,o,t,{t:i*.08+Math.random()*.03,d:.12,f,f2:f*2.6,v:.2})}},
vento:(a,o,t)=>{fxNoise(a,o,t,{d:1,ft:'bandpass',f:400,f2:1400,q:2,v:.45,at:.4})},
terra:(a,o,t)=>{fxNoise(a,o,t,{d:1.1,f:220,f2:70,v:.8,at:.1});fxTone(a,o,t,{d:1,f:58,f2:40,v:.8,at:.05})},
magia:(a,o,t)=>{[523,659,784,1047,1319].forEach((f,i)=>fxTone(a,o,t,{t:i*.07,d:.4,f,v:.17,ty:'triangle'}))},
cura:(a,o,t)=>{[659,784,988,1319].forEach((f,i)=>fxTone(a,o,t,{t:i*.12,d:.8,f,v:.16,at:.03}))},
barreira:(a,o,t)=>{fxTone(a,o,t,{d:.55,f:220,f2:520,v:.25,ty:'triangle',at:.08});fxTone(a,o,t,{t:.05,d:.55,f:330,f2:780,v:.15});fxNoise(a,o,t,{d:.5,ft:'highpass',f:4000,v:.06,at:.2})},
buff:(a,o,t)=>{fxTone(a,o,t,{d:.3,f:300,f2:900,v:.2,ty:'square',at:.02});fxTone(a,o,t,{t:.16,d:.35,f:450,f2:1350,v:.2,ty:'square',at:.02})},
debuff:(a,o,t)=>{fxTone(a,o,t,{d:.55,f:520,f2:110,v:.2,ty:'sawtooth',at:.02});fxTone(a,o,t,{t:.12,d:.5,f:390,f2:90,v:.12,ty:'triangle'})},
controle:(a,o,t)=>{for(let i=0;i<7;i++)fxNoise(a,o,t,{t:i*.06+Math.random()*.03,d:.04,ft:'bandpass',f:3000+Math.random()*1500,q:4,v:.3});fxTone(a,o,t,{d:.5,f:140,f2:110,v:.25,ty:'square'})},
sombra:(a,o,t)=>{[160,164].forEach(f=>fxTone(a,o,t,{d:1.1,f,f2:60,v:.16,ty:'sawtooth',at:.15}));fxNoise(a,o,t,{d:1,f:200,f2:80,v:.25,at:.3})},
divino:(a,o,t)=>{[262,330,392,523].forEach(f=>fxTone(a,o,t,{d:1.5,f,v:.12,at:.3}));fxTone(a,o,t,{t:.2,d:1.3,f:1047,v:.05,at:.3})},
rugido:(a,o,t)=>{fxTone(a,o,t,{d:.9,f:110,f2:55,v:.35,ty:'sawtooth',at:.08});fxTone(a,o,t,{d:.9,f:113,f2:57,v:.3,ty:'sawtooth',at:.08});fxNoise(a,o,t,{d:.9,f:500,f2:150,v:.4,at:.1})},
sino:(a,o,t)=>{[[880,.3],[1318,.18],[2200,.1],[1780,.08]].forEach(([f,v],i)=>fxTone(a,o,t,{d:1.5-i*.2,f,v,at:.005}))}};
const HAB_IMG_MS=1500; /* tempo (ms) que a imagem da habilidade fica na tela */
/* toca um som (volume do jogador respeitado; "Sons do mestre" mutado = silêncio) */
function fxPlay(id){if(!SFXF[id]||ui.smute)return;const a=fxCtx();if(!a)return;try{const o=a.createGain();o.gain.value=.55*sndPv();o.connect(a.destination);SFXF[id](a,o,a.currentTime+.02)}catch(e){}}
const fxUp=new Map();
/* envia a imagem para a sala (uma vez por imagem) e devolve o nome dela */
async function shareImg(src){const key=R.code+'|'+src;if(fxUp.has(key))return fxUp.get(key);let u=src;
if(src.length>700000&&!/^data:image\/gif/.test(src)){u=await new Promise(r=>{fetch(src).then(x=>x.blob()).then(b=>imgFile(new File([b],'i',{type:b.type}),1000,.8,r)).catch(()=>r(''))});if(!u)u=src}
const r=await dbx('POST','salas/'+R.code+'/imgs',u);if(!r||!r.name)throw 0;ICACHE[r.name]=u;fxUp.set(key,r.name);return r.name}
/* avisa a sala: som e/ou imagem (não vai para o chat) */
async function fxBroadcast(s,src){if(!R||!dbUrl())return;try{let nm='';if(src)nm=await shareImg(src);const k=Date.now().toString(36)+Math.random().toString(36).slice(2,5);R.shk=k;
await dbx('PUT','salas/'+R.code+'/show',{...(nm?{i:nm,d:HAB_IMG_MS}:{}),...(s?{s}:{}),k,t:Date.now(),p:myPid(),m:R.role=='m'?1:0})}catch(e){}}
/* habilidade usada: toca o som e mostra a imagem para a sala */
function habFx(h){if(!h)return;const s=SFXF[h.snd]?h.snd:'',src=imgOk(h.img)?h.img:'';if(s)fxPlay(s);if(src&&R&&R.role=='p')showOv(src,HAB_IMG_MS);if(s||src)fxBroadcast(s,src)}
function armaFx(w){const s=w&&SFXF[w.snd]?w.snd:'';if(!s)return;fxPlay(s);fxBroadcast(s,'')}

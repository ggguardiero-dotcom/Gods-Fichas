/* 77-nivel-dos-sons — limite de dB dos sons importados: mede o volume de cada som, guarda o ajuste (em dB) e toca com ganho + limitador,
   para não haver sons estourados nem baixos demais. O arquivo original não é alterado; o ajuste vai junto do som para a sala inteira. */
const SND_TGT=-18,SND_GMIN=-30,SND_GMAX=12,SND_PK=-.5,SND_OVER=6; /* volume médio alvo (dBFS), ajuste mínimo/máximo (dB), teto do pico ao subir o volume e folga que o limitador absorve */
const SNDG=new Map(),SNDP=new Map(),SNDS=new WeakMap();
const sndG=v=>{v=+v;return isFinite(v)?Math.max(SND_GMIN,Math.min(SND_GMAX,Math.round(v*10)/10)):undefined};
const sndKey=d=>{let h=5381;const n=d.length,st=Math.max(1,n>>12);for(let i=0;i<n;i+=st)h=((h<<5)+h+d.charCodeAt(i))|0;return n+':'+(h>>>0).toString(36)};
function sndBuf(dat){const i=dat.indexOf(',');if(i<0||!/;base64$/.test(dat.slice(0,i)))return null;const b=atob(dat.slice(i+1)),u=new Uint8Array(b.length);for(let k=0;k<b.length;k++)u[k]=b.charCodeAt(k);return u.buffer}
/* quanto subir (+) ou baixar (−) o som: leva o volume médio (só nos trechos com som) ao alvo, sem deixar o pico passar do teto */
function sndCalc(buf){const nc=buf.numberOfChannels,len=buf.length,bs=Math.max(256,Math.round(buf.sampleRate*.05)),ch=[],pw=[];for(let c=0;c<nc;c++)ch.push(buf.getChannelData(c));
let pk=0,mx=0;for(let s=0;s<len;s+=bs){const e=Math.min(len,s+bs);let p=0;for(let c=0;c<nc;c++){const d=ch[c];let q=0;for(let i=s;i<e;i++){const v=d[i],a=v<0?-v:v;if(a>pk)pk=a;q+=v*v}p+=q}const w=p/((e-s)*nc);pw.push(w);if(w>mx)mx=w}
if(pk<1e-4||mx<1e-9)return 0;const gate=Math.max(1e-9,mx*.00316);let sum=0,n=0;pw.forEach(w=>{if(w>=gate){sum+=w;n++}});
const rms=10*Math.log10(sum/n),pkdb=20*Math.log10(pk);let g=SND_TGT-rms;g=Math.max(SND_GMIN,Math.min(SND_GMAX,g));if(g>0)g=Math.max(0,Math.min(g,SND_PK-pkdb+SND_OVER));return Math.round(g*10)/10}
async function sndAnalyze(dat){try{if(typeof dat!='string')return null;const key=sndKey(dat);if(SNDG.has(key))return SNDG.get(key);if(SNDP.has(key))return SNDP.get(key);
const pr=(async()=>{try{const a=fxCtx(),ab=sndBuf(dat);if(!a||!ab)return null;const buf=await new Promise((res,rej)=>{const p=a.decodeAudioData(ab,res,rej);if(p&&p.catch)p.catch(rej)});const g=sndCalc(buf);SNDG.set(key,g);return g}catch(e){return null}finally{SNDP.delete(key)}})();SNDP.set(key,pr);return pr}catch(e){return null}}
/* limitador suave: passa sem mexer até −3 dBFS e arredonda os picos até o teto (~−0,5 dBFS), sem estourar */
function sndCurve(){const n=2049,c=new Float32Array(n),T=.7,C=.95;for(let i=0;i<n;i++){const d=-1+2*i/(n-1),a=Math.abs(d)*2,y=a<=T?a:T+(C-T)*Math.tanh((a-T)/(C-T));c[i]=d<0?-y:y}return c}
function sndChain(ctx,src,dest,db){let sh=SNDS.get(ctx);if(!sh){sh=ctx.createWaveShaper();sh.curve=sndCurve();try{sh.oversample='2x'}catch(e){}sh.connect(dest);SNDS.set(ctx,sh)}
const g=ctx.createGain();g.gain.value=Math.pow(10,(+db||0)/20)*.5;src.connect(g);g.connect(sh);return g}
/* liga um som que vai tocar (elemento de áudio) ao ganho + limitador; sem WebAudio funcionando, toca normal */
function sndWire(a,dat,g0){try{const ctx=fxCtx();if(!ctx||ctx.state!='running'||!ctx.createMediaElementSource)return;const key=sndKey(dat);let db=sndG(g0);if(db===undefined)db=SNDG.get(key);else SNDG.set(key,db);
if(db===undefined){db=0;sndAnalyze(dat)}a._g=sndChain(ctx,ctx.createMediaElementSource(a),ctx.destination,db);a._db=db}catch(e){}}
function sndUnwire(a){try{a._g&&a._g.disconnect()}catch(e){}}

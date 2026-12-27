/* 76-dado-3d — dado 3D (visual) que rola na tela quando alguém lança um d50 e anuncia quem jogou e o valor.
   Desenho próprio em <canvas> (sem bibliotecas). Na sala, os outros também veem a rolagem (vem do histórico de dados). */
const d3On=()=>getLS('gods-d3d')!=='0';
const dieDelay=()=>Math.max(0,FXD-Date.now()); /* espera a imagem da habilidade terminar */
const DIE_MS=1700,DIE_HOLD=2300,DIE_PRE=600,DIE_STEP=850,DIE_END=1700;
/* partes da soma (atributo, perícia, buff…) vindas de roll(): [[rótulo, valor], …] */
const diePt=pt=>(Array.isArray(pt)?pt:[]).map(x=>Array.isArray(x)?[String(x[0]||'').slice(0,18),Math.round(+x[1])||0]:null).filter(x=>x&&x[1]).slice(0,5),dieSeq=pt=>{const n=diePt(pt).length;return n?DIE_PRE+n*DIE_STEP+DIE_END-DIE_HOLD:0};
const D3=(()=>{
const T=(1+Math.sqrt(5))/2,sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nz=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
const V=[[-1,T,0],[1,T,0],[-1,-T,0],[1,-T,0],[0,-1,T],[0,1,T],[0,-1,-T],[0,1,-T],[T,0,-1],[T,0,1],[-T,0,-1],[-T,0,1]].map(nz);
const FI=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
const FA=FI.map(ix=>{const p=ix.map(i=>V[i]),c=[(p[0][0]+p[1][0]+p[2][0])/3,(p[0][1]+p[1][1]+p[2][1])/3,(p[0][2]+p[1][2]+p[2][2])/3];let n=nz(cr(sub(p[1],p[0]),sub(p[2],p[0])));if(dt(n,c)<0)n=n.map(x=>-x);const u=nz(sub(p[0],c));return{ix,c,n,u,v:cr(n,u)}});
const qm=(a,b)=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];
const qa=(ax,an)=>{const s=Math.sin(an/2);return[Math.cos(an/2),ax[0]*s,ax[1]*s,ax[2]*s]};
const qr=(q,v)=>{const w=q[0],x=q[1],y=q[2],z=q[3],tx=2*(y*v[2]-z*v[1]),ty=2*(z*v[0]-x*v[2]),tz=2*(x*v[1]-y*v[0]);return[v[0]+w*tx+(y*tz-z*ty),v[1]+w*ty+(z*tx-x*tz),v[2]+w*tz+(x*ty-y*tx)]};
const D=3.6,LIGHT=nz([-.4,.7,.6]);
/* prepara um dado que vai terminar com a face de número `val` virada para a tela */
function make(val,fc){fc=fc||50;const fi=Math.floor(Math.random()*FA.length),lab=[],used=new Set([val]);
for(let i=0;i<FA.length;i++){if(i==fi){lab.push(val);continue}let x;if(fc>=FA.length){do{x=1+Math.floor(Math.random()*fc)}while(used.has(x));used.add(x)}else x=1+Math.floor(Math.random()*fc);lab.push(x)}
const f=FA[fi],z=[0,0,1];let ax=cr(f.n,z);const s=Math.hypot(ax[0],ax[1],ax[2]),an=Math.atan2(s,dt(f.n,z));ax=s<1e-6?[1,0,0]:nz(ax);
const q0=qa(ax,an),u2=qr(q0,f.u),qT=qm(qa([0,0,1],-Math.atan2(u2[1],u2[0])),q0);
return{val,lab,qT,sa:nz([Math.random()-.5,Math.random()-.5,Math.random()-.5]),turns:(3+Math.random()*2.5)*2*Math.PI,dx:(Math.random()-.5)*60,ph:Math.random()*2}}
function draw(ctx,die,cx,cy,R,p,alpha,fin,crit){const e=1-Math.pow(1-p,3),q=qm(qa(die.sa,(1-e)*die.turns),die.qT);
const hop=Math.abs(Math.sin(p*Math.PI*(3+die.ph)))*Math.pow(1-p,1.6)*R*.9,x0=cx+die.dx*(1-e),y0=cy-hop;
const P=v=>{const f=D/(D-v[2]);return{x:x0+v[0]*f*R,y:y0-v[1]*f*R}};const vs=V.map(v=>qr(q,v)),vis=[];
FA.forEach((f,i)=>{const n=qr(q,f.n);if(n[2]>0.02)vis.push({f,i,n,z:qr(q,f.c)[2]})});vis.sort((a,b)=>a.z-b.z);
ctx.save();ctx.globalAlpha=alpha;
if(fin&&crit){ctx.shadowColor=crit>0?'#ffd23f':'#ff4d4d';ctx.shadowBlur=30}
ctx.beginPath();ctx.ellipse(cx,cy+R*1.25,R*(.8-hop/R*.15),R*.16,0,0,7);ctx.fillStyle='rgba(0,0,0,.28)';ctx.fill();ctx.shadowBlur=0;
vis.forEach(({f,i,n})=>{const pts=f.ix.map(k=>P(vs[k])),l=.3+.7*Math.max(0,dt(n,LIGHT));ctx.beginPath();pts.forEach((pt,j)=>j?ctx.lineTo(pt.x,pt.y):ctx.moveTo(pt.x,pt.y));ctx.closePath();
const hue=fin&&crit>0?44:fin&&crit<0?2:255;ctx.fillStyle=`hsl(${hue},${crit?70:52}%,${16+l*34}%)`;ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle='rgba(255,255,255,.4)';ctx.stroke();
const cc=qr(q,f.c),ur=qr(q,f.u),vr=qr(q,f.v),p0=P(cc),pu=P([cc[0]+ur[0],cc[1]+ur[1],cc[2]+ur[2]]),pv=P([cc[0]+vr[0],cc[1]+vr[1],cc[2]+vr[2]]),k=.3/100;
ctx.save();ctx.transform((pu.x-p0.x)*k,(pu.y-p0.y)*k,-(pv.x-p0.x)*k,-(pv.y-p0.y)*k,p0.x,p0.y);ctx.font='700 100px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
ctx.fillStyle=`rgba(255,236,170,${.35+.65*n[2]})`;ctx.fillText(String(die.lab[i]),0,6);ctx.restore()});
ctx.restore()}
return{make,draw}})();
let DQ=[],DBUSY=false;
/* o = {v: valor do dado que vale, d: [dados rolados], who: quem jogou, sub: texto pequeno, t: total} */
function dieRoll(o){if(!d3On()||!o||!(+o.v>=1))return;DQ.push(o);if(DQ.length>4)DQ.splice(0,DQ.length-4);if(!DBUSY){DBUSY=true;setTimeout(dieNext,dieDelay())}}
function dieNext(){const o=DQ.shift();if(!o){DBUSY=false;return}
const sum=!!o.sum,fc=sum?Math.max(2,Math.min(1000,Math.round(+o.f)||6)):50,ds=(Array.isArray(o.d)&&o.d.length?o.d.slice(0,sum?6:2):[o.v]).map(x=>Math.max(1,Math.min(fc,+x||1))),n=ds.length,v=sum?Math.max(1,Math.round(+o.v)||ds.reduce((a,b)=>a+b,0)):Math.max(1,Math.min(50,+o.v)),crit=sum?0:v==50?1:v==1?-1:0,reduce=(()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}})();
let ov=document.getElementById('dieov');if(ov)ov.remove();ov=document.createElement('div');ov.id='dieov';
const W=250,H=240,dpr=Math.min(2,window.devicePixelRatio||1);
ov.innerHTML=`<canvas width="${W*n*dpr}" height="${H*dpr}" style="width:${Math.min(W*n,innerWidth-20)}px;height:${H*(Math.min(W*n,innerWidth-20)/(W*n))}px"></canvas><div class="dtx"><small class="dwho"></small><small class="dlb"></small><b class="dv${crit>0?' ok':crit<0?' bad':''}"></b><div class="dps${diePt(o.pt).length?' has':''}"></div><small class="dsb"></small></div>`;
document.body.appendChild(ov);const cv=ov.querySelector('canvas'),ctx=cv.getContext('2d');ctx.scale(dpr,dpr);
const dies=ds.map(x=>D3.make(x,fc)),t0=performance.now(),DUR=reduce?1:DIE_MS;let landed=false;
const pt=diePt(o.pt),total=Number.isFinite(+o.t)?+o.t:null;
const finish=()=>{landed=true;const who=ov.querySelector('.dwho'),dv=ov.querySelector('.dv'),sb=ov.querySelector('.dsb'),ps=ov.querySelector('.dps'),lb=ov.querySelector('.dlb');who.textContent=(o.who||'Alguém')+' rolou';dv.textContent=v;lb.textContent=pt.length?(sum?'dados':'dado'):'';
sb.textContent=[o.sub||'',sum?(n>1?'dados ('+ds.join(', ')+')':''):n>1?`${(+o.a>0?'vantagem':'desvantagem')} (${ds.join(', ')})`:'',!pt.length&&total!=null&&total!=v?'total '+total:'',crit>0?'⭐ Crítico!':crit<0?'💀 Falha catastrófica':''].filter(Boolean).join(' · ');ov.classList.add('res');
const tick=(a,b,ms)=>{if(reduce||a==b||!ov.parentNode){dv.textContent=b;return}const t1=performance.now();const f=now=>{if(!ov.parentNode)return;const q=Math.min(1,(now-t1)/ms),e=1-Math.pow(1-q,3);dv.textContent=Math.round(a+(b-a)*e);if(q<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
let cur=v;pt.forEach((x,i)=>setTimeout(()=>{if(!ov.parentNode)return;const last=i==pt.length-1,to=last&&total!=null?total:cur+x[1],ch=document.createElement('span');ch.className='dp '+(x[1]>0?'up':'dn');ch.innerHTML=`<b>${x[1]>0?'+':'−'}${Math.abs(x[1])}</b> ${E(x[0])}`;ps.appendChild(ch);
tick(cur,to,DIE_STEP-250);cur=to;dv.classList.remove('pop');void dv.offsetWidth;dv.classList.add('pop');if(last)lb.textContent='total'},reduce?0:DIE_PRE+i*DIE_STEP));
setTimeout(()=>{ov.classList.add('out');setTimeout(()=>{if(ov.parentNode)ov.remove();dieNext()},650)},pt.length&&!reduce?DIE_HOLD+dieSeq(o.pt):DIE_HOLD)};
const frame=now=>{if(!ov.parentNode)return;const p=Math.min(1,(now-t0)/DUR);ctx.clearRect(0,0,W*n,H);
dies.forEach((d,i)=>{const chosen=sum||n==1||d.val==v&&!dies.slice(0,i).some(x=>x.val==v),R=p>=1&&!chosen?60:78;D3.draw(ctx,d,W*(i+.5),H/2,R,p,p>=1&&!chosen?.4:1,p>=1&&chosen,crit)});
if(p<1)requestAnimationFrame(frame);else if(!landed)finish()};requestAnimationFrame(frame)}
/* rolagem de outra pessoa vinda do histórico de dados da sala */
/* rolagens de dano/cura/barreira (vários dados somados): mostra os dados e depois soma atributo, perícia e fixo, como no teste d50 */
const dieFc=s=>{let m=0;String(s||'').replace(/\d*d(\d+)/gi,(x,f)=>{m=Math.max(m,+f)});return m||6};
function dieSum(who,sub,dd,fc,t,fl,an,av,sk,sv,mv){dd=(Array.isArray(dd)?dd:[]).map(x=>Math.round(+x)||0).filter(x=>x>0);if(!dd.length||dd.length>6)return;
const pt=[[an,av],[sk,sv],['Fixo',fl],[mv>0?'Buff':'Debuff',mv]].filter(x=>x[0]&&(+x[1]||0)).map(x=>[String(x[0]),+x[1]]);
dieRoll({v:dd.reduce((a,b)=>a+b,0),d:dd,f:fc||6,sum:1,t:+t,who,sub:xs(sub,60),pt})}
function dieScan(r,first){const seen=R.dseen||(R.dseen=new Set());r.forEach(x=>{if(seen.has(x.id))return;seen.add(x.id);if(first||x.p==myPid())return;const sm=(x.k=='h'||x.k=='d')&&Array.isArray(x.dd)&&x.dd.length;if(x.k!='t'&&!sm)return;if(R.role!='m'&&(x.sec||(x.m&&!x.rv)))return;if(Date.now()-(+x.ts||0)>20000)return;
if(sm){dieSum(xs(x.cn||x.n,30),x.l,x.dd,x.fc,x.t,x.fl,x.an,x.av,x.sk,x.sv,x.mv);return}dieRoll({v:+x.v,d:Array.isArray(x.d)?x.d:[+x.v],a:+x.a||0,t:+x.t,who:xs(x.cn||x.n,30),sub:xs(x.l,60),pt:x.pt})})}
(function(){const b=document.getElementById('d3t');if(b)b.classList.toggle('off',!d3On())})();

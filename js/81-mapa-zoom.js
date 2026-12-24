/* 81-mapa-zoom — Visualizador do mapa de Esperia (zoom e arrasto) */
function lvzInit(v){const im=v.querySelector('img'),hint=v.querySelector('.lvzh');let sc=1,tx=0,ty=0,s0=1;const P=new Map();let pd=0;
const ap=()=>{im.style.transform='translate('+tx+'px,'+ty+'px) scale('+sc+')'};
const fit=()=>{const W=v.clientWidth,H=v.clientHeight,nw=im.naturalWidth||1,nh=im.naturalHeight||1;s0=Math.min((W-20)/nw,(H-20)/nh);sc=s0;tx=(W-nw*sc)/2;ty=(H-nh*sc)/2;ap()};
const zoom=(f,mx,my)=>{const n=Math.max(s0*.5,Math.min(s0*10,sc*f));tx=mx-(mx-tx)*(n/sc);ty=my-(my-ty)*(n/sc);sc=n;ap()};
if(im.complete&&im.naturalWidth)fit();else im.onload=fit;
v.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.15:1/1.15,e.clientX,e.clientY)},{passive:false});
v.addEventListener('contextmenu',e=>e.preventDefault());
v.addEventListener('dblclick',e=>{if(e.target.closest('button'))return;fit()});
v.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;try{v.setPointerCapture(e.pointerId)}catch(_){}P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size==2){const a=[...P.values()];pd=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}v.classList.add('mv');if(hint)hint.style.opacity=0});
v.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;const x=e.clientX,y=e.clientY;
if(P.size==1){tx+=x-o.x;ty+=y-o.y;o.x=x;o.y=y;ap()}
else if(P.size==2){o.x=x;o.y=y;const a=[...P.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(pd>0)zoom(d/pd,(a[0].x+a[1].x)/2,(a[0].y+a[1].y)/2);pd=d}});
const up=e=>{P.delete(e.pointerId);if(!P.size)v.classList.remove('mv');pd=0};
v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up);
window.addEventListener('resize',()=>{if(document.getElementById('lvz')===v)fit()});
const esc=e=>{if(e.key=='Escape'){v.remove();document.removeEventListener('keydown',esc)}};document.addEventListener('keydown',esc)}

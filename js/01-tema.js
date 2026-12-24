/* 01-tema — Personalização de tema (cores, modo claro/escuro) */

try{const _t=localStorage.getItem('gods-theme');if(_t==='dark'||_t==='light')document.documentElement.dataset.theme=_t}catch(e){}
/* ===== PERSONALIZAÇÃO DE TEMA ===== */
const THP=[['ouro','Dourado',null],['rubi','Rubi',[352,70]],['laranja','Âmbar',[22,85]],['esmeralda','Esmeralda',[150,60]],['turquesa','Turquesa',[178,65]],['oceano','Oceano',[210,70]],['ametista','Ametista',[270,55]],['rosa','Rosa',[325,70]],['grafite','Grafite',[220,9]]];
const thGet=()=>{try{const o=JSON.parse(localStorage.getItem('gods-accent')||'null');return o&&typeof o=='object'?o:{k:'ouro'}}catch(e){return{k:'ouro'}}};
const hex2hsl=x=>{const r=parseInt(x.slice(1,3),16)/255,g=parseInt(x.slice(3,5),16)/255,b=parseInt(x.slice(5,7),16)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2;let h=0;if(d){h=mx==r?((g-b)/d)%6:mx==g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return[Math.round(h),Math.round((d?d/(1-Math.abs(2*l-1)):0)*100),Math.round(l*100)]};
const hexOk=x=>/^#[0-9a-f]{6}$/i.test(String(x||''));
const hsl2hex=(h,s,l)=>{s/=100;l/=100;const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2,[r,g,b]=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return'#'+[r,g,b].map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('')};
function thHS(o){if(o.k=='custom'){if(hexOk(o.hex)){const[h,s,l]=hex2hsl(o.hex);return[h,s,l]}return[Math.round(+o.h||0)%360,Math.max(20,Math.min(90,+o.s||60)),50]}const p=THP.find(x=>x[0]==o.k);return p&&p[2]?[p[2][0],p[2][1],null]:null}
function thCss(h,s,l){const sb=s<8?s:Math.max(s,12),lite=Math.min(l==null?(h>45&&h<190?27:33):l,45),dark=Math.max(l==null?62:l,52),
la=`hsl(${h},${s}%,${lite}%)`,da=l==null?`hsl(${h},${Math.min(s+10,88)}%,${dark}%)`:`hsl(${h},${s}%,${dark}%)`,
tl=lite>=42&&h>45&&h<190?'#111':'#fff',td=dark>=50?`hsl(${h},40%,8%)`:'#fff';
const L=`--bg:hsl(${h},${Math.min(sb,30)}%,93%);--card:hsl(${h},${Math.min(sb,40)}%,97%);--ink:hsl(${h},${Math.min(s,30)}%,12%);--mut:hsl(${h},${Math.min(s,18)}%,40%);--line:hsl(${h},${Math.min(sb,28)}%,80%);--acc:${la};--bt:${tl};`,
D=`--bg:hsl(${h},${Math.min(sb,28)}%,7%);--card:hsl(${h},${Math.min(sb,24)}%,11%);--ink:hsl(${h},${Math.min(s,25)}%,90%);--mut:hsl(${h},${Math.min(s,14)}%,63%);--line:hsl(${h},${Math.min(sb,20)}%,20%);--acc:${da};--bt:${td};`;
return`:root{${L}}@media(prefers-color-scheme:dark){:root:not([data-theme="light"]){${D}}}:root[data-theme="light"]{${L}}:root[data-theme="dark"]{${D}}`}
function thApply(o){o=o||thGet();let e=document.getElementById('thx');const hs=thHS(o);if(!hs){if(e)e.remove();return}if(!e){e=document.createElement('style');e.id='thx';document.head.appendChild(e)}e.textContent=thCss(hs[0],hs[1],hs[2])}
function thSave(o){try{localStorage.setItem('gods-accent',JSON.stringify(o))}catch(e){}thApply(o)}
function thOpen(){let e=document.getElementById('thm');if(e){e.remove();return}
e=document.createElement('div');e.id='thm';document.body.appendChild(e);
const paint=()=>{const o=thGet(),rt=document.documentElement.dataset.theme||'',hs=thHS(o)||[40,70,50],cv=hexOk(o.hex)?o.hex.toLowerCase():hsl2hex(hs[0],Math.max(40,hs[1]),50);
e.innerHTML=`<div class="thb"><div class="thh"><b>🎨 Personalizar</b><button data-t="x" title="Fechar">✕</button></div>
<small class="mut">Modo</small><div class="thr">${[['','🖥️ Auto'],['light','☀️ Claro'],['dark','🌙 Escuro']].map(([v,n])=>`<button data-t="m" data-v="${v}" class="${rt==v?'on':''}">${n}</button>`).join('')}</div>
<small class="mut">Cores</small><div class="thg">${THP.map(([id,n,p])=>{const c=p?`hsl(${p[0]},${Math.min(p[1]+10,88)}%,58%)`:'#e0b050';return`<button data-t="c" data-v="${id}" class="${o.k==id?'on':''}"><i style="background:${c}"></i>${n}</button>`}).join('')}</div>
<label class="thr" style="margin-top:8px"><span style="flex:1">🎯 Cor personalizada</span><input type="color" id="thc" value="${cv}" class="${o.k=='custom'?'on':''}"></label>
</div>`};
paint();
e.onclick=ev=>{const b=ev.target.closest('[data-t]');if(ev.target===e){e.remove();return}if(!b)return;const t=b.dataset.t;
if(t=='x')e.remove();
else if(t=='m'){const r=document.documentElement;if(b.dataset.v){r.dataset.theme=b.dataset.v;try{localStorage.setItem('gods-theme',b.dataset.v)}catch(_){}}else{delete r.dataset.theme;try{localStorage.removeItem('gods-theme')}catch(_){}}paint()}
else if(t=='c'){thSave({k:b.dataset.v});paint()}};
e.oninput=ev=>{if(ev.target.id=='thc'){thSave({k:'custom',hex:ev.target.value.toLowerCase()});const cl=e.querySelectorAll('.thg button.on');cl.forEach(b=>b.classList.remove('on'));ev.target.classList.add('on')}};
}
document.addEventListener('keydown',e=>{if(e.key=='Escape'){const t=document.getElementById('thm');if(t)t.remove()}});
thApply();


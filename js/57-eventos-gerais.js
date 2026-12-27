/* 57-eventos-gerais — Eventos globais e autocompletar */
function setB(el){const c=el.dataset.cid?S.chars.find(x=>x.id==el.dataset.cid):cc();if(!c)return;sp(c,el.dataset.b,el.type=='number'?(+el.value||0):el.value);save()}
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(el&&!/^(SELECT|INPUT|OPTION)$/.test(el.tagName))act(el)});
document.addEventListener('change',e=>{const el=e.target;if(el.dataset.a&&/^(SELECT|INPUT)$/.test(el.tagName))return act(el);if(el.dataset.b){setB(el);if(/^(armad|acess)\./.test(el.dataset.b)){const c0=cc();if(c0)clampRes(c0)}if(el.tagName=='SELECT'||el.type=='number'||el.dataset.b=='ocup'||/^hab\.\d+\.dm$/.test(el.dataset.b))render()}});
document.addEventListener('input',e=>{const el=e.target;if(el.dataset.b&&(el.tagName=='TEXTAREA'||el.type=='text'))setB(el)});
function popEl(){let p=eid('fpop');if(!p){p=document.createElement('div');p.id='fpop';p.innerHTML='<button type="button" data-f="b" title="Negrito (Ctrl+B)"><b>B</b></button><button type="button" data-f="i" title="Itálico (Ctrl+I)"><i>I</i></button>';document.body.appendChild(p);
p.addEventListener('mousedown',e=>e.preventDefault());
p.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;e.preventDefault();const t=eid(p.dataset.for);if(t){applyFmt(t,b.dataset.f);setTimeout(updPop,0)}})}return p}
function caretXY(t,pos){const cs=getComputedStyle(t),m=document.createElement('div'),s=m.style;['fontFamily','fontSize','fontWeight','fontStyle','letterSpacing','lineHeight','textTransform','wordSpacing','textIndent','paddingTop','paddingRight','paddingBottom','paddingLeft','borderTopWidth','borderRightWidth','borderBottomWidth','borderLeftWidth','borderTopStyle','borderLeftStyle','borderRightStyle','borderBottomStyle','boxSizing','tabSize'].forEach(k=>{s[k]=cs[k]});
s.position='absolute';s.visibility='hidden';s.whiteSpace='pre-wrap';s.wordWrap='break-word';s.overflow='hidden';s.top='0';s.left='-9999px';s.width=t.offsetWidth+'px';
m.textContent=t.value.slice(0,pos);const sp=document.createElement('span');sp.textContent='​';m.appendChild(sp);document.body.appendChild(m);
const r=t.getBoundingClientRect(),lh=parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.3,o={x:r.left+sp.offsetLeft-t.scrollLeft,y:r.top+sp.offsetTop-t.scrollTop,lh};document.body.removeChild(m);return o}
function hidePop(){const p=eid('fpop');if(p)p.style.display='none'}
function updPop(){const t=document.activeElement;if(!t||t.tagName!='TEXTAREA'||!t.dataset||!t.dataset.rich||t.selectionStart==t.selectionEnd){hidePop();return}
const p=popEl();p.dataset.for=t.id;p.style.display='flex';const a=caretXY(t,t.selectionStart),b=caretXY(t,t.selectionEnd),w=p.offsetWidth,hh=p.offsetHeight,vw=innerWidth,vh=innerHeight,coarse=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
let x=(Math.abs(a.y-b.y)<2?(a.x+b.x)/2:a.x)-w/2,y=coarse?b.y+b.lh+10:a.y-hh-8;if(y<4)y=b.y+b.lh+10;if(y+hh>vh-4)y=Math.max(4,a.y-hh-8);x=Math.max(6,Math.min(vw-w-6,x));p.style.left=x+'px';p.style.top=y+'px'}
let ppT=null;const schedPop=()=>{clearTimeout(ppT);ppT=setTimeout(updPop,40)};
document.addEventListener('selectionchange',schedPop);document.addEventListener('select',schedPop,true);document.addEventListener('mouseup',schedPop,true);document.addEventListener('keyup',schedPop,true);document.addEventListener('touchend',schedPop,true);
addEventListener('resize',hidePop);document.addEventListener('scroll',()=>{if(eid('fpop')&&eid('fpop').style.display!='none')schedPop()},true);
document.addEventListener('focusout',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.rich){const p=eid(t.id+'-p');if(p&&HASF(t.value)){p.innerHTML=fmtR(t.value);t.style.display='none';p.style.display=''}}setTimeout(updPop,0)});
document.addEventListener('keydown',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.rich&&(e.ctrlKey||e.metaKey)&&!e.altKey){const k=(e.key||'').toLowerCase();if(k=='b'||k=='i'){e.preventDefault();applyFmt(t,k)}}});
document.addEventListener('toggle',e=>{if(e.target.dataset&&e.target.dataset.o)ui.open[e.target.dataset.o]=e.target.open},true);
$('#adv').onchange=e=>{ui.adv=+e.target.value;try{ppAdvSync()}catch(_){}};

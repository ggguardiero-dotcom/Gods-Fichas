/* 64-lista-suspensa — Lista suspensa tematizada */
/* ===== LISTA SUSPENSA TEMATIZADA (substitui o datalist nativo) ===== */
(()=>{let box=null,inp=null,items=[],sel=-1,ot=0;const norm=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const opts=id=>{const d=document.getElementById(id);return d?[...d.options].map(o=>o.value||o.textContent):[]};
function close(){if(box){box.remove();box=null}inp=null;items=[];sel=-1}
function paint(){if(!box)return;box.innerHTML=items.map((t,i)=>`<div class="dl-i${i==sel?' on':''}" data-i="${i}">${E(t)}</div>`).join('');const a=box.querySelector('.on');if(a)a.scrollIntoView({block:'nearest'})}
function open(el,all){const q=all?'':norm(el.value),l=opts(el.dataset.dl).filter(t=>!q||norm(t).includes(q));if(!l.length||(l.length==1&&norm(l[0])==norm(el.value))){close();return}
inp=el;items=l;sel=-1;ot=Date.now();if(!box){box=document.createElement('div');box.id='dlbox';document.body.appendChild(box);box.addEventListener('mousedown',e=>{e.preventDefault();const d=e.target.closest('.dl-i');if(d)pick(+d.dataset.i)})}
const reposition=1;const r=el.getBoundingClientRect(),vh=innerHeight,below=vh-r.bottom,up=below<200&&r.top>below;box.style.left=Math.max(4,Math.min(r.left,innerWidth-Math.max(r.width,180)-4))+'px';box.style.minWidth=Math.max(r.width,180)+'px';
if(up){box.style.top='';box.style.bottom=(vh-r.top+3)+'px';box.style.maxHeight=Math.min(280,r.top-10)+'px'}else{box.style.bottom='';box.style.top=(r.bottom+3)+'px';box.style.maxHeight=Math.min(280,below-10)+'px'}paint()}
function pick(i){const el=inp,v=items[i];if(!el||v==null)return;el.value=v;close();el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}
document.addEventListener('focusin',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.dl)open(t,true)});
document.addEventListener('input',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.dl)open(t,false)});
document.addEventListener('focusout',e=>{if(inp&&e.target===inp)setTimeout(close,120)});
document.addEventListener('keydown',e=>{if(!box||e.target!==inp)return;if(e.key=='ArrowDown'){e.preventDefault();sel=Math.min(items.length-1,sel+1);paint()}else if(e.key=='ArrowUp'){e.preventDefault();sel=Math.max(0,sel-1);paint()}else if(e.key=='Enter'&&sel>=0){e.preventDefault();pick(sel)}else if(e.key=='Escape'){close()}});
window.addEventListener('scroll',e=>{if(box&&Date.now()-ot>500&&!(e.target&&e.target.closest&&e.target.closest('#dlbox')))close()},true);window.addEventListener('resize',close)})();
function badgeUpd(){try{const n=ui.unread||0;const b=eid('tbchat');if(b)b.innerHTML='💬'+(n?'<small> '+n+'</small>':'');const pc=eid('pchatr');if(pc)pc.innerHTML='＋ '+PJ.c+(n?'<small> '+n+'</small>':'');const h=eid('hamb');if(h)h.outerHTML=hambHtml();document.querySelectorAll('#sb button[data-a="sala"]').forEach(x=>{x.textContent=(R?'Entrar na sala '+R.code:'Abrir sala online')+(n?' 💬'+n:'')})}catch(e){}}

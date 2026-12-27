/* 30-calculo-e-ui-base — Cálculos de ficha (HP, mana, fé, perícias) e componentes de UI */
function save(){try{localStorage.setItem(LK('gods'),JSON.stringify(S))}catch(e){try{$('#res').innerHTML='⚠️ Sem espaço no armazenamento do navegador: use imagens menores ou exporte um backup.'}catch(_){}}bkSoon();syncSoon()}
function sp(o,p,v){const k=p.split('.'),l=k.pop();k.reduce((a,x)=>a[x],o)[l]=v}
function clampRes(c){const k=calc(c);['hp','mn','fe'].forEach(y=>{if(c[y]!=null&&+c[y]>k[y+'M'])c[y]=k[y+'M']})}
function calc(c){const k=calc0(c),m=c.mod||{},ky=caKey(c),cm=+c[ky]||0;if(ky=='caM')k.ca+=cm;k.caB=k.ca-cm;k.caM=cm;const eb=eqBon(c);k.eb=eb;k.hpM=Math.max(0,k.hpM+eb.hp);k.mnM=Math.max(0,k.mnM+eb.mn);k.feM=Math.max(0,k.feM+eb.fe);k.hpB=k.hpM;k.mnB=k.mnM;k.feB=k.feM;k.hpM=Math.max(0,k.hpM+(+m.hp||0));k.mnM=Math.max(0,k.mnM+(+m.mn||0));k.feM=Math.max(0,k.feM+(+m.fe||0));return k}
const petIco=c=>c.pk=='Invocação'?'🔮':'🐾',petPc=c=>(c.pk=='Invocação'?0:6)+(+c.pcX||0);
function calcP(c){const tot={};A.forEach(([k])=>tot[k]=(+c.at[k]||0)+(+c.ou[k]||0));const l=Math.max(1,+c.nivel||1);
return{l,cl:{hp:0,ca:()=>0,sk:[],at:{}},tot,free:[],lv:()=>0,pp:0,esp:0,mes:0,ppT:0,pool:24,used:A.reduce((a,[k])=>a+(+c.at[k]||0),0),lim:11,hpM:Math.max(0,Math.round((+c.hpB||0)+l*5+tot.vig*(+c.hpMul||0))),mnM:Math.max(0,(+c.mnB||0)+Math.floor(tot.int/3)),feM:Math.max(0,(+c.feB||0)+Math.floor(tot.fe/3)),ca:+c.caX||0}}
function calcS(c){const tot={};A.forEach(([k])=>tot[k]=(+c.at[k]||0)+(+c.ou[k]||0));return{l:+c.nivel||1,cl:{hp:0,ca:()=>0,sk:[],at:{}},tot,free:[],lv:()=>0,pp:0,esp:0,mes:0,ppT:0,pool:0,used:0,lim:99,hpM:Math.max(0,+c.hpMax||0),mnM:Math.max(0,+c.mnMax||0),feM:Math.max(0,+c.feMax||0),ca:(RACAS[c.raca]||0)+(+c.caX||0)}}
function calc0(c){if(c.tipo=='pet')return calcP(c);if(c.tipo&&c.tipo!='pers')return calcS(c);const l=+c.nivel||1,cl=CL[c.classe]||CL.Combatente,tot={};
A.forEach(([k])=>tot[k]=(+c.at[k]||0)+((cl.at||{})[k]||0)+(c.raca=='Tenshi'&&k=='fe'?1:0)+(+c.ou[k]||0));
const free=[...new Set([...cl.sk,...(c.classe=='Suporte'?c.sup.filter(Boolean):[]),...ocSk(c)])],lv=n=>Math.max(c.per[n]||0,free.includes(n)?1:0);
let pp=0,esp=0,mes=0;skl(c).forEach(n=>{const v=lv(n);if(v){pp+=Math.max(0,CST[v]-(free.includes(n)?1:0));if(v==2)esp++;if(v==3)mes++}});
return{l,cl,tot,free,lv,pp,esp,mes,lock:l<=1,ppT:9+(+c.ppX||0)+(c.raca=='Humano'?1:0),pool:45+Math.floor(l/3)+(c.raca=='Humano'?1:0),used:A.reduce((s,[k])=>s+(+c.at[k]||0),0),lim:Math.min(50,15+5*Math.floor(l/10)),
hpM:50+l*5+tot.vig*cl.hp,ca:(RACAS[c.raca]||0)+cl.ca(l)+sumOn(c.armad)+sumOn(c.acess)+(+c.caX||0),mnM:14+2*Math.floor(tot[c.ma]/2)+(c.classe=='Arcanista'?4+2*Math.floor(l/5):0),feM:3+Math.floor(tot.fe/5)+(c.classe=='Devoto'?2+Math.floor(l/5):0)}}
const opts=(a,s)=>a.map(x=>`<option ${x==s?'selected':''}>${x}</option>`).join(''),aopts=s=>A.map(([k,n])=>`<option value="${k}" ${k==s?'selected':''}>${n}</option>`).join('');
const inp=(lb,p,v,t='text',x='')=>`<label>${lb}<input type="${t}" data-b="${p}" value="${E(v)}" ${String(x).replace(/\blist=(\w+)/,'data-dl="$1" autocomplete="off"')}></label>`;
function bar(lb,key,cur,max,col){return`<div class="bar"><div class="bl"><b>${lb}</b><span>${cur}/${max}${(cc().mod||{})[key]?` <small class="warn">(máx. ${cc().mod[key]>0?'+':''}${cc().mod[key]})</small>`:''}</span></div><div class="bt"><i style="width:${max?Math.max(0,Math.min(100,cur/max*100)):0}%;background:var(--${col})"></i></div><div class="bb" style="flex-wrap:wrap">${[-5,-1,1,5].map(v=>`<button data-a="adj" data-k="${key}" data-v="${v}">${v>0?'+'+v:v}</button>`).join('')}<input type="number" min="0" id="v${key}" placeholder="valor" style="width:84px"><button data-a="adjm" data-k="${key}" data-s="-1" title="Tirar o valor digitado">−</button><button data-a="adjm" data-k="${key}" data-s="1" title="Somar o valor digitado">+</button>${(cc().tipo||'pers')=='pers'?`<button data-a="edr" data-k="${key}" title="Editar máximo" style="background:var(--line);color:var(--ink);margin-left:auto">✏️</button>`:''}</div></div>`}
const growEl=e=>{e.style.height='auto';e.style.height=e.scrollHeight+2+'px'};
function fitStages(){try{document.querySelectorAll('.nstage').forEach(st=>{const rt=st.querySelector('.rt');if(rt){rt.style.marginLeft=rt.style.marginRight=''}st.style.paddingTop='';st.style.minHeight='';const sr=st.getBoundingClientRect(),gap=10;let m=0,ml=0,mr=0,pt=0;
if(rt){const tr=rt.getBoundingClientRect();st.querySelectorAll('.niw.abs').forEach(w=>{const wr=w.getBoundingClientRect();m=Math.max(m,wr.bottom-sr.top);
if(wr.bottom<=tr.top+2||wr.top>=tr.bottom-2||wr.right<=tr.left||wr.left>=tr.right)return;
if((wr.left+wr.width/2)>(sr.left+sr.width/2))mr=Math.max(mr,Math.round(sr.right-wr.left+gap));else ml=Math.max(ml,Math.round(wr.right-sr.left+gap));
pt=Math.max(pt,Math.round(wr.bottom-tr.top+gap))});
if(ml||mr){if(sr.width-ml-mr>=150){rt.style.marginLeft=ml+'px';rt.style.marginRight=mr+'px'}else{st.style.paddingTop=pt+'px';m=0}}}
else st.querySelectorAll('.niw.abs').forEach(w=>{m=Math.max(m,w.getBoundingClientRect().bottom-sr.top)});
st.style.minHeight=m?Math.ceil(m+8)+'px':''})}catch(e){}}
document.addEventListener('load',e=>{if(e.target&&e.target.classList&&e.target.classList.contains('nimg'))fitStages()},true);
let fitT=0;addEventListener('resize',()=>{clearTimeout(fitT);fitT=setTimeout(()=>{fitStages();fitSpo()},120)});
function fitSpo(){try{const p=document.querySelector('.spo');if(!p)return;p.style.transform='';const r=p.getBoundingClientRect(),vw=document.documentElement.clientWidth||innerWidth;let dx=0;if(r.left<8)dx=8-r.left;else if(r.right>vw-8)dx=vw-8-r.right;if(dx)p.style.transform='translateX('+Math.round(dx)+'px)'}catch(e){}}
function growAll(){try{document.querySelectorAll('textarea[data-grow]').forEach(growEl)}catch(e){}fitStages();fitSpo()}
document.addEventListener('input',e=>{if(e.target&&e.target.dataset&&e.target.dataset.grow)growEl(e.target)});
const hambHtml=()=>`<button id="hamb" class="hamb" data-a="menu" title="Menu" aria-label="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M7 9h10M7 12h10M7 15h10"/></svg>${ui.unread?'<i class="bdg">'+ui.unread+'</i>':''}</button>`;
function sideMenu(){if(!ui.menu)return'';const cur=selCur();
return`<div id="sbov" data-a="menu"></div><aside id="sb"><div class="sbc"><b>📜 Fichas</b><div class="sbl">${selChars().map(x=>`<button class="sbi ${x.id==cur?'on':''}" data-a="selc" data-id="${E(x.id)}">${x.tipo=='ini'?'👹 ':x.tipo=='npc'?'🧑 ':x.tipo=='pet'?petIco(x)+' ':''}${E(x.nome)}</button>`).join('')}</div><div class="sbx"><button data-a="new">＋ Nova</button><button data-a="bk">📤 Exportar</button><button data-a="bkm" title="Backups automáticos">🛟</button><button data-a="del" style="background:var(--bad)" title="Excluir a ficha selecionada">🗑️</button></div></div><div class="sbc"><b>🏠 Sala</b><button data-a="sala" style="width:100%">${R?'Entrar na sala '+E(R.code):'Abrir sala online'}${ui.unread?' 💬'+ui.unread:''}</button></div><div class="sbc"><b>📖 Arquivos de Cronus</b><button data-a="livro" style="width:100%">Abrir o livro</button></div><div class="sbc"><b>🆕 Novidades</b><button data-a="clg" style="width:100%">Ver mudanças do site</button></div></aside>`}
const barVis=()=>document.body.classList.toggle('nobar',!R);


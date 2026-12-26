/* 71-mesa — Mesa (quadro do mestre): zoom, janelas e cálculos */
/* ===== MESA (whiteboard do mestre) ===== */
const BW=6400,BH=4400;
let dg=null,pn=null,sd=null,wtg=null;
const ZMIN=.25,ZMAX=2;
function zm(){const z=+bd().zm;return z>=ZMIN&&z<=ZMAX?z:1}
function zlab(){const e=eid('zl');if(e)e.textContent=Math.round(zm()*100)+'%'}
/* zoom: vários eventos de roda/pinça no mesmo quadro de tela viram uma única atualização */
let zq=null;function zoomSoon(nz,mx,my){if(!zq){zq={nz,mx,my};requestAnimationFrame(()=>{const q=zq;zq=null;if(q)setZoom(q.nz,q.mx,q.my)})}else{zq.nz=nz;zq.mx=mx;zq.my=my}}
function setZoom(nz,mx,my){const bo=eid('board'),b=bd(),z=zm();nz=Math.max(ZMIN,Math.min(ZMAX,nz));if(Math.abs(nz-z)<1e-4)return;
if(!bo){b.zm=nz;return}if(mx==null){mx=bo.clientWidth/2;my=bo.clientHeight/2}
const px=(bo.scrollLeft+mx)/z,py=(bo.scrollTop+my)/z;b.zm=nz;const s=eid('bsz'),n=eid('bin');if(s){s.style.width=BW*nz+'px';s.style.height=BH*nz+'px'}if(n)n.style.transform='scale('+nz+')';
bo.scrollLeft=px*nz-mx;bo.scrollTop=py*nz-my;ui.bs=[bo.scrollLeft,bo.scrollTop];zlab();clearTimeout(setZoom.t);setZoom.t=setTimeout(save,400)}
function bd(){if(!S.board||typeof S.board!='object')S.board={};const b=S.board;b.z=+b.z||10;if(!Array.isArray(b.wins))b.wins=[];if(!Array.isArray(b.sounds))b.sounds=[];if(!b.pj||typeof b.pj!='object')b.pj={};return b}
const ICO={pers:'🧙',ini:'👹',npc:'🧑',pet:'🐾'};
const cleanSt=st=>{const o={};if(st&&typeof st=='object')for(const[p,s]of Object.entries(st)){if(/^[A-Za-z0-9]{4,16}$/.test(p)&&s&&typeof s=='object')o[p]=s}return o};
const stSig=st=>JSON.stringify(Object.entries(st).sort((a,b)=>a[0]<b[0]?-1:1).map(([p,s])=>[p,{...s,t:Date.now()-(+s.t||0)>60000?0:1}]));
function wide(on){try{const a=document.getElementById('app');if(a&&a.classList)a.classList.toggle('wide',!!on)}catch(e){}}
const wtitle=o=>{if(o.t=='sheet'){const c=S.chars.find(x=>x.id==o.ref);return c?`${ICO[c.tipo||'pers']} ${c.nome||''}`:'Ficha'}if(o.t=='pj'){const s=(R&&R.st||{})[o.ref];return s?`🎲 ${s.n||''} (${s.p||''})`:'🎲 Jogador'}if(o.t=='chat')return'💬 Chat';if(o.t=='dice')return'🎲 Dados';if(o.t=='ini')return'⚔️ Combate / Turnos';if(o.t=='snd')return'🔊 Sons';if(o.t=='img')return imgOk(o.img)?'🖼️ '+(o.nm||'Imagem'):o.nt?'📎 Anexo':'🖼️ Imagem / Anexo';return'📝 Nota'};
function boardWins(){const b=bd();b.wins=b.wins.filter(o=>o&&(o.t=='note'||o.t=='img'||o.t=='pj'||o.t=='chat'||o.t=='dice'||o.t=='ini'||o.t=='snd'||(o.t=='sheet'&&S.chars.some(x=>x.id==o.ref))));b.wins.forEach(wiMig);return b.wins}
const DSZ={sheet:[360,480],pj:[340,330],note:[250,200],chat:[330,400],dice:[360,400],ini:[380,460],snd:[340,430],img:[320,240]};
function newWin(t,ref){const b=bd(),bo=eid('board'),z=zm(),vw=bo?bo.clientWidth/z:1000,vh=bo?bo.clientHeight/z:700,sx=bo?bo.scrollLeft/z:(BW-vw)/2,sy=bo?bo.scrollTop/z:(BH-vh)/2,n=b.wins.length%8,[w,h]=DSZ[t]||DSZ.note;
const o={id:'w'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),t,ref:ref||'',x:Math.max(0,Math.min(BW-w,Math.round(sx+Math.max(8+n*12,(vw-w)/2+(n-3)*28)))),y:Math.max(0,Math.min(BH-h,Math.round(sy+Math.max(8+n*12,(vh-h)/2+(n-3)*28)))),w,h,z:++b.z,mn:false,txt:''};b.wins.push(o);return o}
/* janela única "Imagem / Anexo" (substitui a Nota e a janela de imagem): a imagem pode ser esticada/encolhida livremente
   e o anexo é uma caixa de texto opcional que o mestre move e redimensiona onde quiser. Medidas em px do quadro. */
const wiHas=o=>imgOk(o.img);
const wiIw=o=>(wiHas(o)||!o.nt)?Math.max(110,Math.round(+o.w||320)):0;                     /* largura da imagem (ou do espaço reservado) */
const wiIh=o=>wiIw(o)?Math.round(wiIw(o)*(+o.ar||(wiHas(o)?.75:.6))):0;                    /* altura da imagem */
function wiTp(o){if(!o.nt)return null;const p=o.tp,n=v=>Math.round(+v)||0,iw=wiIw(o),ih=wiIh(o);
 if(p&&typeof p=='object'&&p.w!=null)return{x:Math.max(0,n(p.x)),y:Math.max(0,n(p.y)),w:Math.max(80,n(p.w)),h:Math.max(50,n(p.h))};
 return iw?{x:0,y:ih,w:iw,h:110}:{x:0,y:0,w:Math.max(220,Math.round(+o.w)||250),h:160}}     /* sem posição guardada: logo abaixo da imagem */
const wiW=o=>{const p=wiTp(o);return Math.max(wiIw(o),p?p.x+p.w:0,110)};
const wiBH=o=>{const p=wiTp(o);return Math.max(wiIh(o),p?p.y+p.h:0)};
const wiH=o=>wiBH(o)+36;
function wiLay(o,w){const st=w&&w.querySelector('.imgb');if(!st)return;const W=wiW(o),H=wiBH(o),iw=wiIw(o),ih=wiIh(o),p=wiTp(o);w.style.width=(W+2)+'px';st.style.width=W+'px';st.style.height=H+'px';
 const ii=st.querySelector('.imgi,.imgph');if(ii){ii.style.width=iw+'px';ii.style.height=ih+'px'}const rz=st.querySelector('.rz');if(rz){rz.style.left=(iw-22)+'px';rz.style.top=(ih-22)+'px'}
 const tb=st.querySelector('.wtb');if(tb&&p){tb.style.left=p.x+'px';tb.style.top=p.y+'px';tb.style.width=p.w+'px';tb.style.height=p.h+'px'}}
const WIAR=new Set();
function wiMig(o){if(o.t=='note'){o.t='img';o.nt=1;o.txt=o.txt||'';o.w=Math.max(110,Math.round(+o.w)||250);if(!imgOk(o.img))o.img=''}
 if(o.t=='img'&&imgOk(o.img)&&!+o.ar&&!WIAR.has(o.id)){WIAR.add(o.id);const im=new Image();im.onload=()=>{if(im.width){o.ar=im.height/im.width;o.ar0=o.ar;save();render()}};im.src=o.img}}
function wiPut(o,u,nm,cb){const im=new Image();im.onload=()=>{const had=wiHas(o);o.img=u;o.ar=im.height/im.width;o.ar0=o.ar;if(nm)o.nm=xs(String(nm).replace(/\.[^.]+$/,''),30);
 if(!had){if(o.nt)o.w=Math.round(Math.max(140,Math.min(520,im.width)));const ih=wiIh(o);if(o.nt&&o.tp&&typeof o.tp=='object')o.tp={...wiTp(o),y:ih}}o.h=wiH(o);cb&&cb()};im.src=u}
function wiFile(o,f,cb){imgFile(f,1400,.82,u=>{if(u)wiPut(o,u,f.name,cb)})}
function wiAdd(f,pos){imgFile(f,1400,.82,u=>{if(!u)return;const im=new Image();im.onload=()=>{const o=newWin('img',''),bo=eid('board'),k=zm();o.img=u;o.ar=im.height/im.width;o.ar0=o.ar;o.w=Math.round(Math.max(140,Math.min(520,im.width,(bo?bo.clientWidth/k:1000)-32)));o.nm=xs(String(f.name||'').replace(/\.[^.]+$/,''),30);o.h=wiH(o);o.x=Math.max(0,Math.min(o.x,BW-o.w));
if(pos&&bo){const r=bo.getBoundingClientRect();o.x=Math.max(0,Math.min(BW-o.w,Math.round((pos.x-r.left+bo.scrollLeft)/k-o.w/2)));o.y=Math.max(0,Math.min(BH-o.h,Math.round((pos.y-r.top+bo.scrollTop)/k-30)))}
ui.focusW=o.id;save();render()};im.src=u})}
function addWin(t,ref){const b=bd();let o=t!='note'&&t!='img'&&b.wins.find(x=>x.t==t&&x.ref==ref);if(!o)o=newWin(t,ref);else{o.z=++b.z;o.mn=false}ui.focusW=o.id;return o}
function organizar(){const b=bd(),bo=eid('board'),W=Math.max(700,bo&&bo.clientWidth?bo.clientWidth/zm():1000);let x=16,y=16,rh=0;
const L=boardWins();let mxX=0;L.forEach(o=>{if(x>16&&x+o.w>W-16){x=16;y+=rh+16;rh=0}o.x=x;o.y=y;x+=o.w+16;mxX=Math.max(mxX,o.x+o.w);rh=Math.max(rh,o.mn?40:o.h);o.z=++b.z});const gh=y+rh,dx=Math.round(BW/2-mxX/2),dy=Math.round(BH/2-gh/2);L.forEach(o=>{o.x=Math.max(0,Math.min(BW-o.w,o.x+dx));o.y=Math.max(0,Math.min(BH-60,o.y+dy))});if(bo){const z=zm();bo.scrollLeft=Math.max(0,BW*z/2-bo.clientWidth/2);bo.scrollTop=Math.max(0,BH*z/2-bo.clientHeight/2);ui.bs=[bo.scrollLeft,bo.scrollTop]}}
function hpApply(c,key,dl,mx){if(key=='hp'&&dl<0&&(+c.pt||0)>0){const ab=Math.min(+c.pt,-dl);c.pt=+c.pt-ab;dl+=ab}c[key]=Math.max(0,Math.min(mx,(c[key]??mx)+dl))}
function adjC(t,key,dl){const k=calc(t),mx={hp:k.hpM,mn:k.mnM,fe:k.feM}[key];if(mx==null)return;hpApply(t,key,dl,mx)}
function habInfo(h){const m=COST[h.t=='Tolki'?'T':'A'],used=pcOf(h),mile=h.t=='Milagre',en=Object.entries(h.b||{}).filter(([n])=>m[n]).map(([n,q])=>[n,m[n][1]*q,m[n][1]]).sort((a,b)=>b[1]-a[1]),f=en[0];
return{used,mile,mc:mile?1:Math.floor(used/4),rf:f&&!mile?(f[2]<=4?1:f[2]<=6?2:3):0,fn:f?f[0]:''}}

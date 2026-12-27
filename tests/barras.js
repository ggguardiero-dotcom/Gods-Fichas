// Testa o novo estilo das barras (paralelogramo, cores vivas) e a animação suave ao mudar o valor.
const {chromium}=require('playwright');const path=require('path');const url=require('url');const fs=require('fs');
const URL=url.pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const W=ms=>new Promise(r=>setTimeout(r,ms));let falhas=0;
const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)falhas++};
const PR=process.env.PRINTS||'';if(PR)fs.mkdirSync(PR,{recursive:true});
(async()=>{const br=await chromium.launch();const errs=[];
const p=await br.newPage({viewport:{width:1000,height:800}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'#teste=barras');await W(500);
await p.evaluate(()=>{const c=persList()[0];c.nome='Mobios';c.mn=null;c.fe=null;c.hp=null;S.cur=c.id;ui.view='';ui.tab='geral';save();render()});await W(300);
// 1) formato: paralelogramo na trilha e no preenchimento, cores vivas
const f=await p.evaluate(()=>{const t=document.querySelector('.bar .bt'),i=t.querySelector('i'),cs=getComputedStyle(t),ci=getComputedStyle(i);return{ct:cs.clipPath,ci:ci.clipPath,fl:ci.filter,tr:ci.transitionProperty+' '+ci.transitionDuration,h:Math.round(t.getBoundingClientRect().height),n:document.querySelectorAll('.bar .bt i').length,bg:i.style.background}});
ok(/polygon/.test(f.ct)&&/polygon/.test(f.ci),'trilha e preenchimento são paralelogramos (clip-path)');
ok(/saturate/.test(f.fl),'cores mais vivas (saturação/brilho): '+f.fl);
ok(/width/.test(f.tr)&&parseFloat(f.tr.split(' ').pop())>=.5,'largura anima ('+f.tr+')');
ok(f.n==3&&/var\(--(hp|mn|fe)\)/.test(f.bg),'3 barras mantendo as cores originais das variáveis ('+f.bg+')');
if(PR){await p.evaluate(()=>{const c=cc();c.hp=null;c.mn=Math.floor(calc(c).mnM*.72);c.fe=calc(c).feM;save();render()});await W(1200);const e=await p.$('.bar');const h=await p.evaluate(()=>{const r=document.querySelector('.bar').parentElement.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,hh:r.height}});await p.screenshot({path:PR+'/barras.png',clip:{x:h.x-4,y:h.y-4,width:h.w+8,height:Math.min(h.hh,260)+8}})}
// 2) animação suave ao mudar o valor (a tela é refeita, mas a barra desliza do valor antigo ao novo)
const wd=()=>p.evaluate(()=>{const t=document.querySelector('.bar .bt'),i=t.querySelector('i');return{i:i.getBoundingClientRect().width,t:t.getBoundingClientRect().width}});
await p.evaluate(()=>{const c=cc();c.hp=8;save();render()});await W(1300);
const a0=await wd();
await p.evaluate(()=>{const c=cc();c.hp=calc(c).hpM;save();render()});
await W(150);const a1=await wd();await W(1300);const a2=await wd();
ok(a1.i>a0.i+2&&a1.i<a2.i-2,'ao encher a barra ela desliza ('+Math.round(a0.i)+' → '+Math.round(a1.i)+' → '+Math.round(a2.i)+' px)');
ok(Math.abs(a2.i-a2.t)<2,'termina cheia no valor certo');
await p.evaluate(()=>{const c=cc();c.hp=Math.floor(calc(c).hpM/4);save();render()});
await W(150);const d1=await wd();await W(1300);const d2=await wd();
ok(d1.i<a2.i-2&&d1.i>d2.i+2,'ao esvaziar também desliza ('+Math.round(a2.i)+' → '+Math.round(d1.i)+' → '+Math.round(d2.i)+' px)');
// 3) pelos botões −5 / +5
const b0=(await wd()).i;await p.click('.bar [data-a=adj][data-k=hp][data-v="5"]');await W(120);const b1=(await wd()).i;await W(1200);const b2=(await wd()).i;
ok(b1>b0&&b1<b2,'botão +5 anima a barra ('+Math.round(b0)+' → '+Math.round(b1)+' → '+Math.round(b2)+' px)');
// 4) trocar de ficha não faz a barra deslizar do valor de outra pessoa
const tr=await p.evaluate(async()=>{const c=nc();c.nome='Outra';c.hp=3;S.chars.push(c);const a=cc();S.cur=c.id;render();const i=document.querySelector('.bar .bt i'),t=i.parentElement;const w=i.getBoundingClientRect().width,tw=t.getBoundingClientRect().width,k=calc(c);S.cur=a.id;render();return{w,esp:tw*3/k.hpM}});
ok(Math.abs(tr.w-tr.esp)<2,'trocar de ficha mostra o valor direto, sem deslizar ('+Math.round(tr.w)+' ≈ '+Math.round(tr.esp)+' px)');
// 5) painel do jogador na sala e quadro do mestre
await p.evaluate(async()=>{ui.view='sala';ui.sr='m';ui.sf=ui.sf||{};ui.sf.nome='Mestre';await criarSala();stopRoom();const code=R.code;const c=persList()[0];S.cur=c.id;c.hp=null;c.mn=null;
 R=null;ui.sf={nome:'Ana',cod:code,char:c.id};ui.sr='p';await entrarSala();ui.drw=false;window.RP=R;render()});await W(500);
const pb=await p.evaluate(()=>{const t=document.querySelector('.pn.me .ppb .bt');if(!t)return null;const i=t.querySelector('i');return{ct:getComputedStyle(t).clipPath,h:Math.round(t.getBoundingClientRect().height),fl:getComputedStyle(i).filter}});
ok(pb&&/polygon/.test(pb.ct)&&/saturate/.test(pb.fl),'painel do jogador usa o mesmo estilo ('+(pb&&pb.h)+' px)');
const pw=()=>p.evaluate(()=>{const i=document.querySelector('.pn.me .ppb .bt i');return i.getBoundingClientRect().width});
await p.evaluate(()=>{const c=ppChar();c.hp=calc(c).hpM;save();render()});await W(1300);const q0=await pw();
await p.evaluate(()=>{const c=ppChar();c.hp=Math.floor(calc(c).hpM/3);save();render()});await W(150);const q1=await pw();await W(1300);const q2=await pw();
ok(q1<q0-2&&q1>q2+2,'painel do jogador: a barra desliza ao perder vida ('+Math.round(q0)+' → '+Math.round(q1)+' → '+Math.round(q2)+' px)');
ok(errs.length==0,'sem erros de JavaScript '+errs.join('; '));
await br.close();console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)})()

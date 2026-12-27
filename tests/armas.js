// Testa as armas: atributo + perícia no dano, Buff/Debuff, vantagem, imagem ao rolar; e a grade de golpes do painel.
const {chromium}=require('playwright');const path=require('path');const url=require('url');const fs=require('fs');
const URL=url.pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const W=ms=>new Promise(r=>setTimeout(r,ms));let falhas=0;
const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)falhas++};
const PR=process.env.PRINTS||'';if(PR)fs.mkdirSync(PR,{recursive:true});
(async()=>{const br=await chromium.launch();const errs=[];
const p=await br.newPage({viewport:{width:1500,height:900}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'#teste=armas');await W(500);
const shot=async(n,sel)=>{if(!PR)return;const e=sel&&await p.$(sel);if(e)await e.screenshot({path:PR+'/'+n+'.png'});else await p.screenshot({path:PR+'/'+n+'.png'})};
await p.evaluate(async()=>{const cv=document.createElement('canvas');cv.width=120;cv.height=80;const x=cv.getContext('2d');x.fillStyle='#c33';x.fillRect(0,0,120,80);window.IMG=cv.toDataURL('image/png');
 ui.view='sala';ui.sr='m';ui.sf=ui.sf||{};ui.sf.nome='Mestre';await criarSala();stopRoom();const code=R.code;
 const c=persList()[0];c.nome='Mobios';c.nivel=5;c.mn=calc(c).mnM;const k=calc(c),sk=skl(c).find(s=>k.lv(s)>0)||skl(c)[0];window.SK0=sk;window.AT0=A[0][0];
 c.hab=[{t:'Milagre',n:'Mão Gananciosa',e:'',lim:30,b:{},d:'',ef:'',o:0,dk:'b',dm:'1d8'},{t:'Arcana',n:'Bola de Fogo',e:'Fogo',lim:30,b:{[Object.keys(COST.A)[0]]:4},d:'',ef:'',o:0,dk:'d',dm:'2d6',da:A[3][0],dp:sk},{t:'Arcana',n:'Luz',e:'Fogo',lim:30,b:{[Object.keys(COST.A)[0]]:4},d:'',ef:'',o:0}];
 c.armas=[{n:'Espada Curta',d:'1d6+2',da:A[0][0],dp:sk,img:window.IMG,x:'Lâmina curta e rápida.'},{n:'Arco',d:'1d8',x:'',img:''},{n:'',d:'',x:'',img:''}];
 R=null;ui.sf={nome:'Ana',cod:code,char:c.id};ui.sr='p';await entrarSala();ui.drw=false;window.RP=R;render()});await W(400);

// 1) editor da arma pede atributo e perícia
await p.evaluate(()=>{R=null;ui.view='';ui.tab='eq';ui.eqt='armas';render()});await W(250);
const ed=await p.evaluate(()=>{const e=[...document.querySelectorAll('.eqr[data-l=armas]')];const q=i=>e[i]&&{at:e[i].querySelector('select[data-b$=".da"]'),sk:e[i].querySelector('select[data-b$=".dp"]'),info:e[i].textContent};
 const a=q(0),b=q(1);return{n:e.length,a0:!!(a&&a.at&&a.sk),atV:a.at.value,skV:a.sk.value,info:/Dano: .*\+/.test(a.info),b0:!!(b&&b.at&&b.sk),skOpts:a.sk.options.length}});
ok(ed.n==3&&ed.a0&&ed.b0,'cada arma tem os campos "+ Atributo" e "+ Perícia"');
ok(ed.atV&&ed.skV&&ed.info,'a arma guarda o atributo e a perícia, e mostra o resumo do dano');
// escolher pelo seletor grava na arma
await p.selectOption('.eqr[data-l=armas][data-i="1"] select[data-b$=".da"]',await p.evaluate(()=>A[2][0]));await W(250);
ok(await p.evaluate(()=>cc().armas[1].da==A[2][0]),'escolher o atributo no seletor grava na arma');
await p.evaluate(()=>{cc().armas[1].da='';save();render()});await W(150);
await shot('1-editor-arma','.eqr[data-l=armas][data-i="0"]');

// 2) rolagem do dano: soma atributo + perícia
const logs=()=>p.evaluate(()=>{window.LG=[];const o=window.logRoll;if(!window.LGW){window.LGW=1;window.logRoll=function(x){window.LG.push(x);return o.apply(this,arguments)}}});
await p.evaluate(()=>{R=window.RP;ui.view='';ui.tab='eq';ui.eqt='armas';render()});
await p.evaluate(()=>{ui.adv=0;const c=cc();c.mb=0;c.md=0;render()});
await logs();
const r1=await p.evaluate(()=>{const c=cc(),k=calc(c),w=c.armas[0];const av=+k.tot[w.da]||0,sv=BON[k.lv(w.dp)]||0;rollDmg(w,c);const x=window.LG[window.LG.length-1];return{x,av,sv,html:document.getElementById('res').innerHTML,at:A.find(a=>a[0]==w.da)[1]}});
ok(r1.x&&r1.x.k=='d'&&r1.x.av==r1.av&&r1.x.sv==r1.sv&&r1.x.an==r1.at&&r1.x.sk==await p.evaluate(()=>window.SK0),'registro do dano guarda atributo e perícia ('+r1.at+' +'+r1.av+', perícia +'+r1.sv+')');
ok(r1.x.t==r1.x.dd.reduce((a,b)=>a+b,0)+r1.x.fl+r1.av+r1.sv,'total = dado + fixo + atributo + perícia ('+r1.x.t+')');
ok(r1.html.includes(r1.at)&&/class="big"/.test(r1.html),'resultado na tela mostra o atributo e a perícia somados');
// arma sem atributo nem perícia continua como antes
const r2=await p.evaluate(()=>{const c=cc(),w=c.armas[1];rollDmg(w,c);const x=window.LG[window.LG.length-1];return{x}});
ok(r2.x.t==r2.x.dd.reduce((a,b)=>a+b,0)+r2.x.fl&&!r2.x.an&&!r2.x.sk,'arma sem atributo/perícia: só o dado (como antes)');
// Buff/Debuff
const r3=await p.evaluate(()=>{const c=cc();c.mb=4;c.md=-1;const w=c.armas[1];rollDmg(w,c);const x=window.LG[window.LG.length-1];const m=modOf(c);c.mb=0;c.md=0;return{x,m}});
ok(r3.m==3&&r3.x.mv==3&&r3.x.t==r3.x.dd.reduce((a,b)=>a+b,0)+r3.x.fl+3,'Buff 4 e Debuff 1 somam +3 ao dano da arma ('+r3.x.t+')');
// vantagem e desvantagem
const r4=await p.evaluate(()=>{const c=cc(),w=c.armas[1],res=[];for(const a of [1,-1]){ui.adv=a;let bom=0;for(let i=0;i<40;i++){rollDmg(w,c);const x=window.LG[window.LG.length-1];const base=x.dd.reduce((s,v)=>s+v,0)+x.fl;if(x.a==a&&x.al>=1&&(a>0?x.t>=x.al:x.t<=x.al)&&base==x.t)bom++}res.push(bom)}ui.adv=0;return res});
ok(r4[0]==40&&r4[1]==40,'vantagem fica com o maior e desvantagem com o menor, mostrando a outra rolagem');
// chat/registro mostra os extras
const lin=await p.evaluate(()=>{const c=cc();c.mb=2;rollDmg(c.armas[0],c);const x=window.LG[window.LG.length-1];c.mb=0;return rollLine({...x,n:'Mobios',v:0,b:0},false)+'||'+rollLine({...x,n:'Mobios',v:0,b:0},true)});
ok(/\+ \d+ modif\./.test(lin.split('||')[1])&&lin.split('||')[1].includes(await p.evaluate(()=>A.find(a=>a[0]==AT0)[1])),'linha do chat mostra atributo, perícia e modificador ('+lin.split('||')[1].replace(/<[^>]*>/g,'').slice(0,90)+')');

// 3) imagem da arma aparece ao rolar (como nas habilidades)
const im=await p.evaluate(async()=>{const c=cc();const so=document.getElementById('shov');if(so)so.remove();ui.smute=true;rollDmg(c.armas[0],c);await new Promise(r=>setTimeout(r,200));const a=document.getElementById('shov');const t1=!!a&&!!a.querySelector('img');if(a)a.remove();
 const so2=document.getElementById('shov');rollDmg(c.armas[1],c);await new Promise(r=>setTimeout(r,200));return{com:t1,sem:!!document.getElementById('shov')}});
ok(im.com&&!im.sem,'ao rolar o dano, a imagem anexada à arma aparece (arma sem imagem: nada aparece)');

// 3b) botões da ficha: 🎲 Dado (d50 com animação) e 💥 Dano
await p.evaluate(()=>{R=window.RP;ui.view='';ui.tab='eq';ui.eqt='armas';ui.adv=0;render()});await W(250);
const edb=await p.evaluate(async()=>{const w=document.querySelector('#eqs [data-a=rolat][data-i="0"]'),d=document.querySelector('#eqs [data-a=rolld][data-i="0"]');const q=[];const od=window.dieRoll;window.dieRoll=o=>q.push(o);const nl=window.LG.length;w&&w.click();await new Promise(r=>setTimeout(r,200));window.dieRoll=od;const x=window.LG[window.LG.length-1];
 return{w:w&&w.textContent.trim(),d:d&&d.textContent.trim(),k:x&&x.k,anim:q.length,info:document.querySelector('#eqs .eqr small.mut[style*="margin:-2px"]').textContent}});
ok(/Dado/.test(edb.w)&&/Dano/.test(edb.d),'a ficha tem os botões 🎲 Dado e 💥 Dano na arma ('+edb.w+' / '+edb.d+')');
ok(edb.k=='t'&&edb.anim==1,'🎲 Dado da ficha rola o d50 e anima o dado 3D');
ok(/Dado: d50 \+\d+/.test(edb.info)&&/Dano:/.test(edb.info),'o resumo mostra a soma do dado e do dano ('+edb.info.trim()+')');
// 4) painel: grade de golpes com habilidades e armas
await p.evaluate(()=>{R=window.RP;ui.view='sala';ui.pgs='';ui.drw=false;render()});await W(300);
const g=await p.evaluate(()=>{const e=document.querySelector('.pn.me');if(!e)return{};const t=s=>[...e.querySelectorAll(s)];return{existe:true,h:t('.mvt[data-k=h]').length,w:t('.mvt[data-k=w]').map(x=>x.textContent.trim()),on:t('.mvt.on').length,usar:t('[data-a=pu]').length,dano:t('[data-a=wrw]').length,cols:getComputedStyle(e.querySelector('.mvg')).gridTemplateColumns.split(' ').length,sel:ui.pgs,antigo:t('.phr').length}});
ok(g.existe&&g.h==3&&g.w.length==2&&g.on==1&&g.antigo==0,'painel mostra 3 habilidades e 2 armas (a arma em branco não entra) em grade, com 1 golpe marcado ('+g.w.join(' | ')+')');
ok(g.cols==2&&g.usar==1&&g.dano==0,'grade em 2 colunas; só o golpe escolhido mostra as ações');await shot('2-painel-habilidade','.pn.me');
// escolher a arma
await p.click('.pn.me .mvt[data-k=w][data-i="0"]');await W(250);
const g2=await p.evaluate(()=>{const e=document.querySelector('.pn.me');return{on:e.querySelector('.mvt.on').dataset.k+e.querySelector('.mvt.on').dataset.i,dano:!!e.querySelector('[data-a=wrw]'),usar:!!e.querySelector('[data-a=pu]'),info:e.querySelector('.mvd').textContent,rf:!!e.querySelector('[data-a=wrfp]')}});
ok(g2.on=='w0'&&g2.dano&&!g2.usar&&/Dano/.test(g2.info)&&g2.info.includes('Lâmina curta'),'escolher a arma mostra o botão 🎲 Dano, o resumo da soma e a descrição');await shot('3-painel-arma','.pn.me');
// rolar pelo painel
const pr=await p.evaluate(async()=>{const nl=window.LG.length;document.querySelector('.pn.me [data-a=wrw]').click();await new Promise(r=>setTimeout(r,200));const x=window.LG[window.LG.length-1];return{novo:window.LG.length==nl+1,k:x&&x.k,an:x&&x.an,l:x&&x.l}});
ok(pr.novo&&pr.k=='d'&&!!pr.an&&/Espada Curta/.test(pr.l),'🎲 Dano do painel rola a arma com atributo e perícia');
// dado d50 da arma (com a animação do dado) pelo painel
const da=await p.evaluate(async()=>{const c=cc(),k=calc(c),w=c.armas[0],sk=w.dp,at=w.da;ui.adv=0;c.mb=0;c.md=0;const q=[];const od=window.dieRoll;window.dieRoll=o=>q.push(o);const nl=window.LG.length;
 const b=document.querySelector('.pn.me [data-a=wra]');const txt=b&&b.textContent;b&&b.click();await new Promise(r=>setTimeout(r,200));window.dieRoll=od;const x=window.LG[window.LG.length-1];
 return{b:!!b,txt,novo:window.LG.length==nl+1,k:x&&x.k,l:x&&x.l,v:x&&x.v,bn:x&&x.b,t:x&&x.t,esp:(+k.tot[at]||0)+(BON[k.lv(sk)]||0),pt:x&&x.pt,anim:q.length,aq:q[0]&&q[0].v,apt:q[0]&&(q[0].pt||[]).map(y=>y[0]).join('|'),res:document.getElementById('res').textContent}});
ok(da.b&&/Dado/.test(da.txt),'o painel da arma tem o botão 🎲 Dado ao lado do 💥 Dano');
ok(da.novo&&da.k=='t'&&/Espada Curta/.test(da.l)&&da.bn==da.esp&&da.t==da.v+da.esp,'🎲 Dado rola um d50 de teste somando atributo e perícia da arma (d50 '+da.v+' + '+da.esp+' = '+da.t+')');
ok(da.anim==1&&da.aq==da.v&&da.apt.split('|').length==2,'o dado 3D é animado com as partes da soma ('+da.apt+')');
ok(/Espada Curta/.test(da.res)&&/d50/.test(da.res),'o resultado aparece na área de rolagens');
const dm=await p.evaluate(async()=>{const c=cc();c.mb=3;c.md=1;render();const q=[];const od=window.dieRoll;window.dieRoll=o=>q.push(o);document.querySelector('.pn.me [data-a=wra]').click();await new Promise(r=>setTimeout(r,200));window.dieRoll=od;const x=window.LG[window.LG.length-1];c.mb=0;c.md=0;render();return{mv:x.pt.some(y=>/Buff/.test(y[0])),l:x.l}});
ok(dm.mv&&/modificador \+2/.test(dm.l),'Buff/Debuff entra na soma do dado da arma ('+dm.l.slice(-24)+')');
// arma sem atributo e sem perícia: dado puro; sem dano: só o Dado aparece
await p.click('.pn.me .mvt[data-k=w][data-i="1"]');await W(250);
const ar=await p.evaluate(async()=>{const c=cc();c.armas[1].d='';render();const e=document.querySelector('.pn.me');const r={dado:!!e.querySelector('[data-a=wra]'),dano:!!e.querySelector('[data-a=wrw]')};const nl=window.LG.length;e.querySelector('[data-a=wra]').click();await new Promise(r=>setTimeout(r,200));const x=window.LG[window.LG.length-1];c.armas[1].d='1d8';render();return{...r,novo:window.LG.length==nl+1,l:x.l,bn:x.b,ok:x.v>=1&&x.v<=50&&x.t==x.v}});
ok(ar.dado&&!ar.dano&&ar.novo&&ar.bn==0&&ar.ok&&/Arco/.test(ar.l),'arma sem atributo/perícia e sem dano: o 🎲 Dado ainda rola um d50 puro');
await p.click('.pn.me .mvt[data-k=w][data-i="0"]');await W(250);
// reforço pelo painel
const rf=await p.evaluate(async()=>{const c=cc();c.mn=calc(c).mnM;render();const b=document.querySelector('.pn.me [data-a=wrfp]');if(!b)return{b:false};b.click();await new Promise(r=>setTimeout(r,150));return{b:true,on:+c.armas[0].rfa}});
ok(rf.b&&rf.on==1,'⚡ Reforço da arma pode ser marcado pelo painel');
await p.evaluate(()=>{cc().armas[0].rfa=0;render()});
// escolher habilidade outra vez e usar
await p.click('.pn.me .mvt[data-k=h][data-i="1"]');await W(250);
const hb=await p.evaluate(async()=>{const c=cc(),antes=c.mn;document.querySelector('.pn.me [data-a=pu]').click();await new Promise(r=>setTimeout(r,250));return{antes,dep:cc().mn,ef:!!document.querySelector('.pn.me [data-a=wrh]')}});
ok(hb.dep<hb.antes&&hb.ef,'habilidade escolhida: Usar gasta Mana e o 🎲 Efeito está ao lado');
// Milagre mostra custo em Fé na grade
const mi=await p.evaluate(()=>document.querySelector('.pn.me .mvt[data-k=h][data-i="0"] small').textContent);
ok(/Fé/.test(mi),'Milagre mostra o custo em Fé na grade ('+mi+')');
// sem mana: golpe fica esmaecido
const no=await p.evaluate(()=>{const c=cc();c.mn=0;render();return document.querySelector('.pn.me .mvt[data-k=h][data-i="1"]').classList.contains('no')});
ok(no,'habilidade sem Mana suficiente fica esmaecida na grade');
// 5) celular
await p.setViewportSize({width:390,height:844});await W(400);
const cel=await p.evaluate(()=>{const e=document.querySelector('.pn.me')||document.getElementById('app');return{w:document.documentElement.scrollWidth,vw:innerWidth,tile:(document.querySelector('.mvt')||{}).offsetWidth}});
ok(cel.w<=cel.vw+1,'no celular não estoura a tela de lado ('+cel.w+' de '+cel.vw+')');await shot('4-celular');
ok(errs.length==0,'sem erros de JavaScript '+errs.join('; '));
await br.close();console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)})()

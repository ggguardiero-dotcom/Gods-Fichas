// Testa a janela única "Imagem / Anexo" do quadro do mestre: imagem esticável e anexo (caixa de texto) livre.
const {chromium}=require('playwright');const path=require('path');const url=require('url');const fs=require('fs');
const URL=url.pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const W=ms=>new Promise(r=>setTimeout(r,ms));let falhas=0;
const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)falhas++};
const PR=process.env.PRINTS||'';if(PR)fs.mkdirSync(PR,{recursive:true});
(async()=>{const br=await chromium.launch();const errs=[];
const ctx=await br.newContext({viewport:{width:1300,height:800}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'#teste=imagem');await W(500);
const shot=async n=>{if(PR)await p.screenshot({path:PR+'/'+n+'.png'})};
// imagem de exemplo desenhada na hora (600x400)
await p.evaluate(()=>{const cv=document.createElement('canvas');cv.width=600;cv.height=400;const x=cv.getContext('2d');const g=x.createLinearGradient(0,0,0,400);g.addColorStop(0,'#2b4a7a');g.addColorStop(.6,'#e8b36a');g.addColorStop(1,'#3a5a2a');x.fillStyle=g;x.fillRect(0,0,600,400);
 x.fillStyle='#1d2b3a';x.beginPath();x.moveTo(0,300);x.lineTo(140,150);x.lineTo(260,290);x.lineTo(380,120);x.lineTo(520,300);x.lineTo(600,240);x.lineTo(600,400);x.lineTo(0,400);x.fill();
 x.fillStyle='#fff';x.font='bold 34px sans-serif';x.fillText('Imagem de exemplo',150,60);window.IMGURL=cv.toDataURL('image/png')});
await p.evaluate(async()=>{const c=nc('pers');c.nome='Maga';S.chars=[c];S.cur=c.id;ui.view='sala';ui.sr='m';ui.sf=ui.sf||{};ui.sf.nome='Mestre';await criarSala();stopRoom();ui.mv='';render()});await W(400);
ok(await p.evaluate(()=>!!document.getElementById('board')),'quadro do mestre aberto');
const png=await p.evaluate(()=>window.IMGURL.split(',')[1]);
const arq=n=>({name:n,mimeType:'image/png',buffer:Buffer.from(png,'base64')});
const OB=()=>p.evaluate(()=>{const o=bd().wins.find(x=>x.t=='img');return o&&{w:o.w,ar:o.ar,ar0:o.ar0,nm:o.nm,nt:!!o.nt,txt:o.txt,tp:o.tp,img:!!o.img,n:bd().wins.length}});

// 1) menu: uma só opção "Imagem / Anexo" (sem Nota separada)
await p.click('button[data-a=wa]');await W(200);await shot('1-menu-adicionar');
const mn=await p.evaluate(()=>({img:!!document.querySelector('.mod [data-a=wadd][data-t=img]'),note:!!document.querySelector('.mod [data-a=wadd][data-t=note]'),old:!!document.querySelector('.mod input[data-a=wimgn]')}));
ok(mn.img&&!mn.note&&!mn.old,'menu ＋ Adicionar tem uma só opção: Imagem / Anexo (Nota e Imagem foram unidas)');
await p.click('.mod [data-a=wadd][data-t=img]');await W(300);
const e0=await p.evaluate(()=>{const w=document.querySelector('.win.imgw');return{win:!!w,ph:!!(w&&w.querySelector('.imgph')),img:!!(w&&w.querySelector('img')),title:w&&w.querySelector('.wh b').textContent,wnt:!!(w&&w.querySelector('label.wnt input')),dw:!!(w&&w.dataset.dw)}});
ok(e0.win&&e0.ph&&!e0.img&&e0.wnt&&e0.dw,'cria uma janela com espaço para escolher a imagem e a caixa Anexo ('+e0.title+')');await shot('2-janela-vazia');
// escolher a imagem pelo espaço reservado
await p.setInputFiles('.win.imgw .imgph input',arq('mapa-da-taverna.png'));await W(900);
const a=await p.evaluate(()=>{const o=bd().wins.find(x=>x.t=='img'),w=document.querySelector('.win.imgw');return{ar:o.ar,ar0:o.ar0,nm:o.nm,nt:!!o.nt,ph:!!w.querySelector('.imgph'),win:w.offsetHeight,head:w.querySelector('.wh').offsetHeight,ih:w.querySelector('.imgi').offsetHeight,inl:w.style.height,title:w.querySelector('.wh b').textContent}});
ok(Math.abs(a.ar-400/600)<.01&&Math.abs(a.ar0-a.ar)<.001&&a.nm=='mapa-da-taverna'&&!a.ph,'imagem escolhida: proporção guardada ('+a.ar.toFixed(3)+') e nome '+a.nm);
ok(a.inl==''&&Math.abs(a.win-(a.head+a.ih+2))<=3,'moldura colada na imagem, sem sobra ('+a.win+' = cabeçalho '+a.head+' + imagem '+a.ih+')');
ok(!a.nt,'anexo começa desligado');await shot('3-imagem-no-quadro');

// 2) esticar / encolher livremente pelo canto da imagem
const box=async()=>p.evaluate(()=>{const w=document.querySelector('.win.imgw'),r=w.querySelector('.rz').getBoundingClientRect(),im=w.querySelector('.imgi');return{rz:[r.left+r.width/2,r.top+r.height/2],w:w.offsetWidth,h:w.offsetHeight,iw:im.offsetWidth,ih:im.offsetHeight,head:w.querySelector('.wh').offsetHeight,rat:!!w.querySelector('button[data-a=wirat]')}});
const drag=async(dx,dy,shift)=>{const b=await box();await p.mouse.move(b.rz[0],b.rz[1]);if(shift)await p.keyboard.down('Shift');await p.mouse.down();await p.mouse.move(b.rz[0]+dx/2,b.rz[1]+dy/2,{steps:4});await p.mouse.move(b.rz[0]+dx,b.rz[1]+dy,{steps:6});await p.mouse.up();if(shift)await p.keyboard.up('Shift');await W(250);return box()};
const b0=await box();ok(!b0.rat,'botão ⤢ (proporção original) escondido enquanto a imagem está na proporção');
const b1=await drag(260,0);
ok(b1.iw>b0.iw+200&&Math.abs(b1.ih-b0.ih)<=2,'esticar só na largura deixa a imagem mais larga e da mesma altura ('+b0.iw+'×'+b0.ih+' → '+b1.iw+'×'+b1.ih+')');
ok(b1.rat&&Math.abs(b1.h-(b1.head+b1.ih))<=3,'aparece o botão ⤢ e a moldura acompanha ('+b1.w+'×'+b1.h+')');await shot('4-imagem-esticada');
const b2=await drag(0,100);ok(b2.ih>b1.ih+70&&Math.abs(b2.iw-b1.iw)<=2,'esticar na altura também é livre ('+b2.iw+'×'+b2.ih+')');
await p.click('.win.imgw button[data-a=wirat]');await W(250);const b3=await box();
ok(Math.abs(b3.ih/b3.iw-400/600)<.01&&!b3.rat,'⤢ volta à proporção original ('+b3.iw+'×'+b3.ih+')');
const b4=await drag(180,180,true);ok(Math.abs(b4.ih/b4.iw-400/600)<.015&&b4.iw>b3.iw+100,'segurando Shift o arraste mantém a proporção ('+b4.iw+'×'+b4.ih+')');
const pos=async w=>{await p.evaluate(w=>{const o=bd().wins.find(x=>x.t=='img');o.w=w;o.ar=o.ar0;o.x=300;o.y=200;save();render();const bo=document.getElementById('board');bo.scrollLeft=o.x*zm()-40;bo.scrollTop=o.y*zm()-40},w);await W(250)};
await pos(500);const b5=await drag(1100,700);ok(b5.w>1000,'pode crescer bastante ('+b5.w+' px)');
await pos(700);
const b6=await drag(-1200,-900);ok(b6.w>=108&&b6.w<=114&&b6.iw<=114,'pode encolher bem pequena ('+b6.iw+'×'+b6.ih+')');
ok(await p.evaluate(()=>{const w=document.querySelector('.win.imgw');return w.scrollWidth<=w.clientWidth+1}),'janela pequena não estoura de lado');await shot('5-imagem-pequena');
// botões − e ＋ (mantêm a proporção)
await p.evaluate(()=>{const o=bd().wins.find(x=>x.t=='img');o.w=400;o.ar=o.ar0;save();render()});await W(200);
await p.click('.win.imgw button[data-a=wisz][data-d="1"]');await W(200);const m1=await p.evaluate(()=>bd().wins.find(x=>x.t=='img').w);
await p.click('.win.imgw button[data-a=wisz][data-d="-1"]');await W(200);const m2=await p.evaluate(()=>bd().wins.find(x=>x.t=='img').w);
ok(m1==500&&m2==400,'botões ＋ e − aumentam e diminuem ('+m1+' e '+m2+')');

// 3) Anexo: caixa de texto opcional, livre
await p.click('.win.imgw label.wnt input');await W(250);
const an=()=>p.evaluate(()=>{const w=document.querySelector('.win.imgw'),t=w.querySelector('.wtb'),i=w.querySelector('.imgi'),wr=w.getBoundingClientRect(),tr=t&&t.getBoundingClientRect(),ir=i&&i.getBoundingClientRect(),o=bd().wins.find(x=>x.t=='img');
 return{box:!!t,ta:!!(t&&t.querySelector('textarea[data-wn]')),chk:w.querySelector('label.wnt input').checked,tx:t&&Math.round(tr.left-wr.left),ty:t&&Math.round(tr.top-(ir?ir.top:wr.top+w.querySelector('.wh').offsetHeight)),tw:t&&Math.round(tr.width),th:t&&Math.round(tr.height),iw:i&&i.offsetWidth,ih:i&&i.offsetHeight,ww:w.offsetWidth,wh:w.offsetHeight,head:w.querySelector('.wh').offsetHeight,tp:o.tp,txt:o.txt,mv:!!(t&&t.querySelector('.tmv')),rs:!!(t&&t.querySelector('.trs'))}});
const n1=await an();
ok(n1.box&&n1.ta&&n1.chk&&n1.mv&&n1.rs,'marcar "Anexo" mostra a caixa de texto com alças de mover (✥) e redimensionar (◢)');
ok(Math.abs(n1.ty-n1.ih)<=2&&Math.abs(n1.tw-n1.iw)<=2&&!n1.tp,'no início fica logo abaixo da imagem, na largura dela ('+n1.tw+'×'+n1.th+')');
await p.fill('.win.imgw textarea[data-wn]','Entrada pelos fundos, guarda dorme às 22h.');await W(250);
ok(await p.evaluate(()=>bd().wins.find(x=>x.t=='img').txt)=='Entrada pelos fundos, guarda dorme às 22h.','texto do anexo salvo');
ok(Math.abs(n1.wh-(n1.head+n1.ih+n1.th))<=3,'moldura envolve imagem e anexo ('+n1.wh+')');await shot('6-anexo-abaixo');
const mover=async(dx,dy)=>{const r=await p.evaluate(()=>{const e=document.querySelector('.win.imgw .tmv').getBoundingClientRect();return[e.left+e.width/2,e.top+e.height/2]});await p.mouse.move(r[0],r[1]);await p.mouse.down();await p.mouse.move(r[0]+dx/2,r[1]+dy/2,{steps:4});await p.mouse.move(r[0]+dx,r[1]+dy,{steps:6});await p.mouse.up();await W(250);return an()};
const tam=async(dx,dy)=>{const r=await p.evaluate(()=>{const e=document.querySelector('.win.imgw .trs').getBoundingClientRect();return[e.left+e.width/2,e.top+e.height/2]});await p.mouse.move(r[0],r[1]);await p.mouse.down();await p.mouse.move(r[0]+dx/2,r[1]+dy/2,{steps:4});await p.mouse.move(r[0]+dx,r[1]+dy,{steps:6});await p.mouse.up();await W(250);return an()};
// redimensionar o anexo (formato livre)
const t1=await tam(-150,-30);ok(t1.tw<n1.tw-100&&t1.th<n1.th-20&&t1.tp&&t1.tp.w==t1.tw,'◢ muda a largura e a altura do anexo ('+n1.tw+'×'+n1.th+' → '+t1.tw+'×'+t1.th+')');
// mover para cima da imagem
const t2=await mover(60,-(n1.ih-40));ok(t2.ty<n1.ih-120&&t2.tx>=40&&t2.tp&&t2.tp.y==t2.ty,'✥ põe o anexo em cima da imagem ('+t2.tx+', '+t2.ty+')');
ok(t2.wh<=n1.wh&&Math.abs(t2.wh-(t2.head+t2.ih))<=3,'a moldura encolhe junto ('+n1.wh+' → '+t2.wh+')');await shot('7-anexo-sobre-a-imagem');
// mover para fora, à direita: a moldura cresce
const t3=await mover(300,60);ok(t3.ww>=t3.tx+t3.tw-2&&t3.ww>n1.ww,'anexo fora da imagem: a moldura cresce para caber ('+n1.ww+' → '+t3.ww+')');await shot('8-anexo-ao-lado');
const t4=await tam(-500,-500);ok(t4.tw==80&&t4.th==50,'tamanho mínimo do anexo 80×50 ('+t4.tw+'×'+t4.th+')');
const t5=await tam(200,150);ok(t5.tw>=270&&t5.th>=190,'e volta a crescer ('+t5.tw+'×'+t5.th+')');
const pos0=await p.evaluate(()=>JSON.stringify(bd().wins.find(x=>x.t=='img').tp));
await p.click('.win.imgw label.wnt input');await W(250);
const d1=await p.evaluate(()=>{const w=document.querySelector('.win.imgw'),o=bd().wins.find(x=>x.t=='img');return{box:!!w.querySelector('.wtb'),chk:w.querySelector('label.wnt input').checked,txt:o.txt,tp:JSON.stringify(o.tp)}});
ok(!d1.box&&!d1.chk&&d1.txt.startsWith('Entrada')&&d1.tp==pos0,'desmarcar esconde o anexo sem apagar texto, posição nem tamanho');
await p.click('.win.imgw label.wnt input');await W(250);
ok(await p.evaluate(p0=>document.querySelector('.win.imgw textarea').value.startsWith('Entrada')&&JSON.stringify(bd().wins.find(x=>x.t=='img').tp)==p0,pos0),'marcar de novo traz texto, posição e tamanho de volta');
// o texto continua editável depois de mover
await p.fill('.win.imgw textarea[data-wn]','Texto novo depois de mover.');await W(200);
ok(await p.evaluate(()=>bd().wins.find(x=>x.t=='img').txt)=='Texto novo depois de mover.','anexo editável depois de movido');

// 4) clicar na imagem abre ampliada; arrastar pelo título move a janela
ok(await p.evaluate(()=>{document.querySelector('.win.imgw img').click();return true}),'clique na imagem');await W(200);
ok(await p.evaluate(()=>!!document.querySelector('[data-a=lbx] img')),'imagem abre ampliada');await p.evaluate(()=>{ui.lb=null;render()});await W(150);
const mv=await p.evaluate(()=>{const o=bd().wins.find(x=>x.t=='img');return[o.x,o.y]});
const hb=await p.evaluate(()=>{const r=document.querySelector('.win.imgw .wh b').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});
await p.mouse.move(hb[0],hb[1]);await p.mouse.down();await p.mouse.move(hb[0]+120,hb[1]+60,{steps:6});await p.mouse.up();await W(200);
const mv2=await p.evaluate(()=>{const o=bd().wins.find(x=>x.t=='img');return[o.x,o.y]});
ok(mv2[0]>mv[0]+80&&mv2[1]>mv[1]+30,'arrastar pelo título move a janela');

// 5) soltar um arquivo de imagem no quadro cria a janela na posição do mouse
const dr=await p.evaluate(async()=>{const bo=document.getElementById('board'),r=bo.getBoundingClientRect();const blob=await (await fetch(window.IMGURL)).blob();const f=new File([blob],'solta.png',{type:'image/png'});const dt=new DataTransfer();dt.items.add(f);
 const before=bd().wins.length;const ev=new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dt,clientX:r.left+300,clientY:r.top+250});bo.querySelector('#bin').dispatchEvent(ev);await new Promise(r=>setTimeout(r,900));
 const o=bd().wins.filter(x=>x.t=='img').pop();return{antes:before,depois:bd().wins.length,nm:o&&o.nm,nota:bd().wins.filter(x=>x.t=='note').length}});
ok(dr.depois==dr.antes+1&&dr.nm=='solta'&&dr.nota==0,'soltar imagem no quadro cria janela de imagem (não mais nota)');

// 6) janela só de anexo (sem imagem) e imagem adicionada depois
await p.evaluate(()=>{bd().wins=bd().wins.filter(x=>x.t!='img');const o=addWin('img','');o.x=120;o.y=140;save();render()});await W(300);
ok(await p.evaluate(()=>!!document.querySelector('.win.imgw .imgph')),'janela nova sem imagem mostra o espaço para escolher');
await p.click('.win.imgw label.wnt input');await W(250);
const s1=await an();ok(s1.box&&!(await p.evaluate(()=>!!document.querySelector('.win.imgw .imgph')))&&s1.tx<=1&&s1.ww==s1.tw+2,'só com anexo: some o espaço da imagem e a moldura vira a caixa de texto ('+s1.ww+'×'+s1.wh+')');
await p.fill('.win.imgw textarea[data-wn]','Anotação sem imagem');await W(200);await shot('9-so-anexo');
const s2=await tam(120,80);ok(s2.ww==s2.tw+2&&s2.tw>s1.tw+80,'a moldura acompanha o tamanho do anexo ('+s2.ww+')');
await p.setInputFiles('.win.imgw label.wl input[data-a=wimg]',arq('depois.png'));await W(900);
const s3=await an();ok(s3.ih>0&&s3.ty>=s3.ih-2&&await p.evaluate(()=>bd().wins.find(x=>x.t=='img').txt)=='Anotação sem imagem','anexar imagem depois: ela fica no topo e o anexo desce para baixo dela ('+s3.iw+'×'+s3.ih+')');await shot('10-imagem-depois');
// soltar arquivo em cima de janela sem imagem
await p.evaluate(()=>{const o=bd().wins.find(x=>x.t=='img');o.img='';o.nt=false;save();render()});await W(250);
await p.evaluate(async()=>{const w=document.querySelector('.win.imgw');const blob=await (await fetch(window.IMGURL)).blob();const f=new File([blob],'arrastada.png',{type:'image/png'});const dt=new DataTransfer();dt.items.add(f);w.querySelector('.imgph').dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dt}));await new Promise(r=>setTimeout(r,900))});
const s4=await OB();ok(s4.img&&s4.n==1&&s4.nm=='arrastada','soltar arquivo numa janela vazia coloca a imagem nela');

// 7) nota antiga vira janela Imagem / Anexo sem perder nada
await p.evaluate(()=>{const b=bd();b.wins=[{id:'wvelha',t:'note',x:200,y:200,w:260,h:240,z:5,txt:'texto da nota antiga',img:window.IMGURL},{id:'wvelha2',t:'note',x:520,y:200,w:250,h:200,z:6,txt:'só texto'}];save();render()});await W(700);
const mg=await p.evaluate(()=>{const A=bd().wins.find(x=>x.id=='wvelha'),B=bd().wins.find(x=>x.id=='wvelha2');const wa=document.querySelector('[data-wid=wvelha]'),wb=document.querySelector('[data-wid=wvelha2]');
 return{ta:A.t,tb:B.t,nt:!!A.nt&&!!B.nt,txtA:wa.querySelector('textarea').value,txtB:wb.querySelector('textarea').value,imgA:!!wa.querySelector('.imgi img'),phB:!!wb.querySelector('.imgph'),ar:A.ar,notas:bd().wins.filter(x=>x.t=='note').length}});
ok(mg.ta=='img'&&mg.tb=='img'&&mg.notas==0&&mg.nt,'notas antigas viram janelas Imagem / Anexo');
ok(mg.txtA=='texto da nota antiga'&&mg.txtB=='só texto'&&mg.imgA&&!mg.phB,'texto e foto das notas antigas continuam lá');
ok(Math.abs(mg.ar-400/600)<.01,'proporção da foto antiga descoberta ('+(mg.ar&&mg.ar.toFixed(3))+')');await shot('11-notas-antigas');
// 8) organizar não quebra
await p.evaluate(()=>{const b=bd();b.wins.forEach(w=>{w.x=20;w.y=20})});
await p.click('button[data-a=worg]');await W(300);
ok(await p.evaluate(()=>{const a=[...document.querySelectorAll('.win.imgw')].map(w=>w.getBoundingClientRect());return a.length==2&&(a[0].right<=a[1].left+1||a[1].right<=a[0].left+1||a[0].bottom<=a[1].top+1||a[1].bottom<=a[0].top+1)}),'organizar mantém as janelas sem sobrepor');
// 9) celular
await p.setViewportSize({width:390,height:800});await W(400);
await p.evaluate(async()=>{bd().wins=[];save();render();const blob=await (await fetch(window.IMGURL)).blob();wiAdd(new File([blob],'celular.png',{type:'image/png'}),null)});await W(900);
await p.evaluate(()=>{bd().pj.hide=true;render()});await W(200);
await p.click('.win.imgw label.wnt input');await W(250);
const cel=await p.evaluate(()=>{const w=document.querySelector('.win.imgw'),bo=document.getElementById('board'),r=w.getBoundingClientRect(),b=bo.getBoundingClientRect();return{w:w.offsetWidth,bw:bo.clientWidth,dentro:r.left>=b.left-1&&r.right<=b.right+1,tmv:getComputedStyle(w.querySelector('.tmv')).touchAction,trs:getComputedStyle(w.querySelector('.trs')).touchAction}});
ok(cel.w<=cel.bw-16&&cel.dentro,'no celular a janela entra inteira na tela ('+cel.w+' de '+cel.bw+' px)');
ok(cel.tmv=='none'&&cel.trs=='none','alças do anexo não rolam a tela ao arrastar com o dedo');await shot('12-celular');
// 10) fechar
await p.setViewportSize({width:1300,height:800});await W(300);
await p.evaluate(()=>{document.querySelector('.win.imgw [data-a=wx]').click()});await W(200);
ok(await p.evaluate(()=>document.querySelectorAll('.win.imgw').length)==0,'✕ fecha a janela');
ok(errs.length==0,'sem erros de JavaScript '+errs.join('; '));
await br.close();console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)})()

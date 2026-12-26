// Testa a janela de imagem do quadro do mestre: moldura acompanha a imagem, tamanho livre e nota opcional.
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
// 1) menu Adicionar tem "Imagem"; escolher um arquivo cria a janela
await p.click('button[data-a=wa]');await W(200);await shot('1-menu-adicionar');
ok(await p.evaluate(()=>!!document.querySelector('.mod input[data-a=wimgn]')),'menu ＋ Adicionar tem a opção Imagem');
const png=await p.evaluate(()=>window.IMGURL.split(',')[1]);
await p.setInputFiles('input[data-a=wimgn]',{name:'mapa-da-taverna.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await W(900);
const a=await p.evaluate(()=>{const o=bd().wins.find(x=>x.t=='img');const w=document.querySelector('.win.imgw');const im=w&&w.querySelector('img'),h=w&&w.querySelector('.wh');return o?{n:bd().wins.length,w:o.w,ar:o.ar,nm:o.nm,nt:!!o.nt,win:[w.offsetWidth,w.offsetHeight],img:[im.offsetWidth,im.offsetHeight],head:h.offsetHeight,inl:w.style.height,txt:!!w.querySelector('textarea'),title:w.querySelector('.wh b').textContent}:null});
ok(a&&a.n==1&&a.nm=='mapa-da-taverna'&&/Imagem|mapa/.test(a.title),'imagem vira uma janela no quadro ('+(a&&a.title)+')');
ok(a&&Math.abs(a.ar-400/600)<.01,'proporção guardada ('+(a&&a.ar.toFixed(3))+')');
ok(a&&a.inl==''&&Math.abs(a.win[1]-(a.head+a.img[1]+2))<=3,'moldura colada na imagem, sem sobra ('+a.win[1]+' = cabeçalho '+a.head+' + imagem '+a.img[1]+')');
ok(a&&!a.txt&&!a.nt,'nota começa desligada');await shot('2-imagem-no-quadro');
// 2) redimensionar pelo canto: qualquer tamanho, a moldura acompanha
const box=async()=>p.evaluate(()=>{const w=document.querySelector('.win.imgw'),r=w.querySelector('.rz').getBoundingClientRect(),im=w.querySelector('img');return{rz:[r.left+r.width/2,r.top+r.height/2],w:w.offsetWidth,h:w.offsetHeight,iw:im.offsetWidth,ih:im.offsetHeight,head:w.querySelector('.wh').offsetHeight}});
const drag=async(dx,dy)=>{const b=await box();await p.mouse.move(b.rz[0],b.rz[1]);await p.mouse.down();await p.mouse.move(b.rz[0]+dx/2,b.rz[1]+dy/2,{steps:4});await p.mouse.move(b.rz[0]+dx,b.rz[1]+dy,{steps:6});await p.mouse.up();await W(250);return box()};
const b0=await box();const b1=await drag(260,170);
ok(b1.w>b0.w+150,'arrastar o canto aumenta a imagem ('+b0.w+' → '+b1.w+')');
ok(Math.abs(b1.ih/b1.iw-400/600)<.01&&Math.abs(b1.h-(b1.head+b1.ih))<=3,'proporção mantida e moldura acompanha ('+b1.iw+'×'+b1.ih+')');await shot('3-imagem-aumentada');
const b2=await drag(1100,700);ok(b2.w>1000,'pode crescer bastante ('+b2.w+' px)');
await p.evaluate(()=>{const o=bd().wins.find(x=>x.t=='img');o.w=700;o.x=300;o.y=200;save();render();const bo=document.getElementById('board');bo.scrollLeft=o.x*zm()-40;bo.scrollTop=o.y*zm()-40});await W(250);
const b3=await drag(-1200,-900);ok(b3.w>=140&&b3.w<=150,'pode encolher bem pequena ('+b3.w+' px)');
ok(await p.evaluate(()=>{const w=document.querySelector('.win.imgw');return w.scrollWidth<=w.clientWidth+1}),'janela pequena não estoura de lado');await shot('4-imagem-pequena');
// 3) botões − e ＋
await p.evaluate(()=>{const o=bd().wins.find(x=>x.t=='img');o.w=400;save();render()});await W(200);
await p.click('.win.imgw button[data-a=wisz][data-d="1"]');await W(200);const m1=await p.evaluate(()=>bd().wins.find(x=>x.t=='img').w);
await p.click('.win.imgw button[data-a=wisz][data-d="-1"]');await W(200);const m2=await p.evaluate(()=>bd().wins.find(x=>x.t=='img').w);
ok(m1==500&&m2==400,'botões ＋ e − aumentam e diminuem ('+m1+' e '+m2+')');
// 4) nota opcional (caixa de marcação separada)
await shot('5-antes-da-nota');
await p.click('.win.imgw label.wnt input');await W(250);
const n1=await p.evaluate(()=>{const w=document.querySelector('.win.imgw');return{ta:!!w.querySelector('textarea[data-wn]'),chk:w.querySelector('label.wnt input').checked,h:w.offsetHeight}});
ok(n1.ta&&n1.chk,'marcar "Nota" mostra a caixa de texto abaixo da imagem');
await p.fill('.win.imgw textarea[data-wn]','Entrada pelos fundos, guarda dorme às 22h.');await W(250);await shot('6-com-nota');
ok(await p.evaluate(()=>bd().wins.find(x=>x.t=='img').txt)=='Entrada pelos fundos, guarda dorme às 22h.','texto da nota salvo');
ok(await p.evaluate(()=>{const w=document.querySelector('.win.imgw'),im=w.querySelector('img'),t=w.querySelector('textarea');return Math.abs(w.offsetHeight-(w.querySelector('.wh').offsetHeight+im.offsetHeight+t.offsetHeight))<=3}),'moldura envolve imagem e nota');
await p.click('.win.imgw label.wnt input');await W(250);
const n2=await p.evaluate(()=>{const w=document.querySelector('.win.imgw');return{ta:!!w.querySelector('textarea'),txt:bd().wins.find(x=>x.t=='img').txt,chk:w.querySelector('label.wnt input').checked}});
ok(!n2.ta&&!n2.chk&&n2.txt.startsWith('Entrada'),'desmarcar esconde a nota e não apaga o texto');
await p.click('.win.imgw label.wnt input');await W(250);
ok(await p.evaluate(()=>document.querySelector('.win.imgw textarea').value.startsWith('Entrada')),'marcar de novo traz o texto de volta');
// 5) clicar na imagem abre ampliada; arrastar pelo título move
ok(await p.evaluate(()=>{document.querySelector('.win.imgw img').click();return true}),'clique na imagem');await W(200);
ok(await p.evaluate(()=>!!document.querySelector('[data-a=lbx] img')),'imagem abre ampliada');await p.evaluate(()=>{ui.lb=null;render()});await W(150);
const mv=await p.evaluate(()=>{const o=bd().wins.find(x=>x.t=='img');return[o.x,o.y]});
const hb=await p.evaluate(()=>{const r=document.querySelector('.win.imgw .wh b').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});
await p.mouse.move(hb[0],hb[1]);await p.mouse.down();await p.mouse.move(hb[0]+120,hb[1]+60,{steps:6});await p.mouse.up();await W(200);
const mv2=await p.evaluate(()=>{const o=bd().wins.find(x=>x.t=='img');return[o.x,o.y]});
ok(mv2[0]>mv[0]+80&&mv2[1]>mv[1]+30,'arrastar pelo título move a imagem');
// 6) soltar um arquivo de imagem no quadro cria a janela na posição do mouse
const dr=await p.evaluate(async()=>{const bo=document.getElementById('board'),r=bo.getBoundingClientRect();const blob=await (await fetch(window.IMGURL)).blob();const f=new File([blob],'solta.png',{type:'image/png'});const dt=new DataTransfer();dt.items.add(f);
 const before=bd().wins.length;const ev=new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dt,clientX:r.left+300,clientY:r.top+250});bo.querySelector('#bin').dispatchEvent(ev);await new Promise(r=>setTimeout(r,900));
 const o=bd().wins.filter(x=>x.t=='img').pop();return{antes:before,depois:bd().wins.length,t:o&&o.t,nm:o&&o.nm,nota:bd().wins.filter(x=>x.t=='note').length}});
ok(dr.depois==dr.antes+1&&dr.nm=='solta'&&dr.nota==0,'soltar imagem no quadro cria janela de imagem (não mais nota)');
// 7) janela sem imagem some; organizar não quebra; backup guarda
await p.click('button[data-a=worg]');await W(300);
ok(await p.evaluate(()=>document.querySelectorAll('.win.imgw').length)==2,'organizar mantém as duas imagens');
// 8) celular
await p.setViewportSize({width:390,height:800});await W(400);
await p.evaluate(async()=>{bd().wins=bd().wins.filter(x=>x.t!='img');save();render();const blob=await (await fetch(window.IMGURL)).blob();wiAdd(new File([blob],'celular.png',{type:'image/png'}),null)});await W(900);
const cel=await p.evaluate(()=>{const w=document.querySelector('.win.imgw'),bo=document.getElementById('board'),r=w.getBoundingClientRect(),b=bo.getBoundingClientRect();return{w:w.offsetWidth,bw:bo.clientWidth,dentro:r.left>=b.left-1&&r.right<=b.right+1}});
await p.evaluate(()=>{bd().pj.hide=true;render()});await W(200);
ok(cel.w<=cel.bw-16&&cel.dentro,'no celular a imagem entra inteira na tela ('+cel.w+' de '+cel.bw+' px)');await shot('7-celular');
// 9) fechar
await p.setViewportSize({width:1300,height:800});await W(300);
await p.evaluate(()=>{document.querySelector('.win.imgw [data-a=wx]').click()});await W(200);
ok(await p.evaluate(()=>document.querySelectorAll('.win.imgw').length)==0,'✕ fecha a janela da imagem');
ok(errs.length==0,'sem erros de JavaScript '+errs.join('; '));
await br.close();console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)})()

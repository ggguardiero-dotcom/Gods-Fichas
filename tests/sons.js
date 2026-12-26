// Testa sons de habilidades/armas e a imagem da habilidade aparecendo para a sala (sem ir ao chat).
const {chromium}=require('playwright');const path=require('path');const url=require('url');
const URL=url.pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const W=ms=>new Promise(r=>setTimeout(r,ms));let falhas=0;
const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)falhas++};
(async()=>{const br=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const p=await br.newPage({viewport:{width:1300,height:900}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'#teste=sons');await W(500);
// 1) todos os sons tocam sem erro
const t=await p.evaluate(async()=>{let n=0,bad=[];for(const id of SFXID){try{fxPlay(id);n++}catch(e){bad.push(id)}}await new Promise(r=>setTimeout(r,300));return{n,bad,total:SFXID.length,sfxF:Object.keys(SFXF).length}});
ok(t.total>=20&&t.n==t.total&&!t.bad.length&&t.sfxF==t.total,'lista com '+t.total+' sons, todos com síntese e sem erro');
// 2) seletor de som na habilidade e na arma
const s=await p.evaluate(async()=>{const c=nc('pers');c.nome='Maga';c.nivel=5;S.chars=[c];S.cur=c.id;c.mn=calc(c).mnM;
 const img='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
 c.hab=[{t:'Arcana',n:'Bola de Fogo',e:'Fogo',lim:30,b:{[Object.keys(COST.A)[0]]:4},d:'',ef:'',o:1,snd:'fogo',img},{t:'Arcana',n:'Sem Nada',e:'',lim:30,b:{[Object.keys(COST.A)[0]]:4},d:'',ef:'',o:0}];
 c.armas=[{n:'Espada',d:'1d8',x:'',img:'',snd:'espada'}];ui.view='';ui.tab='hab';ui.hi=0;render();
 const a=document.querySelector('select[data-b="hab.0.snd"]');const r1={hab:!!a,val:a&&a.value,opts:a&&a.options.length};
 ui.tab='eq';render();const w=document.querySelector('select[data-b="armas.0.snd"]');r1.arma=!!w;r1.wv=w&&w.value;return r1});
ok(s.hab&&s.val=='fogo'&&s.opts>=21,'habilidade: seletor de som ('+s.opts+' opções)');
ok(s.arma&&s.wv=='espada','arma: seletor de som');
// 3) sala: mestre cria, jogador A usa a habilidade
const sala=await p.evaluate(async()=>{ui.view='sala';ui.sr='m';ui.sf=ui.sf||{};ui.sf.nome='Mestre';await criarSala();stopRoom();const code=R.code;window.RM=R;
 const c=S.chars[0];R=null;ui.sf={nome:'Ana',cod:code,char:c.id};ui.sr='p';await entrarSala();stopRoom();window.RA=R;return code});
const u=await p.evaluate(async code=>{window.TOC=[];const o=window.fxPlay;window.fxPlay=function(id){TOC.push(id);return o.apply(this,arguments)};
 const c=cc()||S.chars[0];S.cur=c.id;ui.hi=0;ui.view='';ui.tab='hab';render();
 R=window.RA;document.querySelector('[data-a=usar][data-i="0"]').click();await new Promise(r=>setTimeout(r,500));
 const show=await dbx('GET','salas/'+code+'/show'),chat=await dbx('GET','salas/'+code+'/chat'),imgs=await dbx('GET','salas/'+code+'/imgs');
 return{ov:!!document.getElementById('shov'),tocou:TOC.slice(),show,chat:chat?Object.values(chat).length:0,imgs:imgs?Object.keys(imgs).length:0,pidA:window.RA.pid,mana:c.mn}},sala);
ok(u.tocou.includes('fogo'),'quem usa ouve o som da habilidade');
ok(u.show&&u.show.s=='fogo'&&u.show.i&&u.show.p==u.pidA&&u.show.m===0,'evento "show" com som e imagem enviado à sala');
ok(u.ov,'o jogador que usou também vê a imagem aparecer');
ok(u.show&&u.show.d==1500,'a imagem da habilidade fica 1,5 s (aviso da sala traz d=1500)');
ok(u.chat==0,'nada foi anexado ao chat');
ok(u.imgs==1,'a imagem foi enviada uma vez');
// 4) segundo uso não reenvia a imagem
const u2=await p.evaluate(async code=>{R=window.RA;const c=cc()||S.chars[0];c.mn=calc(c).mnM;document.querySelector('[data-a=usar][data-i="0"]').click();await new Promise(r=>setTimeout(r,400));const imgs=await dbx('GET','salas/'+code+'/imgs');return Object.keys(imgs).length},sala);
ok(u2==1,'usar de novo não reenvia a imagem');
// 5) outro jogador recebe: toca som e mostra imagem
const rcv=await p.evaluate(async code=>{window.TOC=[];const c2=nc('pers');c2.nome='Beto';S.chars.push(c2);R=null;ui.sf={nome:'Beto',cod:code,char:c2.id};ui.sr='p';await entrarSala();stopRoom();window.RB=R;R.shk=undefined;
 await pollShow();const base=R.shk;// primeira leitura só marca
 const ev=await dbx('GET','salas/'+code+'/show');R.shk='antigo';await pollShow();await new Promise(r=>setTimeout(r,300));
 const ov=document.getElementById('shov');return{tocou:TOC.slice(),ov:!!ov,img:ov&&ov.firstChild&&/^data:image/.test(ov.firstChild.src)}},sala);
ok(rcv.tocou.includes('fogo')&&rcv.ov&&rcv.img,'outro jogador ouve o som e vê a imagem na tela');
await W(1700);const fd=await p.evaluate(()=>{const o=document.getElementById('shov');return o?{out:o.classList.contains('out'),an:getComputedStyle(o).animationName,op:+getComputedStyle(o).opacity}:null});
ok(fd&&fd.out&&fd.an=='shout'&&fd.op>0&&fd.op<1,'desvanecimento suave: ao sair a opacidade desce aos poucos ('+(fd&&fd.op.toFixed(2))+')');
await W(1000);ok(await p.evaluate(()=>!document.getElementById('shov')),'a imagem some sozinha depois do desvanecer');
// 6) o próprio autor não repete; mestre recebe de jogador
const own=await p.evaluate(async code=>{document.getElementById('shov')&&document.getElementById('shov').remove();window.TOC=[];R=window.RA;R.shk='antigo';await pollShow();await new Promise(r=>setTimeout(r,200));return{ov:!!document.getElementById('shov'),tocou:TOC.length}},sala);
ok(!own.ov&&own.tocou==0,'quem usou não recebe o próprio evento de volta');
const mst=await p.evaluate(async code=>{window.TOC=[];R=window.RM;R.shk='antigo';await pollShow();await new Promise(r=>setTimeout(r,300));return{ov:!!document.getElementById('shov'),tocou:TOC.slice()}},sala);
ok(mst.ov&&mst.tocou.includes('fogo'),'o mestre também vê e ouve quando um jogador usa a habilidade');
// 7) habilidade sem som nem imagem não envia nada; arma envia só o som
const sem=await p.evaluate(async code=>{document.getElementById('shov')&&document.getElementById('shov').remove();await dbx('DELETE','salas/'+code+'/show');window.TOC=[];R=window.RA;const c=cc()||S.chars[0];S.cur=c.id;c.mn=calc(c).mnM;ui.hi=1;ui.view='';ui.tab='hab';render();
 document.querySelector('[data-a=usar][data-i="1"]').click();await new Promise(r=>setTimeout(r,300));const s1=await dbx('GET','salas/'+code+'/show');
 ui.tab='eq';render();document.querySelector('[data-a=rolld][data-i="0"]').click();await new Promise(r=>setTimeout(r,400));const s2=await dbx('GET','salas/'+code+'/show');return{s1,s2,tocou:TOC.slice()}},sala);
ok(!sem.s1,'habilidade sem som e sem imagem não envia nada');
ok(sem.s2&&sem.s2.s=='espada'&&!sem.s2.i&&sem.tocou.includes('espada'),'arma: toca o som e avisa a sala (sem imagem)');
// 8) mestre usando habilidade: jogadores veem, mestre não vê a própria imagem
const mu=await p.evaluate(async code=>{window.TOC=[];R=window.RM;const c=S.chars[0];c.mn=calc(c).mnM;ui.view='';ui.tab='hab';ui.hi=0;render();document.querySelector('[data-a=usar][data-i="0"]').click();await new Promise(r=>setTimeout(r,500));
 const sh=await dbx('GET','salas/'+code+'/show');return{ov:!!document.getElementById('shov'),sh,tocou:TOC.slice()}},sala);
ok(mu.sh&&mu.sh.m===1&&mu.sh.i&&!mu.ov&&mu.tocou.includes('fogo'),'mestre usa: ouve o som, não vê a própria imagem, e a sala recebe');
ok(errs.length==0,'sem erros de JavaScript '+errs.join('; '));
await br.close();console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)})()

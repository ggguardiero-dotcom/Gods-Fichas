// Testa o dado 3D (d50): aparece ao rolar, espera a imagem da habilidade, anuncia quem jogou e o valor, e os outros também veem.
const {chromium}=require('playwright');const path=require('path');const url=require('url');
const URL=url.pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const W=ms=>new Promise(r=>setTimeout(r,ms));let falhas=0;
const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)falhas++};
(async()=>{const br=await chromium.launch();const errs=[];
const p=await br.newPage({viewport:{width:1300,height:900}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'#teste=dado3d');await W(500);
const IMG='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
// 1) rolagem sem sala: o dado aparece direto, anuncia o valor e some sozinho
const a=await p.evaluate(async()=>{const c=nc('pers');c.nome='Maga';c.nivel=5;S.chars=[c];S.cur=c.id;ui.view='';render();const nl=[];const o=window.logRoll;window.logRoll=function(x){nl.push(x);return o.apply(this,arguments)};
 const t0=performance.now();document.querySelector('[data-a=d50]').click();await new Promise(r=>setTimeout(r,120));const ov=!!document.getElementById('dieov'),cv=!!document.querySelector('#dieov canvas'),cedo=performance.now()-t0;
 await new Promise(r=>setTimeout(r,2100));const vl=document.querySelector('#dieov .dv'),wh=document.querySelector('#dieov .dwho');
 const out={ov,cv,cedo,v:nl[0]&&nl[0].v,txt:vl&&vl.textContent,who:wh&&wh.textContent,res:document.getElementById('dieov')&&document.getElementById('dieov').classList.contains('res')};window.logRoll=o;return out});
ok(a.ov&&a.cv&&a.cedo<400,'ao rolar o d50 o dado 3D aparece direto (sem imagem)');
ok(a.res&&a.txt==String(a.v),'quando termina, o número anunciado é o do dado ('+a.txt+')');
ok(/Maga rolou/.test(a.who||''),'anuncia quem jogou ('+a.who+')');
const px=await p.evaluate(()=>{const c=document.querySelector('#dieov canvas');if(!c)return 0;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>0)n++;return n});
ok(px>3000,'o canvas realmente desenhou o dado ('+px+' pixels)');
await W(3200);ok(await p.evaluate(()=>!document.getElementById('dieov')),'o dado some sozinho depois do anúncio');
// 2) vantagem: 2 dados
const adv=await p.evaluate(async()=>{ui.adv=1;const nl=[];const o=window.logRoll;window.logRoll=function(x){nl.push(x);return o.apply(this,arguments)};document.querySelector('[data-a=d50]').click();await new Promise(r=>setTimeout(r,2300));
 const cv=document.querySelector('#dieov canvas'),sb=document.querySelector('#dieov .dsb').textContent,v=document.querySelector('#dieov .dv').textContent;window.logRoll=o;ui.adv=0;return{w:cv.width,v:+v,esp:nl[0].v,dd:nl[0].d,sb}});
ok(adv.w>=2*250&&adv.v==adv.esp&&/vantagem/.test(adv.sb),'com vantagem: 2 dados, vale o maior ('+adv.sb+')');
await W(3200);
// 3) botão 3D desliga
const off=await p.evaluate(async()=>{document.getElementById('d3t').click();const off=getLS('gods-d3d')==='0'&&document.getElementById('d3t').classList.contains('off');document.querySelector('[data-a=d50]').click();await new Promise(r=>setTimeout(r,300));const sem=!document.getElementById('dieov');document.getElementById('d3t').click();return{off,sem,on:getLS('gods-d3d')==='1'}});
ok(off.off&&off.sem&&off.on,'botão 🧊 3D desliga e liga o dado');
await W(3500);
// 4) sala: mestre + jogadores
const sala=await p.evaluate(async()=>{ui.view='sala';ui.sr='m';ui.sf=ui.sf||{};ui.sf.nome='Mestre';await criarSala();stopRoom();const code=R.code;window.RM=R;
 const c=S.chars[0];c.hab=[{t:'Arcana',n:'Teste',e:'Fogo',lim:30,b:{[Object.keys(COST.A)[0]]:4},d:'',ef:'',o:0,dk:'u',dm:'',da:A[3][0],dp:'',img:'__IMG__'},{t:'Arcana',n:'SemImg',e:'Fogo',lim:30,b:{[Object.keys(COST.A)[0]]:4},d:'',ef:'',o:0,dk:'u',dm:'',da:A[3][0],dp:''}];
 R=null;ui.sf={nome:'Ana',cod:code,char:c.id};ui.sr='p';await entrarSala();stopRoom();window.RA=R;
 const c2=nc('pers');c2.nome='Beto Herói';S.chars.push(c2);R=null;ui.sf={nome:'Beto',cod:code,char:c2.id};ui.sr='p';await entrarSala();stopRoom();window.RB=R;return code}).catch(e=>String(e));
const code=await p.evaluate(async()=>{const h=S.chars[0].hab;h[0].img=window.__IMG;return 1}).catch(()=>1);
await p.evaluate(img=>{S.chars[0].hab[0].img=img},IMG);
// 4a) habilidade COM imagem: imagem primeiro, dado depois
const wi=await p.evaluate(async()=>{window.DC=[];const o=window.dieRoll;window.dieRoll=function(x){DC.push({x,t:performance.now()});return o.apply(this,arguments)};
 R=window.RA;const c=S.chars[0];S.cur=c.id;c.mn=calc(c).mnM;ui.view='';ui.tab='hab';ui.hi=0;render();const t0=Date.now();document.querySelector('[data-a=usar][data-i="0"]').click();
 await new Promise(r=>setTimeout(r,200));const img200=!!document.getElementById('shov'),die200=!!document.getElementById('dieov');
 await new Promise(r=>setTimeout(r,1500));const img1700=!!document.getElementById('shov'),die1700=!!document.getElementById('dieov');
 await new Promise(r=>setTimeout(r,1400));const die3100=!!document.getElementById('dieov');return{img200,die200,die1700,die3100,fxd:FXD-t0}});
ok(wi.img200&&!wi.die200,'com imagem: a imagem da habilidade aparece primeiro e o dado ainda não');
ok(wi.die3100,'depois da imagem o dado 3D rola ('+Math.round(wi.fxd)+' ms de espera)');
await W(3500);
// 4b) SEM imagem: dado direto
const ni=await p.evaluate(async()=>{FXD=0;const c=S.chars[0];c.mn=calc(c).mnM;ui.hi=1;render();document.getElementById('dieov')&&document.getElementById('dieov').remove();DBUSY=false;DQ.length=0;
 document.querySelector('[data-a=usar][data-i="1"]').click();await new Promise(r=>setTimeout(r,200));return{img:!!document.getElementById('shov'),die:!!document.getElementById('dieov')}});
ok(!ni.img&&ni.die,'sem imagem: o dado rola direto');
await W(3500);
// 5) quem vê: outro jogador recebe pelo histórico e o anúncio traz nome do jogador e valor
const rx=await p.evaluate(async()=>{document.getElementById('dieov')&&document.getElementById('dieov').remove();DBUSY=false;DQ.length=0;FXD=0;window.DC.length=0;
 R=window.RB;R.rseen=undefined;R.dseen=undefined;R.sr=null;await pollExtras();const first=DC.length;
 R=window.RA;const c=S.chars[0];S.cur=c.id;roll('Maga — Teste (Intelecto)',3,c);await new Promise(r=>setTimeout(r,600));const ownCount=DC.length;
 R=window.RB;await pollExtras();await new Promise(r=>setTimeout(r,2300));const dx=DC[DC.length-1].x;
 const wh=document.querySelector('#dieov .dwho'),v=document.querySelector('#dieov .dv');
 const own=window.RA;R=window.RA;await pollExtras();const ownAfter=DC.length;
 return{first,ownCount,n:DC.length,dx:{v:dx.v,who:dx.who},who:wh&&wh.textContent,vv:v&&+v.textContent,ownAfter}});
ok(rx.first==0,'ao entrar/atualizar, rolagens antigas não disparam o dado');
ok(rx.n==rx.ownCount+1&&rx.dx.who=='Maga'&&rx.vv==rx.dx.v&&/Maga rolou/.test(rx.who||''),'outro jogador vê o dado e o anúncio com o nome do personagem ("Maga rolou '+rx.vv+'"), não o do jogador (Ana)');
ok(rx.ownAfter==rx.n,'quem rolou não vê o dado duas vezes (o histórico não repete)');
await W(3500);
// 6) rolagem escondida do mestre não aparece para jogadores
const hid=await p.evaluate(async()=>{document.getElementById('dieov')&&document.getElementById('dieov').remove();DBUSY=false;DQ.length=0;FXD=0;const n0=DC.length;
 R=window.RM;ui.mrv=false;const c=S.chars[0];roll('NPC — teste (Força)',2,c);await new Promise(r=>setTimeout(r,500));const mestre=DC.length-n0;
 R=window.RB;await pollExtras();await new Promise(r=>setTimeout(r,300));return{mestre,jog:DC.length-n0-mestre}});
ok(hid.mestre==1&&hid.jog==0,'rolagem escondida do mestre: ele vê o dado, os jogadores não');
await W(3500);
const vis=await p.evaluate(async()=>{document.getElementById('dieov')&&document.getElementById('dieov').remove();DBUSY=false;DQ.length=0;FXD=0;const n0=DC.length;
 R=window.RM;ui.mrv=true;const c=S.chars[0];roll('NPC — aberto (Força)',2,c);await new Promise(r=>setTimeout(r,500));R=window.RB;await pollExtras();await new Promise(r=>setTimeout(r,300));
 const x=DC[DC.length-1].x;return{n:DC.length-n0,who:x.who}});
ok(vis.n==2&&vis.who=='Maga','rolagem aberta do mestre: jogadores veem, anunciando o nome da ficha que rolou');
// 7) histórico de dados: do mais antigo (em cima) para o mais novo (embaixo), rolando até o fim
const hs=await p.evaluate(async()=>{const o=window.dieRoll;window.dieRoll=function(){};R=window.RA;const c=S.chars[0];ui.view='sala';ui.drw=false;
 for(let i=1;i<=14;i++){logRoll({k:'t',l:'Rolagem '+(i<10?'0':'')+i,d:[10],v:10,b:0,t:10,a:0});await new Promise(r=>setTimeout(r,25))}
 await new Promise(r=>setTimeout(r,300));await pollExtras();render();await new Promise(r=>setTimeout(r,200));
 const e=document.getElementById('dicelist');const tx=[...e.children].map(x=>(/Rolagem (\d+)/.exec(x.textContent)||[])[1]).filter(Boolean).map(Number);
 const r={tx,bot:e.scrollHeight-e.scrollTop-e.clientHeight,over:e.scrollHeight>e.clientHeight};
 logRoll({k:'t',l:'Rolagem 15',d:[10],v:10,b:0,t:10,a:0});await new Promise(r=>setTimeout(r,300));await pollExtras();await new Promise(r=>setTimeout(r,200));
 r.last=(/Rolagem (\d+)/.exec([...document.getElementById('dicelist').children].pop().textContent)||[])[1];r.bot2=e.scrollHeight-e.scrollTop-e.clientHeight;window.dieRoll=o;return r});
ok(hs.tx.length>=14&&hs.tx.every((x,i)=>i==0||x>hs.tx[i-1]),'histórico em ordem: o mais antigo em cima, o mais novo embaixo ('+hs.tx.slice(0,3)+'…'+hs.tx.slice(-2)+')');
ok(hs.over&&hs.bot<=2&&hs.bot2<=2&&hs.last=='15','a lista rola sozinha até a rolagem mais nova');
// outro jogador vê a mesma soma
const sr=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s);
 document.getElementById('dieov')&&document.getElementById('dieov').remove();DBUSY=false;DQ.length=0;FXD=0;
 const o=window.dieRoll;const got=[];window.dieRoll=function(x){got.push(x);return o.apply(this,arguments)};
 R=window.RB;R.rseen=undefined;R.dseen=undefined;R.sr=null;await pollExtras();
 R=window.RA;const c=S.chars[0];S.cur=c.id;c.mb=0;roll('Maga — Teste (Intelecto)',3,c,[['Intelecto',3]]);await W(600);
 R=window.RB;await pollExtras();await W(1700+600+850+500);
 const ch=[...document.querySelectorAll('#dieov .dp')].map(x=>x.textContent.replace(/\s+/g,' ').trim());const fin=q('#dieov .dv')&&+q('#dieov .dv').textContent;
 window.dieRoll=o;const last=got[got.length-1];return{n:got.length,pt:last&&last.pt,ch,fin,t:last&&last.t}});
ok(sr.n>=1&&sr.pt&&sr.pt[0][0]=='Intelecto'&&sr.ch.length==1&&sr.fin==sr.t,'outro jogador vê o dado somar o atributo até o total ('+sr.ch+' → '+sr.fin+')');
// soma animada: dado + atributo + perícia + buff até o total
await p.reload();await W(500);
const sm=await p.evaluate(async()=>{const c=nc('pers');c.nome='Maga';c.nivel=5;c.mb=1;c.md=0;S.chars=[c];S.cur=c.id;ui.view='';ui.adv=0;render();window.DQ&&(DQ.length=0);
 const nl=[];const o=window.logRoll;window.logRoll=function(x){nl.push(x);return o.apply(this,arguments)};
 const W=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s);
 const r=roll('Maga — Arcanismo (Intelecto)',5,c,[['Intelecto',2],['Arcanismo',3]]);const v=r.v;
 const out={v,t:r.t,esp:v+6};
 await W(1900);out.ini=q('#dieov .dv')&&+q('#dieov .dv').textContent;out.lb0=q('#dieov .dlb')&&q('#dieov .dlb').textContent;out.ch0=document.querySelectorAll('#dieov .dp').length;
 await W(900);out.ch1=document.querySelectorAll('#dieov .dp').length;out.txt1=q('#dieov .dps')&&q('#dieov .dps').textContent;
 await W(2000);out.ch3=document.querySelectorAll('#dieov .dp').length;out.fin=q('#dieov .dv')&&+q('#dieov .dv').textContent;out.lb1=q('#dieov .dlb')&&q('#dieov .dlb').textContent;out.chips=[...document.querySelectorAll('#dieov .dp')].map(x=>x.textContent.replace(/\s+/g,' ').trim());
 out.pt=nl[0].pt;out.tl=nl[0].t;out.lab=nl[0].l;
 await W(3200);out.gone=!document.getElementById('dieov');window.logRoll=o;return out});
ok(sm.t==sm.esp&&sm.tl==sm.esp,'total = dado + atributo + perícia + buff ('+sm.v+' + 2 + 3 + 1 = '+sm.t+')');
ok(sm.ini==sm.v&&sm.lb0=='dado'&&sm.ch0==0,'primeiro aparece só o valor do dado ('+sm.ini+', "'+sm.lb0+'")');
ok(sm.ch1>=1&&/\+2/.test(sm.txt1||'')&&/Intelecto/.test(sm.txt1||''),'depois entra o valor do atributo ('+sm.txt1+')');
ok(sm.ch3==3&&sm.chips[0].startsWith('+2')&&/Arcanismo/.test(sm.chips[1])&&/\+1 Buff/.test(sm.chips[2]),'entram atributo, perícia e buff em sequência ('+sm.chips.join(' | ')+')');
ok(sm.fin==sm.esp&&sm.lb1=='total','o número termina no total ('+sm.fin+')');
ok(Array.isArray(sm.pt)&&sm.pt.length==3&&sm.pt[2][0]=='Buff','a rolagem guarda as partes da soma para os outros jogadores');
ok(sm.gone,'o dado some sozinho depois da soma');
ok(errs.length==0,'sem erros de JavaScript '+errs.join('; '));
await br.close();console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)})()

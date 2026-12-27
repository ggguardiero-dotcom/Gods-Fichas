// Testa as características das habilidades: novos tipos (Buff, Debuff, Controle, Efeito) e escolha de mais de uma.
const {chromium}=require('playwright');const path=require('path');const url=require('url');
const URL=url.pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const W=ms=>new Promise(r=>setTimeout(r,ms));let falhas=0;
const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)falhas++};
(async()=>{const br=await chromium.launch();const errs=[];
const p=await br.newPage({viewport:{width:900,height:900}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'#teste=efeitos');await W(500);
await p.evaluate(()=>{const c=nc('pers');c.nome='Maga';c.nivel=5;S.chars=[c];S.cur=c.id;c.mn=calc(c).mnM;
 c.hab=[{t:'Arcana',n:'Escudo Sombrio',e:'Fogo',lim:30,b:{[Object.keys(COST.A)[0]]:4},d:'',ef:'',o:1},
        {t:'Arcana',n:'Antiga',e:'Fogo',lim:30,b:{[Object.keys(COST.A)[0]]:4},d:'',ef:'',o:0,dk:'d',dm:'1d6'}];
 ui.view='';ui.tab='hab';ui.hi=0;render()});await W(300);
// 1) lista de características
const a=await p.evaluate(()=>({n:document.querySelectorAll('input[data-a=hkt]').length,nomes:[...document.querySelectorAll('label.hkc')].map(l=>l.textContent.trim()),sel:!!document.querySelector('select[data-b="hab.0.dk"]')}));
ok(a.n==7&&['Dano','Cura','Barreira','Buff','Debuff','Controle','Efeito'].every(x=>a.nomes.some(t=>t.includes(x))),'caixas de marcação: '+a.nomes.join(' | '));
ok(!a.sel,'o seletor de uma opção só foi substituído');
// 2) marcar mais de uma
const b=await p.evaluate(async()=>{const clk=async k=>{document.querySelector(`input[data-a=hkt][data-i="0"][data-k="${k}"]`).click();await new Promise(r=>setTimeout(r,120))};
 await clk('b');await clk('k');await clk('u');const dk1=cc().hab[0].dk;const marcados=[...document.querySelectorAll('input[data-a=hkt][data-i="0"]:checked')].map(x=>x.dataset.k).join('');
 await clk('k');const dk2=cc().hab[0].dk;return{dk1,marcados,dk2,tags:[...document.querySelectorAll('.hkt .tag')].map(x=>x.textContent).join('|')}});
ok(b.dk1=='bku'.split('').sort((x,y)=>'dcbuwke'.indexOf(x)-'dcbuwke'.indexOf(y)).join('')&&b.marcados==b.dk1,'marcar Barreira + Controle + Buff guarda as três ('+b.dk1+')');
ok(b.dk2.length==2&&!b.dk2.includes('k'),'desmarcar remove só uma ('+b.dk2+')');
ok(/Barreira/.test(b.tags)&&/Buff/.test(b.tags),'etiquetas das características aparecem na habilidade ('+b.tags+')');
// 3) rolagem do Efeito com duas características
const c=await p.evaluate(async()=>{const h=cc().hab[0];h.dk='db';h.dm='2d6';h.da=A[3][0];render();await new Promise(r=>setTimeout(r,100));
 const btn=document.querySelector('[data-a=rollh][data-i="0"]');const txt=btn&&btn.textContent;btn.click();await new Promise(r=>setTimeout(r,150));const res=document.getElementById('res').textContent;
 document.querySelector('[data-a=usar][data-i="0"]').click();await new Promise(r=>setTimeout(r,150));const res2=document.getElementById('res').textContent;
 return{txt,res,res2,linha:rollLine({k:'h',y:'db',l:'Maga · X',f:'2d6',dd:[1,2],fl:0,an:'Intelecto',av:3,sk:'',sv:0,t:6,n:'A',m:0},true).replace(/<[^>]+>/g,' ')}});
ok(/Dano/.test(c.txt)&&/Barreira/.test(c.txt),'botão do dado mostra as duas características ('+c.txt.trim()+')');
ok(/Dano/.test(c.res)&&/Barreira/.test(c.res)&&/2d6/.test(c.res),'resultado do Efeito cita Dano + Barreira');
ok(!/Dano|Barreira|2d6/.test(c.res2.split('usada')[1]||''),'o Usar continua mostrando só o nome');
ok(/Dano/.test(c.linha)&&/Barreira/.test(c.linha),'histórico de dados mostra as duas características');
// 4) habilidade antiga (um tipo só) continua igual; Debuff + Controle sozinhos não pedem dado
const d=await p.evaluate(async()=>{const h=cc().hab[1];ui.hi=1;h.o=0;render();await new Promise(r=>setTimeout(r,100));const t=document.querySelector('[data-a=rollh][data-i="1"]').textContent;
 h.dk='wk';h.o=1;render();await new Promise(r=>setTimeout(r,100));const campos=!!document.querySelector('input[data-b="hab.1.dm"]'),at=!!document.querySelector('select[data-b="hab.1.da"]'),nota=document.getElementById('app').textContent.includes('Sem dado de dano');
 h.o=0;render();await new Promise(r=>setTimeout(r,100));const btn=!!document.querySelector('[data-a=rollh][data-i="1"]'),tg=!!document.querySelector('button[data-a=tg][data-i="1"]');
 return{t,n:hkn('wk'),campos,nota,btn,tg,def:hkn(''),at}});
ok(/Dano/.test(d.t),'habilidade antiga com só "Dano" continua funcionando');
ok(d.n.includes('Debuff')&&d.n.includes('Controle'),'Debuff e Controle existem ('+d.n+')');
ok(!d.campos&&d.at&&d.nota&&!d.btn&&!d.tg,'Debuff + Controle sozinhos: some só a caixa do dado; Atributo e Perícia continuam');
// Buff/Debuff/Controle/Efeito (qualquer combinação) nunca rolam, mesmo com dado guardado
const nr=await p.evaluate(async()=>{const c=cc(),h=c.hab[1];h.dm='2d6';const out=[];const nl=[];const o=window.logRoll;window.logRoll=function(x){nl.push(x);return o.apply(this,arguments)};
 for(const k of ['u','w','k','e','uw','uk','wke','uwke']){h.dk=k;c.mn=calc(c).mnM;ui.hi=1;h.o=0;render();document.querySelector('[data-a=usar][data-i="1"]').click();await new Promise(r=>setTimeout(r,80));out.push([k,nl.length,!!document.querySelector('[data-a=rollh][data-i="1"]'),hkQ(h)])}
 window.logRoll=o;return out});
ok(nr.every(x=>x[1]==0&&!x[2]&&x[3]===false),'Buff, Debuff, Controle e Efeito (sozinhos ou combinados) não rolam dado: '+nr.map(x=>x[0]).join(', '));
// Buff/Debuff/Controle/Efeito com atributo e/ou perícia: Usar rola um d50 + atributo + perícia
const te=await p.evaluate(async()=>{const c=cc(),h=c.hab[1],k=calc(c),sk=skl(c).find(x=>k.lv(x)>0)||skl(c)[0],out={};const nl=[];const o=window.logRoll;window.logRoll=function(x){nl.push(x);return o.apply(this,arguments)};
 const usar=async()=>{nl.length=0;c.mn=calc(c).mnM;h.o=0;ui.hi=1;render();document.querySelector('[data-a=usar][data-i="1"]').click();await new Promise(r=>setTimeout(r,120));return nl.slice()};
 h.dk='uk';h.dm='2d6';h.da='';h.dp='';let r=await usar();out.nada=r.length;
 h.da=A[3][0];r=await usar();out.attr=r.length&&r[0].k=='t'&&r[0].b==k.tot[A[3][0]]&&r[0].d.length==1;out.txt=document.getElementById('res').textContent;
 out.lbl=document.querySelector('[data-a=usar][data-i="1"]').textContent;out.btn=(document.querySelector('[data-a=rollh][data-i="1"]')||{}).textContent;
 h.dp=sk;r=await usar();out.skill=r.length&&r[0].b==k.tot[A[3][0]]+BON[k.lv(sk)];
 h.da='';r=await usar();out.soSk=r.length&&r[0].b==k.tot[dfaS(sk)]+BON[k.lv(sk)];
 h.dk='ud';h.da=A[3][0];h.dp='';h.dm='1d6';r=await usar();out.dano=r.length&&r[0].k=='t'&&r.length==1;
 window.logRoll=o;return out});
ok(te.nada==0,'Buff/Controle sem atributo nem perícia escolhidos: não rola');
ok(te.attr&&/d50/.test(te.txt),'com atributo escolhido: Usar rola d50 + atributo');
ok(/🎲/.test(te.lbl)&&/Teste d50/.test(te.btn||''),'botão Usar e botão "Teste d50" aparecem quando há atributo/perícia');
ok(te.skill,'atributo + perícia: soma os dois ao d50');
ok(te.soSk,'só perícia: usa o atributo padrão da perícia');
ok(te.dano,'se tiver Dano junto, o Usar continua rolando só o d50 (o dano fica no 🎲 Efeito)');
// com Dano/Cura/Barreira junto: dado obrigatório
const dd=await p.evaluate(async()=>{const c=cc(),h=c.hab[1];h.dk='uc';h.dm='';h.o=1;ui.hi=1;render();await new Promise(r=>setTimeout(r,100));
 const aviso=document.getElementById('app').textContent.includes('precisam do dado'),campos=!!document.querySelector('input[data-b="hab.1.dm"]');
 h.dm='1d8';render();await new Promise(r=>setTimeout(r,100));const semAviso=!document.getElementById('app').textContent.includes('precisam do dado');
 h.o=0;render();await new Promise(r=>setTimeout(r,100));const btn=document.querySelector('[data-a=rollh][data-i="1"]');
 const nl=[];const o=window.logRoll;window.logRoll=function(x){nl.push(x);return o.apply(this,arguments)};c.mn=calc(c).mnM;document.querySelector('[data-a=usar][data-i="1"]').click();await new Promise(r=>setTimeout(r,120));window.logRoll=o;
 return{aviso,campos,semAviso,btn:btn&&btn.textContent,roll:nl.length}});
ok(dd.campos&&dd.aviso&&dd.semAviso,'Buff + Cura: campo de dado aparece, com aviso enquanto estiver vazio');
ok(/Cura/.test(dd.btn||'')&&dd.roll==1,'Buff + Cura com dado: botão do dado e o Usar rola');
// 5) reforço automático com Dano entre várias
const e=await p.evaluate(()=>{const h={dk:'bd',rf:'Aumento de Dano'};const h2={dk:'bu',rf:'Aumento de Dano'};return[rfAuto(h),rfAuto(h2)]});
ok(e[0]===true&&e[1]===false,'Reforço de dano vale quando uma das características é Dano');
// 6) painel do jogador mostra as etiquetas e usa a cor
const f=await p.evaluate(async()=>{ui.view='sala';ui.sr='m';ui.sf=ui.sf||{};ui.sf.nome='M';await criarSala();stopRoom();const code=R.code;R=null;ui.sf={nome:'Ana',cod:code,char:cc().id};ui.sr='p';await entrarSala();ui.drw=false;render();await new Promise(r=>setTimeout(r,200));
 const e=document.querySelector('.pn.me');return{tags:e&&e.querySelectorAll('.hkt .tag').length,ef:e&&e.querySelectorAll('[data-a=wrh]').length}});
ok(f.tags>=1&&f.ef>=1,'painel Meu personagem mostra as características e o botão Efeito');
// 7) Milagre não tem caixa de elemento (Arcana tem)
const g=await p.evaluate(async()=>{R=null;ui.view='';const c=cc();c.hab=[{t:'Arcana',n:'A',e:'Fogo',lim:30,b:{},d:'',ef:'',o:1},{t:'Milagre',n:'M',e:'Fogo',lim:30,b:{},d:'',ef:'',o:1}];
 const tem=i=>{ui.hi=i;ui.tab='hab';render();return !!document.querySelector(`select[data-b="hab.${i}.e"]`)};
 const r={arc:tem(0),mil:tem(1)};ui.hi=1;render();r.txtMil=document.getElementById('app').textContent.includes('Elemento')||false;
 r.md=(typeof fichaMd=='function')?'':'';return r});
ok(g.arc===true&&g.mil===false,'Arcana mostra "Elemento"; Milagre não ('+JSON.stringify({arc:g.arc,mil:g.mil})+')');
ok(errs.length==0,'sem erros de JavaScript '+errs.join('; '));
await br.close();console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)})()

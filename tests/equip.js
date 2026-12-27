// Testa as sub-abas da aba Equipamentos (uma por categoria, no estilo das abas da ficha).
const {chromium}=require('playwright');const path=require('path');const url=require('url');const fs=require('fs');
const URL=url.pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const W=ms=>new Promise(r=>setTimeout(r,ms));let falhas=0;
const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)falhas++};
const PR=process.env.PRINTS||'';if(PR)fs.mkdirSync(PR,{recursive:true});
(async()=>{const br=await chromium.launch();const errs=[];
const p=await br.newPage({viewport:{width:1000,height:800}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'#teste=equip');await W(500);
await p.evaluate(()=>{const c=persList()[0];c.nome='Mobios';c.armad=[{n:'Placa de Aço',ca:10,on:true},{n:'Escudo',ca:2,on:false}];c.acess=[{n:'Anel',ca:1,on:true}];c.armas=[{n:'Espada',d:'1d8'}];c.itens=[];c.cons=[{n:'Poção',q:3}];ui.eqt=undefined;S.cur=c.id;ui.view='';ui.tab='eq';save();render()});await W(300);
const info=()=>p.evaluate(()=>{const bs=[...document.querySelectorAll('#eqs .eqtabs button')];const r=bs.map(b=>b.getBoundingClientRect());return{n:bs.length,on:bs.filter(b=>b.classList.contains('on')).map(b=>b.dataset.t).join(),labels:bs.map(b=>b.querySelector('.tl').textContent),cnt:bs.map(b=>(b.querySelector('.tc')||{}).textContent||''),linhas:new Set(r.map(x=>Math.round(x.top))).size,h:[...new Set(r.map(x=>Math.round(x.height)))],iguais:new Set(r.map(x=>Math.round(x.width))).size<=2,sw:document.documentElement.scrollWidth,vw:innerWidth,pane:document.querySelector('#eqs .eqpane').dataset.sec,cards:document.querySelectorAll('#eqs .eqpane .card').length,txt:document.querySelector('#eqs .eqpane').textContent+' '+[...document.querySelectorAll('#eqs .eqpane input')].filter(i=>i.type!='checkbox').map(i=>i.value).join(' '),sec:document.querySelectorAll('#eqs .sec,#eqs .dh').length,tl:bs.map(b=>{const t=b.querySelector('.tl');return t.scrollWidth<=t.clientWidth+1&&t.getBoundingClientRect().height<30})}});
// 1) cinco sub-abas em grade, Armaduras aberta
let a=await info();
ok(a.n==5&&a.labels.join()=='Armaduras,Acessórios,Armas,Itens,Consumíveis','5 sub-abas: '+a.labels.join(', '));
ok(a.on=='armad'&&a.pane=='armad'&&a.cards==1,'abre em Armaduras com um único cartão');
ok(a.linhas==1&&a.iguais&&a.tl.every(Boolean),'sub-abas alinhadas numa linha, com larguras iguais, sem cortar o nome (desktop)');
ok(a.cnt.join()=='2,1,1,,1','contadores nas abas que têm itens ('+a.cnt.join('|')+')');
ok(/Placa de Aço/.test(a.txt)&&/Escudo/.test(a.txt)&&/equipadas:\s*CA \+10/.test(a.txt)&&!/Anel/.test(a.txt),'Armaduras mostra só as armaduras e o total equipado (+10)');
ok(a.sec==0,'sem os cartões empilhados nem as alças de arrastar');
if(PR){const e=await p.$('#eqs');await e.screenshot({path:PR+'/eq-armaduras.png'})}
// 2) trocar de sub-aba
const ir=async t=>{await p.click('#eqs .eqtabs [data-t='+t+']');await W(200);return info()};
a=await ir('acess');ok(a.on=='acess'&&/Anel/.test(a.txt)&&!/Placa/.test(a.txt)&&/equipados:\s*CA \+1/.test(a.txt),'Acessórios: só o anel e total +1');
a=await ir('armas');ok(a.on=='armas'&&await p.evaluate(()=>!!document.querySelector('#eqs [data-b="armas.0.n"]')),'Armas: editor da arma (atributo, perícia, dano)');
a=await ir('itens');ok(a.on=='itens'&&/Nenhum item ainda/.test(a.txt),'Itens vazio mostra a mensagem');
a=await ir('cons');ok(a.on=='cons'&&/Poção/.test(await p.evaluate(()=>document.querySelector('#eqs .eqpane').innerHTML+[...document.querySelectorAll('#eqs input')].map(i=>i.value).join())),'Consumíveis lista a poção');
// 3) adicionar mantém a sub-aba e atualiza o contador
await p.click('#eqs [data-a=addi][data-l=cons]');await W(250);
a=await info();ok(a.on=='cons'&&a.cnt[4]=='2','adicionar consumível continua em Consumíveis e o contador vira 2');
await ir('armad');await p.click('#eqs [data-a=addq][data-l=armad]');await W(250);
a=await info();ok(a.on=='armad'&&a.cnt[0]=='3','adicionar armadura continua em Armaduras (contador 3)');
// 4) CA do topo acompanha o equipar/desequipar na sub-aba
const ca0=await p.evaluate(()=>calc(cc()).ca);
await p.click('#eqs .eqpane input[type=checkbox]');await W(250);
const ca1=await p.evaluate(()=>calc(cc()).ca);ok(ca1==ca0-10,'desmarcar a armadura equipada tira 10 da CA ('+ca0+' → '+ca1+')');
// 4b) bônus de Vida, Mana e Fé nas armaduras e acessórios
await ir('armad');
const bx=await p.evaluate(()=>[...document.querySelectorAll('#eqs .eqpane .eqr')[0].querySelectorAll('.eqbn input')].map(i=>i.dataset.b.split('.').pop()).join());
ok(bx=='ca,hp,mn,fe','cada armadura tem as caixas CA, Vida, Mana e Fé ('+bx+')');
const antes=await p.evaluate(()=>{const c=cc();c.armad[0].on=true;c.hp=null;c.mn=null;c.fe=null;save();render();const k=calc(c);return{hp:k.hpM,mn:k.mnM,fe:k.feM}});
const setBn=async(sel,v)=>{await p.fill(sel,String(v));await p.press(sel,'Tab');await W(250)};
await setBn('#eqs .eqpane .eqr[data-i="0"] [data-b$=".hp"]',20);
await setBn('#eqs .eqpane .eqr[data-i="0"] [data-b$=".mn"]',4);
await setBn('#eqs .eqpane .eqr[data-i="0"] [data-b$=".fe"]',2);
let d=await p.evaluate(()=>{const k=calc(cc());return{hp:k.hpM,mn:k.mnM,fe:k.feM,bar:document.querySelector('.bar .bl span').textContent,hint:document.querySelector('#eqs .eqpane').textContent}});
ok(d.hp==antes.hp+20&&d.mn==antes.mn+4&&d.fe==antes.fe+2,'armadura equipada soma Vida +20, Mana +4 e Fé +2 nos máximos ('+antes.hp+'→'+d.hp+', '+antes.mn+'→'+d.mn+', '+antes.fe+'→'+d.fe+')');
ok(d.bar.includes('/'+d.hp),'a barra de Vida do topo mostra o novo máximo ('+d.bar.trim()+')');
ok(/CA \+10 · Vida \+20 · Mana \+4 · Fé \+2/.test(d.hint),'o resumo da sub-aba lista os bônus equipados');
// armadura sem equipar não conta
await p.evaluate(()=>{const c=cc();c.armad[1].hp=50;save();render()});
d=await p.evaluate(()=>calc(cc()).hpM);ok(d==antes.hp+20,'armadura sem equipar não soma o bônus (+50 ignorado)');
// acessório equipado também soma; valor negativo reduz
await ir('acess');await setBn('#eqs .eqpane .eqr[data-i="0"] [data-b$=".hp"]',-5);
d=await p.evaluate(()=>calc(cc()).hpM);ok(d==antes.hp+15,'acessório equipado com Vida −5 reduz o máximo ('+d+')');
// desequipar corta o valor atual no novo máximo
await p.evaluate(()=>{const c=cc();c.hp=calc(c).hpM;save();render()});
await ir('armad');await p.click('#eqs .eqpane .eqr[data-i="0"] input[type=checkbox]');await W(250);
d=await p.evaluate(()=>({hp:cc().hp,max:calc(cc()).hpM}));ok(d.hp==d.max&&d.max==antes.hp-5,'desequipar corta a Vida atual no novo máximo ('+d.hp+'/'+d.max+')');
await p.click('#eqs .eqpane .eqr[data-i="0"] input[type=checkbox]');await W(250);
// relatório do recurso mostra o equipamento
await p.evaluate(()=>{ui.ed='hp';render()});await W(200);
const rl=await p.evaluate(()=>document.querySelector('.mod').textContent);
ok(/já inclui o equipamento/.test(rl)&&/\+15/.test(rl),'o relatório de Vida mostra "já inclui o equipamento +15"');
await p.evaluate(()=>{ui.ed=null;render()});
// exportação em texto
const tx=await p.evaluate(()=>{const c=cc();return typeof fichaTxt=='function'?fichaTxt(c):''});
if(tx)ok(/Placa de Aço.*Vida \+20, Mana \+4, Fé \+2/.test(tx),'a exportação em texto lista os bônus da armadura');
// 4c) layout das caixas
if(PR){await ir('armad');const e=await p.$('#eqs');await e.screenshot({path:PR+'/eq-bonus.png'})}
// 5) a escolha da sub-aba sobrevive a trocar de aba da ficha
await ir('armas');await p.click('.ftabs [data-t=geral]');await W(200);await p.click('.ftabs [data-t=eq]');await W(250);
a=await info();ok(a.on=='armas','voltando à aba Equipamentos reabre na última sub-aba usada');
// 6) outros tipos de ficha (pet) não quebram
const pt=await p.evaluate(()=>{const c=ncT('pet');S.chars.push(c);S.cur=c.id;ui.tab=null;render();return tabsFor(c).map(t=>t[0]).join()});
if(/eq/.test(pt)){await p.evaluate(()=>{ui.tab='eq';render()});await W(200);ok(!!(await p.$('#eqs .eqtabs')),'pet com aba de equipamentos também usa as sub-abas')}else ok(true,'pet não tem a aba Equipamentos ('+pt+')');
// 7) celular 390 e 360
await p.evaluate(()=>{const c=persList()[0];S.cur=c.id;ui.tab='eq';ui.eqt='armad';render()});
for(const w of [390,360]){await p.setViewportSize({width:w,height:800});await W(300);a=await info();
 const bn=await p.evaluate(()=>{const r=[...document.querySelectorAll('#eqs .eqpane .eqr')[0].querySelectorAll('.eqbn label')].map(l=>l.getBoundingClientRect());return{n:r.length,uma:new Set(r.map(x=>Math.round(x.top))).size==1,dentro:r.every(x=>x.right<=innerWidth)}});
 ok(bn.n==4&&bn.uma&&bn.dentro,'celular '+w+'px: as 4 caixas de bônus ficam numa linha dentro da tela');
 ok(a.linhas==1&&a.sw<=a.vw+1&&a.tl.every(Boolean),'celular '+w+'px: 5 sub-abas numa linha, sem estourar a tela e sem quebrar o nome ('+a.h.join('/')+' px de altura)');
 if(PR){const e=await p.$('#eqs');await e.screenshot({path:PR+'/eq-celular-'+w+'.png'})}}
ok(errs.length==0,'sem erros de JavaScript '+errs.join('; '));
await br.close();console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)})()

// Testa a CA editável no topo da ficha (e a remoção do cartão "Classe de Armadura" da aba Equipamentos).
const {chromium}=require('playwright');const path=require('path');const url=require('url');const fs=require('fs');
const URL=url.pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const W=ms=>new Promise(r=>setTimeout(r,ms));let falhas=0;
const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)falhas++};
const PR=process.env.PRINTS||'';if(PR)fs.mkdirSync(PR,{recursive:true});
(async()=>{const br=await chromium.launch();const errs=[];
const p=await br.newPage({viewport:{width:1000,height:800}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'#teste=ca');await W(500);
await p.evaluate(()=>{const c=persList()[0];c.nome='Mobios';S.cur=c.id;ui.view='';ui.tab='eq';render()});await W(300);
// 1) o cartão de CA sumiu da aba Equipamentos
const eq=await p.evaluate(()=>({secs:[...document.querySelectorAll('#eqs .sec')].map(s=>s.dataset.sec),txt:document.getElementById('eqs').textContent.includes('Classe de Armadura'),extra:!!document.querySelector('[data-b=caX]')}));
ok(eq.secs.join()=='armad,acess,armas,itens,cons'&&!eq.txt&&!eq.extra,'aba Equipamentos sem o cartão "Classe de Armadura" ('+eq.secs.join(', ')+')');
// 2) CA do topo é um campo editável com a explicação
const t=await p.evaluate(()=>{const i=document.querySelector('.ca input[data-a=caset]');return{ok:!!i,v:i&&i.value,ca:calc(cc()).ca,tip:i&&i.parentElement.title,cls:i&&i.className}});
ok(t.ok&&+t.v==t.ca,'a CA do topo é um campo com o valor calculado ('+t.v+')');
const bt=await p.evaluate(()=>({info:!!document.querySelector('.ca [data-a=cainfo]'),rs:(()=>{const r=document.querySelector('.ca [data-a=careset]');return r&&{dis:r.disabled,vis:getComputedStyle(r).visibility}})()}));
ok(bt.info&&bt.rs&&bt.rs.dis&&bt.rs.vis=='hidden','botão ⓘ aparece e o ↺ fica escondido enquanto não há ajuste');
if(PR){const e=await p.$('.cas');await e.screenshot({path:PR+'/ca-topo.png'})}
// 3) digitar uma CA nova
const dig=async v=>{await p.fill('.ca input[data-a=caset]',String(v));await p.press('.ca input[data-a=caset]','Tab');await W(250);return p.evaluate(()=>({ca:calc(cc()).ca,caX:cc().caX,shown:document.querySelector('.ca input[data-a=caset]').value}))};
const a0=await p.evaluate(()=>calc(cc()).ca);
const a=await dig(12);ok(a.ca==12&&a.shown=='12','digitar 12 deixa a CA em 12 ('+a.ca+', extra '+a.caX+')');
// 3b) restaurar volta ao valor calculado
const rs=await p.evaluate(()=>{const r=document.querySelector('.ca [data-a=careset]');return{dis:r.disabled,vis:getComputedStyle(r).visibility,tit:r.title}});
ok(!rs.dis&&rs.vis=='visible'&&/ajuste/.test(rs.tit),'depois de digitar o ↺ aparece ('+rs.tit+')');
await p.click('.ca [data-a=careset]');await W(250);
const rr=await p.evaluate(()=>({ca:calc(cc()).ca,shown:document.querySelector('.ca input[data-a=caset]').value,dis:document.querySelector('.ca [data-a=careset]').disabled}));
ok(rr.ca==a0&&rr.shown==String(a0)&&rr.dis,'↺ restaura a CA calculada ('+a0+') e se esconde de novo');
await dig(12);
// 3c) janela de info
await p.click('.ca [data-a=cainfo]');await W(250);
const inf=await p.evaluate(()=>{const m=document.querySelector('.mod');return m?{t:m.textContent,n:m.querySelectorAll('.carw').length,tot:m.querySelector('.carw.tot b').textContent}:null});
ok(inf&&/Raça/.test(inf.t)&&/Classe/.test(inf.t)&&/Ajuste manual/.test(inf.t)&&/Armadura/.test(inf.t)&&inf.tot=='12','a janela ⓘ mostra raça, classe, armaduras, ajuste manual e total 12');
if(PR){await p.screenshot({path:PR+'/ca-info.png'})}
await p.click('.mod [data-a=careset]');await W(250);
const inf2=await p.evaluate(()=>({m:!!document.querySelector('.mod'),tot:document.querySelector('.mod .carw.tot b').textContent,ca:calc(cc()).ca}));
ok(inf2.m&&inf2.ca==a0&&inf2.tot==String(a0)&&!/Ajuste manual/.test(await p.evaluate(()=>document.querySelector('.mod').textContent)),'restaurar de dentro da janela atualiza o total e some o ajuste');
await p.click('.mod [data-a=caix]:not(.mod)');await W(150);
ok(!(await p.$('.mod')),'o ✕ fecha a janela');
await p.click('.ca [data-a=cainfo]');await W(150);await p.mouse.click(5,5);await W(150);
ok(!(await p.$('.mod')),'tocar fora também fecha');
await dig(12);
// 4) continua somando equipamentos equipados
const b=await p.evaluate(()=>{const c=cc();c.armad=[{n:'Couraça',ca:2,on:true}];save();render();return calc(c).ca});
ok(b==14,'armadura equipada (+2) continua somando: 12 → '+b);
const b2=await dig(10);ok(b2.ca==10,'digitar 10 com a armadura equipada deixa o total em 10 (o extra se ajusta)');
await p.evaluate(()=>{const c=cc();c.armad[0].on=false;save();render()});await W(150);
ok(await p.evaluate(()=>calc(cc()).ca)==8,'tirando a armadura o total cai o que ela dava: 8');
// 5) limites
const z=await dig(0);ok(z.ca==0,'0 é aceito');
const n=await dig(-5);ok(n.ca==0&&n.shown=='0','valor negativo vira 0');
const e=await p.evaluate(()=>{const i=document.querySelector('.ca input[data-a=caset]');i.value='';i.dispatchEvent(new Event('change',{bubbles:true}));return{ca:calc(cc()).ca,shown:document.querySelector('.ca input[data-a=caset]').value}});
ok(e.ca==0&&e.shown=='0','campo vazio não muda a CA');
// 6) fichas antigas com a ordem guardada incluindo "ca"
const o=await p.evaluate(()=>{const c=cc();c.eqOrd=['ca','armas','armad','acess','itens','cons'];save();ui.tab='eq';render();return[...document.querySelectorAll('#eqs .sec')].map(s=>s.dataset.sec).join()});
ok(o=='armas,armad,acess,itens,cons','ordem antiga com "ca" continua funcionando ('+o+')');
// 7) pet e inimigo
for(const tp of ['pet','ini','npc']){const r=await p.evaluate(tp=>{const c=ncT(tp);c.nome='X';S.chars.push(c);S.cur=c.id;ui.tab='geral';render();const i=document.querySelector('.ca input[data-a=caset]');return{ok:!!i,v:i&&+i.value,ca:calc(c).ca}},tp);
 await p.fill('.ca input[data-a=caset]','15');await p.press('.ca input[data-a=caset]','Tab');await W(200);
 const ca=await p.evaluate(()=>calc(cc()).ca);ok(r.ok&&r.v==r.ca&&ca==15,tp+': CA do topo editável ('+r.ca+' → '+ca+')')}
// 7b) pet: restaurar volta à CA da ficha (não zera a base)
const pr=await p.evaluate(()=>{const c=ncT('pet');c.nome='P';S.chars.push(c);S.cur=c.id;ui.tab='geral';render();return{base:calc(c).ca,caX:c.caX}});
await p.fill('.ca input[data-a=caset]','20');await p.press('.ca input[data-a=caset]','Tab');await W(200);
const pr2=await p.evaluate(()=>({ca:calc(cc()).ca,caX:cc().caX,caM:cc().caM}));
await p.click('.ca [data-a=careset]');await W(200);
const pr3=await p.evaluate(()=>({ca:calc(cc()).ca,caX:cc().caX}));
ok(pr2.ca==20&&pr2.caX==pr.caX&&pr3.ca==pr.base&&pr3.caX==pr.caX,'pet: digitar 20 e restaurar volta à CA da ficha ('+pr.base+' → 20 → '+pr3.ca+')');
// 7c) jogador na sala: a gaveta da própria ficha também tem ⓘ e ↺
await p.evaluate(async()=>{ui.view='sala';ui.sr='m';ui.sf=ui.sf||{};ui.sf.nome='Mestre';await criarSala();stopRoom();const code=R.code;const c=persList()[0];S.cur=c.id;
 R=null;ui.sf={nome:'Ana',cod:code,char:c.id};ui.sr='p';await entrarSala();ui.drw=true;render()});await W(500);
const gv=await p.evaluate(()=>({ib:!!document.querySelector('#drw .ca [data-a=cainfo]')}));
if(gv.ib){await p.fill('#drw .ca input[data-a=caset]','11');await p.press('#drw .ca input[data-a=caset]','Tab');await W(250);
 await p.click('#drw .ca [data-a=cainfo]');await W(250);
 const gm=await p.evaluate(()=>{const m=document.querySelector('.mod');return m&&m.textContent.includes('De onde vem a CA')&&m.querySelector('.carw.tot b').textContent});
 ok(gm=='11','gaveta do jogador: ⓘ abre a janela com o total 11 ('+gm+')');
 await p.click('.mod [data-a=careset]');await W(250);await p.click('.mod button[data-a=caix]');await W(200);
 ok(await p.evaluate(()=>!document.querySelector('.mod')&&calc(persList()[0]).caB==calc(persList()[0]).ca),'gaveta do jogador: ↺ restaura e a janela fecha');
}else ok(false,'a gaveta do jogador deveria ter o botão ⓘ');
// 8) celular
await p.setViewportSize({width:390,height:800});await W(300);
const m=await p.evaluate(()=>{const i=document.querySelector('.ca input[data-a=caset]').getBoundingClientRect();return{w:document.documentElement.scrollWidth,vw:innerWidth,iw:Math.round(i.width)}});
ok(m.w<=m.vw+1&&m.iw>=40,'no celular o campo cabe e não estoura a tela ('+m.iw+' px)');
if(PR){await p.evaluate(()=>{const c=persList()[0];S.cur=c.id;ui.tab='eq';render()});await W(200);await p.screenshot({path:PR+'/ca-celular.png'})}
ok(errs.length==0,'sem erros de JavaScript '+errs.join('; '));
await br.close();console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)})()

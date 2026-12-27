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
ok(/Raça/.test(t.tip)&&/Equipado/.test(t.tip)&&/Extra/.test(t.tip),'passar o mouse explica de onde vem a CA');
if(PR){const e=await p.$('.cas');await e.screenshot({path:PR+'/ca-topo.png'})}
// 3) digitar uma CA nova
const dig=async v=>{await p.fill('.ca input[data-a=caset]',String(v));await p.press('.ca input[data-a=caset]','Tab');await W(250);return p.evaluate(()=>({ca:calc(cc()).ca,caX:cc().caX,shown:document.querySelector('.ca input[data-a=caset]').value}))};
const a=await dig(12);ok(a.ca==12&&a.shown=='12','digitar 12 deixa a CA em 12 ('+a.ca+', extra '+a.caX+')');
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
// 8) celular
await p.setViewportSize({width:390,height:800});await W(300);
const m=await p.evaluate(()=>{const i=document.querySelector('.ca input[data-a=caset]').getBoundingClientRect();return{w:document.documentElement.scrollWidth,vw:innerWidth,iw:Math.round(i.width)}});
ok(m.w<=m.vw+1&&m.iw>=40,'no celular o campo cabe e não estoura a tela ('+m.iw+' px)');
if(PR){await p.evaluate(()=>{const c=persList()[0];S.cur=c.id;ui.tab='eq';render()});await W(200);await p.screenshot({path:PR+'/ca-celular.png'})}
ok(errs.length==0,'sem erros de JavaScript '+errs.join('; '));
await br.close();console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)})()

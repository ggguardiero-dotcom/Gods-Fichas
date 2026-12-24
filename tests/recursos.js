// Testes de recursos do site: imagens, livro, mapa, novidades, menu e carregamento sem erros.
const {chromium}=require('playwright');const path=require('path');const url=require('url');
const URL=url.pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const W=ms=>new Promise(r=>setTimeout(r,ms));let falhas=0;
const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)falhas++};
(async()=>{const br=await chromium.launch();const errs=[],falhaReq=[];
const p=await br.newPage({viewport:{width:1100,height:800}});
p.on('pageerror',e=>errs.push(e.message));p.on('requestfailed',r=>falhaReq.push(r.url()));
p.on('response',r=>{if(r.status()>=400)falhaReq.push(r.url())});
const carregou=async sel=>{for(let k=0;k<30;k++){const r=await p.evaluate(sel=>[...document.querySelectorAll(sel)].map(i=>i.complete&&i.naturalWidth>0),sel);if(r.length&&!r.includes(false))return r;await W(100)}return p.evaluate(sel=>[...document.querySelectorAll(sel)].map(i=>i.complete&&i.naturalWidth>0),sel)};
await p.goto(URL+'#teste=rec');await W(500);
ok(await p.evaluate(()=>typeof render=='function'&&typeof act=='function'),'scripts carregaram (render/act existem)');
// Livro: 12 abas em grade
await p.evaluate(()=>{ui.view='livro';ui.lv='deuses';render()});await W(500);
const g=await p.evaluate(()=>{const b=[...document.querySelectorAll('#lv .lvn button')];return{n:b.length,linhas:new Set(b.map(x=>Math.round(x.getBoundingClientRect().top))).size}});
ok(g.n==12&&g.linhas==2,'livro: 12 abas em 2 linhas no computador');
// imagens dos deuses (janela de leitura na ficha)
await p.evaluate(()=>{ui.view='';render()});await W(200);
const deuses=await p.evaluate(()=>Object.keys(GIMG));
let semImg=0;for(const d of deuses){await p.evaluate(d=>{ui.gd=d;render()},d);const r=await carregou('.gimg');;if(!r.length||r.includes(false))semImg++}
ok(deuses.length==13&&semImg==0,'13 deuses com imagens carregadas ('+deuses.length+')');
await p.evaluate(()=>{ui.gd=null;render()});
// imagens das raças
const racas=await p.evaluate(()=>Object.keys(RIMG));let semR=0;
for(const r of racas){const nome=await p.evaluate(r=>{ui.rrd=r;render();return r},r);const x=await carregou('.gpair .gimg');;if(x.length!=2||x.includes(false))semR++}
ok(racas.length==8&&semR==0,'8 raças com 2 imagens cada');
await p.evaluate(()=>{ui.rrd=null;ui.view='';render()});await W(200);
// mapa com zoom
await p.evaluate(()=>{ui.view='livro';ui.lv='regioes';render()});await W(300);
const bt=await p.evaluate(()=>{const b=document.createElement('button');b.dataset.a='lvz';document.body.appendChild(b);b.click();b.remove();return !!document.getElementById('lvz')});await W(400);
ok(bt,'mapa de Esperia abre ampliado');
const t0=await p.evaluate(()=>document.querySelector('#lvz img').style.transform);
await p.mouse.move(500,400);await p.mouse.wheel(0,-300);await W(100);
const t1=await p.evaluate(()=>document.querySelector('#lvz img').style.transform);ok(t0!==t1,'scroll do mouse dá zoom no mapa');
await p.mouse.down({button:'right'});await p.mouse.move(580,470,{steps:4});await p.mouse.up({button:'right'});await W(100);
const t2=await p.evaluate(()=>document.querySelector('#lvz img').style.transform);ok(t2!==t1,'botão direito arrasta o mapa');
await p.keyboard.press('Escape');await W(100);ok(!await p.$('#lvz'),'Esc fecha o mapa');
// novidades e ordem do menu
await p.evaluate(()=>{ui.view='';render()});await W(200);
await p.click('.top button');await W(300);
const ordem=await p.evaluate(()=>[...document.querySelectorAll('.sbc b')].map(b=>b.textContent.replace(/^\S+\s/,'')));
ok(JSON.stringify(ordem)==JSON.stringify(['Fichas','Sala','Arquivos de Cronus','Novidades']),'menu: Fichas, Sala, Arquivos de Cronus, Novidades ('+ordem.join(', ')+')');
await p.click('[data-a=clg]');await W(300);
ok(await p.evaluate(()=>document.querySelectorAll('#clg li').length)==10,'novidades lista 10 atualizações');
await p.click('#clg button[data-a=chx]');await W(150);ok(!await p.$('#clg'),'novidades fecha');
ok(falhaReq.length==0,'nenhum arquivo falhou ao carregar'+(falhaReq.length?': '+falhaReq.slice(0,3).join(' '):''));
ok(errs.length==0,'sem erros de JavaScript '+errs.join('; '));
await br.close();console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)})()

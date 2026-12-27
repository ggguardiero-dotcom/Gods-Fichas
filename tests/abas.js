// Testa as abas da ficha: grade alinhada (botões de mesma largura), sem rolagem lateral, em vários tamanhos de tela.
const {chromium}=require('playwright');const path=require('path');const url=require('url');const fs=require('fs');
const URL=url.pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const W=ms=>new Promise(r=>setTimeout(r,ms));let falhas=0;
const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)falhas++};
const PR=process.env.PRINTS||'';if(PR)fs.mkdirSync(PR,{recursive:true});
(async()=>{const br=await chromium.launch();const errs=[];
const p=await br.newPage({viewport:{width:1000,height:700}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'#teste=abas');await W(500);
await p.evaluate(()=>{const c=persList()[0];c.nome='Mobios';S.cur=c.id;ui.view='';ui.tab='eq';render()});await W(300);
const med=()=>p.evaluate(()=>{const bs=[...document.querySelectorAll('.ftabs:not(.eqtabs) button')].map(b=>b.getBoundingClientRect()),t=document.querySelector('.ftabs:not(.eqtabs)'),tr=t.getBoundingClientRect();
 const linhas=[...new Set(bs.map(b=>Math.round(b.top)))];return{n:bs.length,w:bs.map(b=>Math.round(b.width)),linhas:linhas.length,alt:[...new Set(bs.map(b=>Math.round(b.height)))],dentro:bs.every(b=>b.left>=tr.left-1&&b.right<=tr.right+1),scroll:t.scrollWidth<=t.clientWidth+1,pag:document.documentElement.scrollWidth<=innerWidth+1,cortado:[...document.querySelectorAll('.ftabs:not(.eqtabs) .tl')].filter(e=>e.scrollWidth>e.clientWidth+1).length,on:document.querySelectorAll('.ftabs:not(.eqtabs) button.on').length}});
const shot=async n=>{if(PR){const e=await p.$('.ftabs:not(.eqtabs)');await e.screenshot({path:PR+'/'+n+'.png'})}};
// computador
let m=await med();
ok(m.n==7&&m.linhas==1&&new Set(m.w).size<=2&&Math.max(...m.w)-Math.min(...m.w)<=1,'computador: 7 abas numa linha, todas da mesma largura ('+m.w[0]+' px)');
ok(m.dentro&&m.scroll&&m.cortado==0&&m.on==1,'sem rolagem lateral, sem texto cortado e com uma aba marcada');await shot('abas-computador');
// tablet
await p.setViewportSize({width:700,height:800});await W(300);m=await med();
ok(m.linhas==2&&Math.max(...m.w)-Math.min(...m.w)<=1&&m.dentro&&m.cortado==0,'tablet: 4 colunas em 2 linhas, mesma largura ('+m.w[0]+' px)');await shot('abas-tablet');
// celular
await p.setViewportSize({width:390,height:800});await W(300);m=await med();
ok(m.linhas==2&&Math.max(...m.w)-Math.min(...m.w)<=1&&m.dentro&&m.pag&&m.cortado==0,'celular: 4 colunas em 2 linhas, sem estourar a tela ('+m.w[0]+' px)');
ok(m.alt.length<=2&&Math.max(...m.alt)<=64,'botões baixos o bastante para não ocupar a tela ('+m.alt.join('/')+' px)');await shot('abas-celular');
// outros tipos de ficha (4 abas)
const o=await p.evaluate(()=>{const c=ncT('pet');c.nome='Lobo';S.chars.push(c);S.cur=c.id;ui.tab='geral';render();const bs=[...document.querySelectorAll('.ftabs:not(.eqtabs) button')].map(b=>Math.round(b.getBoundingClientRect().width));return{n:bs.length,w:bs}});
ok(o.n==4&&Math.max(...o.w)-Math.min(...o.w)<=1,'ficha de pet: 4 abas, mesma largura');
const o2=await p.evaluate(()=>{const c=ncT('ini');c.nome='Orc';S.chars.push(c);S.cur=c.id;ui.tab='geral';render();const bs=[...document.querySelectorAll('.ftabs:not(.eqtabs) .tl')];return{n:bs.length,corta:bs.filter(e=>e.scrollWidth>e.clientWidth+1).length,t:bs.map(e=>e.textContent)}});
ok(o2.n==4&&o2.corta==0,'ficha de inimigo: nome longo "'+o2.t[2]+'" cabe no celular');await shot('abas-inimigo-celular');
// clicar troca de aba
await p.setViewportSize({width:1000,height:700});await W(200);
const cl=await p.evaluate(()=>{const c=persList()[0];S.cur=c.id;ui.tab='geral';render();document.querySelector('.ftabs button[data-t=hab]').click();return ui.tab});
ok(cl=='hab','clicar numa aba troca para ela (também clicando no ícone ou no texto)');
const cl2=await p.evaluate(()=>{document.querySelector('.ftabs button[data-t=atr] .tl').click();return ui.tab});
ok(cl2=='atr','clique no texto da aba também funciona');
ok(errs.length==0,'sem erros de JavaScript '+errs.join('; '));
await br.close();console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)})()

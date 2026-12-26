// Testa o botão "Usar" das habilidades: gasta o custo e já lança o dado configurado (dado + atributo + perícia).
const {chromium}=require('playwright');const path=require('path');const url=require('url');
const URL=url.pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const W=ms=>new Promise(r=>setTimeout(r,ms));let falhas=0;
const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)falhas++};
(async()=>{const br=await chromium.launch();const errs=[];
const p=await br.newPage({viewport:{width:900,height:900}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'#teste=usar');await W(500);
await p.evaluate(()=>{const c=nc('pers');c.nome='Maga';c.nivel=5;S.chars=[c];S.cur=c.id;
 const at=A[0][0],sk=skl(c)[0];
 c.mn=calc(c).mnM;c.hab=[
  {t:'Arcana',n:'Bola de Fogo',e:'Fogo',lim:30,b:{[Object.keys(COST.A)[0]]:4},d:'',ef:'',o:0,dk:'d',dm:'2d6+3',da:at,dp:sk},
  {t:'Arcana',n:'Luz',e:'Fogo',lim:30,b:{[Object.keys(COST.A)[0]]:4},d:'',ef:'',o:0},
  {t:'Arcana',n:'Cura Cara',e:'Água',lim:30,b:{[Object.keys(COST.A)[0]]:4},d:'',ef:'',o:0,dk:'c',dm:'1d8'}];
 ui.view='';ui.tab='hab';ui.rlog=[];render()});await W(300);
const lbl=await p.evaluate(()=>[0,1,2].map(i=>{ui.hi=i;render();return document.querySelector('[data-a=usar]').textContent.trim()}));
ok(/\+ 🎲/.test(lbl[0])&&!/🎲/.test(lbl[1])&&/\+ 🎲/.test(lbl[2]),'botão mostra "+ 🎲" só nas habilidades com rolagem configurada ('+lbl.join(' | ')+')');
// 1) habilidade com rolagem: gasta e lança
const r1=await p.evaluate(async()=>{const c=cc();const antes=c.mn;const nl=(window.RL=[]);const o=window.logRoll;window.logRoll=function(x){nl.push(x);return o.apply(this,arguments)};
 ui.hi=0;render();document.querySelector('[data-a=usar][data-i="0"]').click();await new Promise(r=>setTimeout(r,200));window.logRoll=o;
 const h=document.getElementById('res').innerHTML;return{antes,depois:cc().mn,html:h,rolls:nl.map(x=>({k:x.k,y:x.y,f:x.f,an:x.an,sk:x.sk,t:x.t}))}});
ok(r1.depois<r1.antes,'gastou Mana ('+r1.antes+' → '+r1.depois+')');
ok(/usada: −/.test(r1.html)&&/🎲/.test(r1.html)&&/class="big"/.test(r1.html),'resultado mostra o uso e a rolagem juntos');
ok(!/Dano|2d6/.test(r1.html.split('<br>').slice(1).join('<br>')),'ao usar, a rolagem mostra só o nome da habilidade (sem "Dano" nem a fórmula)');
ok(r1.rolls.length==1&&r1.rolls[0].k=='h'&&!r1.rolls[0].y&&!r1.rolls[0].f&&!!r1.rolls[0].an&&!!r1.rolls[0].sk,'rolagem registrada sem tipo/fórmula, com atributo ('+r1.rolls[0].an+') e perícia ('+r1.rolls[0].sk+')');
// 2) sem rolagem configurada: só gasta
const r2=await p.evaluate(async()=>{const antes=cc().mn;const nl=[];const o=window.logRoll;window.logRoll=function(x){nl.push(x);return o.apply(this,arguments)};
 ui.hi=1;render();document.querySelector('[data-a=usar][data-i="1"]').click();await new Promise(r=>setTimeout(r,200));window.logRoll=o;return{antes,depois:cc().mn,rolls:nl.length,html:document.getElementById('res').innerHTML}});
ok(r2.depois<r2.antes&&r2.rolls==0&&!/class="big"/.test(r2.html),'habilidade sem rolagem configurada: só gasta o custo, não lança dado');
// 3) Mana insuficiente: não gasta e não lança
const r3=await p.evaluate(async()=>{cc().mn=0;render();const nl=[];const o=window.logRoll;window.logRoll=function(x){nl.push(x);return o.apply(this,arguments)};
 ui.hi=0;render();document.querySelector('[data-a=usar][data-i="0"]').click();await new Promise(r=>setTimeout(r,200));window.logRoll=o;return{mn:cc().mn,rolls:nl.length,html:document.getElementById('res').innerHTML}});
ok(r3.mn==0&&r3.rolls==0&&/insuficiente/.test(r3.html),'Mana insuficiente: avisa, não gasta e não lança dado');
// 4) botão 🎲 separado continua funcionando (re-rolar)
const r4=await p.evaluate(async()=>{const m0=cc().mn=calc(cc()).mnM;ui.hi=0;render();const b=document.querySelector('[data-a=rollh][data-i="0"]');if(!b)return{existe:false};b.click();await new Promise(r=>setTimeout(r,150));return{existe:true,html:document.getElementById('res').innerHTML,mn:cc().mn,m0}});
ok(r4.existe&&/class="big"/.test(r4.html)&&/Dano/.test(r4.html)&&/2d6\+3/.test(r4.html)&&r4.mn==r4.m0,'botão 🎲 Dano separado continua mostrando "Dano" e a fórmula, sem gastar Mana');
// 5) Milagre gasta Fé e rola
const r5=await p.evaluate(async()=>{const c=cc();c.hab.push({t:'Milagre',n:'Bênção',e:'Fogo',lim:30,b:{[Object.keys(COST.A)[0]]:2},d:'',ef:'',o:0,dk:'b',dm:'1d6'});c.fe=3;const i=c.hab.length-1;ui.hi=i;render();document.querySelector('[data-a=usar][data-i="'+i+'"]').click();await new Promise(r=>setTimeout(r,200));return{fe:cc().fe,html:document.getElementById('res').innerHTML}});
ok(r5.fe==2&&/Fé/.test(r5.html)&&/class="big"/.test(r5.html),'Milagre: gasta 1 Fé e lança a rolagem');
// 6) linha no chat/histórico de dados: usar não mostra "Efeito"/"Dano"; o botão do efeito mostra
const ln=await p.evaluate(()=>{const base={k:'h',l:'Maga · Bola de Fogo',dd:[3,4],fl:3,an:'Força',av:5,sk:'Atletismo',sv:2,t:17,n:'Ana',m:0};const strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
 return{usar:strip(rollLine({...base,y:'',f:''},true)),usarOculto:strip(rollLine({...base,y:'',f:'',m:1,rv:0},false)),efeito:strip(rollLine({...base,y:'d',f:'2d6+3'},true))}});
ok(!/Efeito|Dano|2d6|undefined/.test(ln.usar)&&/Bola de Fogo/.test(ln.usar),'histórico de dados: rolagem do Usar mostra só o nome ('+ln.usar.trim()+')');
ok(!/Efeito|undefined/.test(ln.usarOculto),'histórico (versão oculta aos jogadores) também sem "Efeito"');
ok(/Dano/.test(ln.efeito)&&/2d6\+3/.test(ln.efeito),'histórico: rolagem do botão do efeito continua com tipo e fórmula');
ok(errs.length==0,'sem erros de JavaScript '+errs.join('; '));
await br.close();console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)})()

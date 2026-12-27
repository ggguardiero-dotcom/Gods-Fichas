// Testa o dado 3D para rolagens de vários dados (cura/dano/barreira das habilidades e dano das armas) e o som/imagem do 🎲 Dado da arma.
const {chromium}=require('playwright');const path=require('path');const url=require('url');
const URL=url.pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const W=ms=>new Promise(r=>setTimeout(r,ms));let falhas=0;
const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)falhas++};
(async()=>{const br=await chromium.launch();const errs=[];
const p=await br.newPage({viewport:{width:1200,height:800}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'#teste=dadosoma');await W(500);
await p.evaluate(()=>{const c=persList()[0];c.nome='Pejo';c.nivel=5;S.cur=c.id;const k=calc(c),sk=skl(c).find(s=>k.lv(s)>0)||skl(c)[0];window.SK0=sk;
 c.hab=[{t:'Milagre',n:'Mão Ganaciosa',e:'',lim:30,b:{},d:'',ef:'',o:0,dk:'u',da:'fe',dp:sk},{t:'Milagre',n:'Mão Benevolente',e:'',lim:30,b:{},d:'',ef:'',o:0,dk:'c',dm:'2d6',da:'for',dp:sk}];
 c.armas=[{n:'Alabarda',d:'1d10+2',da:'for',dp:sk,img:'',x:''}];ui.view='';ui.tab='hab';ui.adv=0;c.mb=0;c.md=0;save();render();
 window.LG=[];window.logRoll=o=>window.LG.push(o)});await W(300);
const cap=()=>p.evaluate(()=>{window.DC=[];window.dieRoll=o=>window.DC.push(o)});
// 1) cura 2d6 da habilidade (a segunda): dado animado com os dados somados
await cap();
const a=await p.evaluate(()=>{const c=cc();rollHab(c,1);const o=window.DC[0],x=window.LG[window.LG.length-1];return{n:window.DC.length,o,x}});
ok(a.n==1&&a.o&&a.o.sum==1&&a.o.d.length==2&&a.o.f==6,'cura 2d6 anima 2 dados de 6 faces ('+JSON.stringify(a.o&&a.o.d)+')');
ok(a.o&&a.o.v==a.o.d[0]+a.o.d[1]&&a.o.t==a.x.t&&a.o.pt.length>=2,'mostra a soma dos dados e depois soma atributo e perícia até o total '+a.x.t+' ('+(a.o&&a.o.pt.map(x=>x[0]+(x[1]>0?'+':'')+x[1]).join(', '))+')');
ok(a.x.k=='h'&&a.x.fc==6&&a.x.dd.length==2,'o registro da sala leva as faces do dado (fc=6) para os outros verem');
// 2) a primeira (teste d50) continua animando o d50
await cap();
const b=await p.evaluate(()=>{rollHab(cc(),0);const o=window.DC[0];return{n:window.DC.length,sum:o&&o.sum,v:o&&o.v}});
ok(b.n==1&&!b.sum&&b.v>=1&&b.v<=50,'habilidade de teste continua animando o d50');
// 3) dano da arma: dados animados
await cap();
const w=await p.evaluate(()=>{const c=cc();rollDmg(c.armas[0],c);const o=window.DC[0],x=window.LG[window.LG.length-1];return{n:window.DC.length,o,x}});
ok(w.n==1&&w.o.sum==1&&w.o.d.length==1&&w.o.f==10&&w.o.t==w.x.t,'dano da arma 1d10+2 anima o dado de 10 faces e termina no total '+w.x.t);
ok(w.o.pt.some(x=>x[0]=='Fixo'&&x[1]==2)&&w.o.pt.some(x=>x[0]=='Força'),'o +2 fixo e o atributo aparecem somando ('+w.o.pt.map(x=>x[0]+x[1]).join(', ')+')');
// 4) vantagem: anima o resultado escolhido
await cap();
const v=await p.evaluate(()=>{ui.adv=1;rollHab(cc(),1);ui.adv=0;const o=window.DC[0],x=window.LG[window.LG.length-1];return{ok:o.t==x.t&&o.d.length==2}});
ok(v.ok,'com vantagem anima a rolagem que valeu');
// 5) rolagens dos outros jogadores (histórico da sala)
await cap();
const s=await p.evaluate(()=>{R={code:'X',role:'p',pid:'eu',dseen:new Set(),name:'Ana'};window.myPid=()=>'eu';const r=[{id:'a1',k:'h',p:'outro',n:'Ana',cn:'Pejo',l:'Pejo · Mão Benevolente',dd:[2,1],fc:6,fl:0,an:'Fé',av:16,sk:'Milagres',sv:6,mv:0,t:25,ts:Date.now(),m:0,rv:1},{id:'a2',k:'h',p:'eu',n:'Ana',l:'minha',dd:[3],fc:6,t:9,ts:Date.now(),rv:1},{id:'a3',k:'d',p:'outro',n:'Ana',l:'Alabarda',dd:[7],fc:10,fl:2,an:'Força',av:3,sk:'',sv:0,mv:0,t:12,ts:Date.now(),rv:1}];
 dieScan(r,true);const p1=window.DC.length;dieScan(r.map(x=>({...x,id:x.id+'b'})),false);const o=window.DC;R=null;return{p1,n:o.length,t:o.map(x=>x.t),who:o[0]&&o[0].who,sum:o.every(x=>x.sum==1)}});
ok(s.p1==0,'na primeira leitura do histórico nada é animado');
ok(s.n==2&&s.t.join()=='25,12'&&s.sum&&s.who=='Pejo','rolagens de dano/cura dos outros viram dado animado para todos (a minha não repete): '+s.t.join(', '));
// 6) arma: imagem e som no 🎲 Dado; o 💥 Dano que vem depois não repete
const f=await p.evaluate(()=>{window.FX=0;window.habFx=()=>{window.FX++};const c=cc(),w=c.armas[0],r=[];window.dieRoll=()=>{};
 rollAtq(w,c);r.push(window.FX);rollDmg(w,c);r.push(window.FX);rollDmg(w,c);r.push(window.FX);rollAtq(w,c);r.push(window.FX);rollAtq(w,c);r.push(window.FX);rollDmg(w,c);r.push(window.FX);return r});
ok(f.join()=='1,1,2,3,4,4','🎲 Dado toca imagem/som; o 💥 Dano logo depois não repete; um novo Dano sozinho toca ('+f.join(',')+')');
// 7) o dado de verdade desenha sem erro e termina no total
await p.evaluate(()=>{delete window.dieRoll;window.DC=null;location.hash});
await p.reload();await W(500);
await p.evaluate(()=>{const c=persList()[0];c.nome='Pejo';c.nivel=5;S.cur=c.id;const k=calc(c),sk=skl(c).find(s=>k.lv(s)>0)||skl(c)[0];c.hab=[{t:'Milagre',n:'Cura',e:'',lim:30,b:{},d:'',ef:'',o:0,dk:'c',dm:'2d6',da:'for',dp:sk}];ui.view='';ui.tab='hab';c.mb=0;c.md=0;render();window.TT=0;rollHab(c,0);window.TT=calc(c)});await W(900);
const d1=await p.evaluate(()=>{const o=document.getElementById('dieov');return o?{cv:!!o.querySelector('canvas'),w:o.querySelector('canvas').width}:null});
ok(d1&&d1.cv&&d1.w>250,'o overlay do dado aparece com os 2 dados desenhados');
const d2=await p.evaluate(async()=>{let last=null;const t=(document.getElementById('res').textContent.match(/= (\d+)/)||[])[1];for(let i=0;i<70;i++){const o=document.getElementById('dieov');if(o){const lb=o.querySelector('.dlb').textContent;if(/total/.test(lb))last={dv:o.querySelector('.dv').textContent,lb,who:o.querySelector('.dwho').textContent,sb:o.querySelector('.dsb').textContent,ps:o.querySelectorAll('.dp').length}}else if(last)break;await new Promise(r=>setTimeout(r,150))}return{ov:last,t}});
ok(d2.ov&&d2.ov.dv==d2.t&&d2.ov.ps>=2&&/Pejo/.test(d2.ov.who),'o dado termina mostrando o total '+d2.t+' depois de somar '+(d2.ov&&d2.ov.ps)+' partes ('+(d2.ov&&d2.ov.sb)+')');
ok(errs.length==0,'sem erros de JavaScript '+errs.join('; '));
await br.close();console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)})()

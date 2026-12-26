const {chromium}=require('playwright');(async()=>{const br=await chromium.launch();let bad=0;const ok=(n,c)=>{if(!c)bad++;console.log((c?'✅':'❌')+' '+n)};const W=ms=>new Promise(r=>setTimeout(r,ms));
const p=await br.newPage({viewport:{width:1100,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(''+require('url').pathToFileURL(require('path').resolve(__dirname,'../index.html')).href+'#teste=rnd');await W(300);
const inv=await p.evaluate(()=>{let r={n:0,bad:[]};for(const t of ['Arcana','Tolki'])for(const K of [3,5,7,12])for(let i=0;i<60;i++){const pl=rndPlan(t,K);const sub=Object.entries(pl.b).map(([n,q])=>q*pl.all.find(x=>x.n==n).co).sort((a,b)=>b-a);r.n++;if(pl.seq.length!=K)r.bad.push('K');if(pl.used>30)r.bad.push('used');if(sub[0]>pl.used/2)r.bad.push('half');if(sub.length>1&&sub[0]==sub[1])r.bad.push('tie')}r.bad=[...new Set(r.bad)];return r});
ok('planos válidos ('+inv.n+')',!inv.bad.length);
const open=async()=>{await p.evaluate(()=>{ui.menu=true;ui.nm=true;render()});await p.evaluate(()=>document.querySelector('[data-a="rndopen"]').click());await W(120)};
const waitFim=async()=>{for(let j=0;j<120&&await p.evaluate(()=>R2.ph!='fim');j++){await p.evaluate(()=>{R2.skip=1});await W(200)}};
await open();
ok('1ª tela pergunta o que sortear (5 opções marcadas)',await p.evaluate(()=>/O que você quer sortear/.test(document.getElementById('rnd').textContent)&&document.querySelectorAll('[data-r="sel"]').length==5&&Object.values(R2.sel).every(x=>x)));
await p.evaluate(()=>{document.querySelector('[data-r="cfg"][data-f="nH"][data-d="1"]').click()});await W(60);
for(let i=0;i<2;i++){await p.evaluate(()=>document.querySelector('[data-r="cfg"][data-f="nE"][data-d="-1"]').click());await W(50)}
ok('2 habilidades, 5 efeitos',await p.evaluate(()=>R2.cfg.nH==2&&R2.cfg.nE==5));
await p.evaluate(()=>document.querySelector('[data-r="go"]').click());await W(300);
ok('foi direto para as roletas',await p.evaluate(()=>R2.ph=='auto'&&!!document.getElementById('rcv')));
await p.screenshot({path:require('os').tmpdir()+'/rnd_auto.png'});
await waitFim();ok('terminou sozinho no resultado',await p.evaluate(()=>R2.ph=='fim'));
await p.evaluate(()=>document.querySelector('[data-r="fin"]').click());await W(250);
let c=await p.evaluate(()=>{const c=cc();return{r:c.raca,cl:c.classe,d:c.deus,o:c.ocup,h:c.hab.map(h=>({n:h.n,k:Object.values(h.b).reduce((a,b)=>a+b,0),pc:pcOf(h)}))}});console.log(JSON.stringify(c));
ok('ficha: tudo sorteado + 2 habilidades de 5 efeitos',c.r&&c.cl&&c.d&&c.o&&c.h.length==2&&c.h.every(h=>h.k==5&&h.pc<=30));
// parcial: só sortear classe e habilidades; raça/deus/ocup escolhidos à mão
await open();
await p.evaluate(()=>{for(const k of ['raca','deus','ocup'])document.querySelector('[data-r="sel"][data-k="'+k+'"]').click()});await W(60);
await p.evaluate(()=>document.querySelector('[data-r="go"]').click());await W(150);
ok('desmarcados viram escolha manual (3)',await p.evaluate(()=>R2.ph=='manual'&&R2.man.join()=='raca,deus,ocup'));
await p.evaluate(()=>document.querySelector('[data-r="set"][data-v="Oni"]').click());await W(80);
await p.evaluate(()=>document.querySelector('[data-r="set"][data-v="Cronus"]').click());await W(80);
await p.evaluate(()=>document.querySelector('[data-r="set"][data-v=""]').click());await W(250);
ok('depois das escolhas as roletas rodam',await p.evaluate(()=>R2.ph=='auto'));
await waitFim();await p.evaluate(()=>document.querySelector('[data-r="fin"]').click());await W(250);
c=await p.evaluate(()=>{const c=cc();return{r:c.raca,cl:c.classe,d:c.deus,o:c.ocup,h:c.hab.length}});
ok('Oni + Cronus escolhidos, ocupação em branco, classe sorteada, 1 habilidade',c.r=='Oni'&&c.d=='Cronus'&&!c.o&&!!c.cl&&c.h==1);
// nada marcado e habilidades desmarcadas: só manual
await open();await p.evaluate(()=>document.querySelector('[data-r="none"]').click());await W(50);
ok('sem habilidades marcadas esconde quantidades',await p.evaluate(()=>!document.querySelector('[data-r="cfg"]')));
await p.evaluate(()=>document.querySelector('[data-r="go"]').click());await W(100);
for(const v of ['Humano','Vanguarda','Dura','Ferreiro']){await p.evaluate(v=>document.querySelector('[data-r="set"][data-v="'+v+'"]').click(),v);await W(80)}
ok('tudo manual vai ao resultado',await p.evaluate(()=>R2.ph=='fim'));
await p.evaluate(()=>document.querySelector('[data-r="fin"]').click());await W(250);
ok('ficha manual sem habilidades',await p.evaluate(()=>{const c=cc();return c.raca=='Humano'&&c.classe=='Vanguarda'&&c.deus=='Dura'&&c.ocup=='Ferreiro'&&c.hab.length==0}));
ok('sem erros JS '+errs.join('|'),!errs.length);console.log(bad?'FALHAS '+bad:'TUDO OK');await br.close()})();

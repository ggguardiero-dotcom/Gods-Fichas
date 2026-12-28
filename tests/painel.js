// Testa o painel "Meu personagem" do jogador na sala: estatísticas, rolagem com atributo+perícia e habilidades.
const {chromium}=require('playwright');const path=require('path');const url=require('url');
const URL=url.pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const W=ms=>new Promise(r=>setTimeout(r,ms));let falhas=0;
const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)falhas++};
(async()=>{const br=await chromium.launch();const errs=[];
const p=await br.newPage({viewport:{width:1500,height:800}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'#teste=painel');await W(500);
await p.evaluate(async()=>{ui.view='sala';ui.sr='m';ui.sf=ui.sf||{};ui.sf.nome='Mestre';await criarSala();stopRoom();const code=R.code;
 const c=persList()[0];c.nome='Mobios';c.nivel=5;c.mn=calc(c).mnM;c.hp=5;const sk=skl(c).find(s=>calc(c).lv(s)>0)||skl(c)[0];window.SK0=sk;
 c.hab=[{t:'Arcana',n:'Caminho',e:'Fogo',lim:30,b:{[Object.keys(COST.A)[0]]:4},d:'',ef:'',o:0,dk:'d',dm:'2d6',da:A[3][0],dp:sk},{t:'Arcana',n:'Luz',e:'Fogo',lim:30,b:{[Object.keys(COST.A)[0]]:4},d:'',ef:'',o:0}];
 R=null;ui.sf={nome:'Ana',cod:code,char:c.id};ui.sr='p';await entrarSala();ui.drw=false;render()});await W(400);
// 1) painel aparece com estatísticas, atributos, rolador e habilidades
const a=await p.evaluate(()=>{const e=document.querySelector('.pn.me');const q=s=>e&&e.querySelectorAll(s).length;return{existe:!!e,txt:e&&e.textContent,barras:q('.ppb'),attrs:q('.ppa .chip'),sels:q('.ppdd'),habs:q('.mvt[data-k=h]'),usar:q('[data-a=pu]'),efeito:q('[data-a=wrh]'),selA:q('.mvt.on'),cols:getComputedStyle(document.querySelector('.pgrid')).gridTemplateColumns.split(' ').length}});
ok(a.existe&&/Mobios/.test(a.txt),'painel "Meu personagem" aparece com o nome do personagem');
ok(a.barras==3&&a.attrs==0,'mostra Vida/Mana/Fé, sem os botões de atributo ('+a.barras+' barras, '+a.attrs+' botões)');
ok(a.sels==2,'rolador com seleção de atributo e de perícia');
ok(a.habs==2&&a.selA==1&&a.usar==1&&a.efeito==1,'habilidades em grade de golpes: uma escolhida (▶) mostra Usar e Efeito ('+a.habs+' golpes, '+a.usar+' Usar, '+a.efeito+' Efeito)');
ok(a.cols==4,'desktop: 4 colunas (meu painel, chat, histórico, jogadores)');
// 2) rolar atributo + perícia
const r=await p.evaluate(async()=>{window.pk=async(k,v)=>{document.querySelector(`[data-a=ppdd][data-k=${k}]`).click();await new Promise(r=>setTimeout(r,60));const it=[...document.querySelectorAll('#ppmenu .pm-i')].find(x=>x.dataset.v===v);it.click();await new Promise(r=>setTimeout(r,100))};const c=ppChar(),k=calc(c),sk=window.SK0;const nl=[];const o=window.logRoll;window.logRoll=function(x){nl.push(x);return o.apply(this,arguments)};
 await pk('s',sk);const atSel=ppS().a;await pk('a','fe');
 const bt=[...document.querySelectorAll('.ppdd')].map(b=>b.textContent);const keep=ppS().s==sk&&ppS().a=='fe'&&bt[1].includes(sk)&&/Fé/.test(bt[0]);
 document.querySelector('[data-a=ppr]').click();await new Promise(r=>setTimeout(r,150));window.logRoll=o;
 return{keep,atSel,dfa:dfaS(sk),esperado:k.tot.fe+BON[k.lv(sk)],b:nl[0]&&nl[0].b,v:nl[0]&&nl[0].v,t:nl[0]&&nl[0].t,l:nl[0]&&nl[0].l,n:nl.length,res:document.getElementById('res').textContent}});
ok(r.atSel==r.dfa,'ao escolher a perícia, o atributo padrão dela é selecionado ('+r.dfa+')');
ok(r.keep,'as escolhas continuam selecionadas depois de atualizar a tela');
ok(r.n==1&&r.b==r.esperado&&r.t==r.v+r.b,'rolagem = d50 + atributo escolhido + perícia ('+r.v+' + '+r.b+' = '+r.t+')');
ok(/Fé/.test(r.l)&&/d50/.test(r.res),'resultado mostra o rótulo e o d50 ('+r.l+')');
// lista suspensa do rolador: compacta, com grupos, fecha ao clicar fora / Esc
const mn=await p.evaluate(async()=>{document.querySelector('[data-a=ppdd][data-k=s]').click();await new Promise(r=>setTimeout(r,80));const m=document.getElementById('ppmenu');if(!m)return null;const r=m.getBoundingClientRect(),b=document.querySelector('[data-a=ppdd][data-k=s]').getBoundingClientRect();
 const out={hs:[...m.querySelectorAll('.pm-h')].map(x=>x.textContent),n:m.querySelectorAll('.pm-i').length,h:r.height,w:r.width,bw:b.width,font:parseFloat(getComputedStyle(m).fontSize),border:getComputedStyle(m).borderTopWidth,nat:document.querySelectorAll('select[data-a=ppsel]').length};
 document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await new Promise(r=>setTimeout(r,50));out.fechouEsc=!document.getElementById('ppmenu');
 document.querySelector('[data-a=ppdd][data-k=s]').click();await new Promise(r=>setTimeout(r,50));document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));await new Promise(r=>setTimeout(r,50));out.fechouFora=!document.getElementById('ppmenu');
 document.querySelector('[data-a=ppdd][data-k=s]').click();await new Promise(r=>setTimeout(r,50));document.querySelector('[data-a=ppdd][data-k=s]').click();await new Promise(r=>setTimeout(r,50));out.alterna=!document.getElementById('ppmenu');return out});
ok(mn&&mn.hs.join()=='Treinadas,Sem treino'&&mn.n>10,'lista de perícias com grupos "Treinadas" e "Sem treino" ('+(mn&&mn.n)+' itens)');
ok(mn&&mn.h<=252&&mn.w<=Math.max(mn.bw,170)+60&&mn.font<=13.5&&mn.nat==0,'lista compacta (altura '+(mn&&Math.round(mn.h))+'px, largura '+(mn&&Math.round(mn.w))+'px, fonte '+(mn&&mn.font)+'px), sem lista nativa do navegador');
ok(mn&&mn.fechouEsc&&mn.fechouFora&&mn.alterna,'fecha com Esc, ao clicar fora e ao clicar de novo no botão');
// 3) atributo sem perícia
const r2=await p.evaluate(async()=>{const k=calc(ppChar());const nl=[];const o=window.logRoll;window.logRoll=function(x){nl.push(x);return o.apply(this,arguments)};
 await pk('s','');
 document.querySelector('[data-a=ppr]').click();await new Promise(r=>setTimeout(r,150));window.logRoll=o;return{b:nl[0].b,esp:k.tot.fe}});
ok(r2.b==r2.esp,'sem perícia: só o atributo entra na conta');
// 4) clique no atributo rápido
// 5) Usar: gasta mana e rola só com o nome; Efeito mostra tipo
const r4=await p.evaluate(async()=>{const c=ppChar();c.mn=calc(c).mnM;render();const antes=c.mn;document.querySelector('[data-a=pu][data-i="0"]').click();await new Promise(r=>setTimeout(r,150));
 const h1=document.getElementById('res').innerHTML,dep=ppChar().mn;document.querySelector('[data-a=wrh][data-i="0"]').click();await new Promise(r=>setTimeout(r,150));const h2=document.getElementById('res').innerHTML;
 document.querySelector('.mvt[data-k=h][data-i="1"]').click();await new Promise(r=>setTimeout(r,100));document.querySelector('[data-a=pu][data-i="1"]').click();await new Promise(r=>setTimeout(r,150));const h3=document.getElementById('res').innerHTML;
 return{antes,dep,h1,h2,h3}});
ok(r4.dep<r4.antes&&/usa/.test(r4.h1)&&/class="big"/.test(r4.h1),'Usar gasta Mana e já rola o dado');
ok(!/Dano|2d6/.test(r4.h1.split('<br>').slice(1).join('<br>')),'rolagem do Usar mostra só o nome');
ok(/Dano/.test(r4.h2)&&/2d6/.test(r4.h2),'Efeito mostra Dano e a fórmula');
ok(!/class="big"/.test(r4.h3),'habilidade sem dado: Usar só gasta o custo');
// 5b) Usar = d50 + atributo + perícia (animado); Efeito = dados do dano/cura (animados)
const r5b=await p.evaluate(async()=>{const c=ppChar();c.mn=calc(c).mnM;ui.pgs='h:0';ui.adv=0;render();const q=[];const od=window.dieRoll;window.dieRoll=o=>q.push(o);const nl=[];const ol=window.logRoll;window.logRoll=function(o){nl.push(o);return ol.apply(this,arguments)};
 document.querySelector('[data-a=pu][data-i="0"]').click();await new Promise(r=>setTimeout(r,150));const u={n:q.length,sum:q[0]&&q[0].sum,v:q[0]&&q[0].v,pt:q[0]&&q[0].pt.map(x=>x[0]),k:nl[0]&&nl[0].k};
 document.querySelector('[data-a=wrh][data-i="0"]').click();await new Promise(r=>setTimeout(r,150));const e={n:q.length,sum:q[1]&&q[1].sum,nd:q[1]&&q[1].d.length,k:nl[1]&&nl[1].k};
 window.dieRoll=od;window.logRoll=ol;return{u,e}});
ok(r5b.u.n==1&&!r5b.u.sum&&r5b.u.v>=1&&r5b.u.v<=50&&r5b.u.k=='t'&&r5b.u.pt.length>=1,'▶ Usar rola o d50 + atributo + perícia com o dado animado ('+r5b.u.pt.join(' + ')+')');
ok(r5b.e.n==2&&r5b.e.sum==1&&r5b.e.nd==2&&r5b.e.k=='h','🎲 Efeito rola os dados do dano (2d6) com o dado animado');
// 6) ajuste de vida pelo painel
const r5=await p.evaluate(async()=>{const antes=ppChar().hp;document.querySelector('.pn.me [data-a=wq][data-k=hp][data-v="-1"]').click();await new Promise(r=>setTimeout(r,150));return{antes,dep:ppChar().hp}});
ok(r5.dep==r5.antes-1,'botões −1/+1 ajustam a Vida pelo painel');
// 7) celular: painel vem primeiro e tudo cabe na largura
await p.setViewportSize({width:390,height:800});await W(300);
const m=await p.evaluate(()=>{const e=document.querySelector('.pn.me'),g=document.querySelector('.pgrid');return{primeiro:g.firstElementChild===e,larg:e.getBoundingClientRect().width,sw:document.documentElement.scrollWidth,iw:innerWidth}});
ok(m.primeiro&&m.larg<=390&&m.sw<=m.iw+1,'celular: painel em primeiro, sem rolagem lateral ('+Math.round(m.larg)+'px)');
// 9) vantagem / desvantagem no rolador
const adv=await p.evaluate(async()=>{const out={};const nl=[];const o=window.logRoll;window.logRoll=function(x){nl.push(x);return o.apply(this,arguments)};
 const clk=async v=>{document.querySelector(`[data-a=ppadv][data-v="${v}"]`).click();await new Promise(r=>setTimeout(r,120))};
 out.ini=ui.adv|0;
 await clk(1);out.v1=ui.adv;out.bar=document.getElementById('adv').value;out.on=document.querySelector('.ppadv .on').dataset.v;out.lbl=document.getElementById('ppgoadv').textContent;
 document.querySelector('[data-a=ppr]').click();await new Promise(r=>setTimeout(r,150));const a=nl[0];out.va=a&&a.d.length==2&&a.v==Math.max(...a.d)&&a.a==1;
 await clk(-1);document.querySelector('[data-a=ppr]').click();await new Promise(r=>setTimeout(r,150));const b=nl[1];out.vd=b&&b.d.length==2&&b.v==Math.min(...b.d)&&b.a==-1;out.res=document.getElementById('res').textContent;
 await clk(0);document.querySelector('[data-a=ppr]').click();await new Promise(r=>setTimeout(r,150));out.vn=nl[2]&&nl[2].d.length==1;
 const s=document.getElementById('adv');s.value='1';s.dispatchEvent(new Event('change'));out.sync=document.querySelector('.ppadv .on').dataset.v;
 window.logRoll=o;return out});
ok(adv.ini===0&&adv.v1===1&&adv.bar=='1'&&adv.on=='1'&&/vantagem/.test(adv.lbl),'Vantagem: botão do painel marca, acompanha a barra de baixo e avisa no botão');
ok(adv.va===true,'com vantagem rola 2 dados e fica com o maior');
ok(adv.vd===true&&/\(\d+, \d+\)/.test(adv.res),'com desvantagem rola 2 dados e fica com o menor (resultado mostra os dois)');
ok(adv.vn===true,'Normal volta a rolar 1 dado');
ok(adv.sync=='1','mudar na barra de baixo também atualiza o painel');
await p.evaluate(()=>{ui.adv=0;document.getElementById('adv').value='0'});
// 8) janelas: ordem, fechar e reabrir (guardado neste aparelho)
await p.setViewportSize({width:1500,height:800});await W(300);
const ord=()=>p.evaluate(()=>[...document.querySelectorAll('.pgrid>.pn')].map(e=>e.classList[2]));
const wd=()=>p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('.pgrid>.pn')].map(e=>[e.classList[2],Math.round(e.getBoundingClientRect().width)])));
const o0=await ord();ok(o0.join()=='me,c,d,p','ordem padrão: personagem, chat, histórico, jogadores');
const dis=await p.evaluate(()=>({a:document.querySelector('.pn.me [data-a=pmv][data-d="-1"]').disabled,b:document.querySelector('.pn.p [data-a=pmv][data-d="1"]').disabled,c:document.querySelector('.pn.c [data-a=pmv][data-d="-1"]').disabled}));
ok(dis.a&&dis.b&&!dis.c,'setas das pontas ficam desativadas');
const w0=await wd();
await p.click('.pn.me [data-a=pmv][data-d="1"]');await W(300);ok((await ord()).join()=='c,me,d,p','▶ move o painel uma posição para depois');
await p.click('.pn.p [data-a=pmv][data-d="-1"]');await W(300);ok((await ord()).join()=='c,me,p,d','◀ move para antes');
const pos=await p.evaluate(()=>{const l=c=>document.querySelector('.pn.'+c).getBoundingClientRect().left;return l('c')<l('me')&&l('me')<l('p')&&l('p')<l('d')});ok(pos,'na tela as janelas seguem a nova ordem');
// fechar uma janela dá espaço às outras
await p.click('.pn.d [data-a=phid]');await W(300);
const w1=await wd();const cols=await p.evaluate(()=>getComputedStyle(document.querySelector('.pgrid')).gridTemplateColumns.split(' ').length);
ok(!w1.d&&cols==3&&w1.c>w0.c,'fechar o Histórico: 3 colunas e as outras ficam mais largas ('+w0.c+' → '+w1.c+'px)');
const rb=await p.evaluate(()=>[...document.querySelectorAll('.pjr')].map(b=>b.textContent.trim()));
ok(rb.some(t=>/Histórico/.test(t))&&rb.some(t=>/Padrão/.test(t)),'botões para reabrir aparecem no topo ('+rb.join(' | ')+')');
await p.click('.pn.c [data-a=phid]');await p.click('.pn.p [data-a=phid]');await W(300);
ok((await ord()).join()=='me'&&(await wd()).me>1000,'só uma janela aberta ocupa toda a largura');
// o chat fechado mostra mensagens novas no botão
const bd=await p.evaluate(()=>{ui.unread=3;badgeUpd();const b=document.getElementById('pchatr');return b&&b.textContent});
ok(/Chat/.test(bd||'')&&/3/.test(bd||''),'chat fechado: o botão de reabrir mostra mensagens novas ('+(bd||'').trim()+')');
await p.evaluate(()=>{ui.unread=0});
// guarda a escolha ao recarregar
await p.click('[data-a=pshow][data-p=p]');await W(300);
await p.reload();await W(700);
const rest=await p.evaluate(()=>({o:ui.pord.join(),h:ui.phid.join()}));
ok(rest.o=='c,me,p,d'&&rest.h=='d,c','ordem e janelas fechadas ficam guardadas depois de recarregar ('+rest.o+' / fechadas: '+rest.h+')');
await p.evaluate(()=>{if(!R)throw new Error('sala não restaurada');ui.view='sala';render()});await W(300);
ok((await ord()).join()=='me,p','depois de recarregar, a tela segue a escolha');
// reabrir volta ao lugar da ordem; padrão restaura tudo
await p.click('[data-a=pshow][data-p=c]');await W(300);ok((await ord()).join()=='c,me,p','reabrir o chat: volta na posição dele');
await p.click('[data-a=pdef]');await W(300);ok((await ord()).join()=='me,c,d,p'&&!(await p.$('.pjr')),'↺ Padrão: tudo de volta na ordem original');
// fechar todas
await p.evaluate(()=>{ui.phid=['me','c','d','p'];render()});await W(200);
ok(await p.evaluate(()=>document.getElementById('app').textContent.includes('Nenhuma janela aberta')),'com tudo fechado aparece um aviso');
await p.evaluate(()=>{ui.phid=[];ui.pord=[];pjSave();render()});
// migração do lado antigo
const mig=await p.evaluate(()=>{setLS('gods-pord','');setLS('gods-phid','');setLS('gods-pps','r');const o=(getLS('gods-pord')||(getLS('gods-pps')==='r'?'c,d,p,me':'')).split(',');setLS('gods-pps','');return o.join()});
ok(mig=='c,d,p,me','quem tinha escolhido "painel à direita" mantém essa ordem');
// buff / debuff: duas caixas no rolador, valem no d50 e nas habilidades (junto com vantagem/desvantagem)
await p.setViewportSize({width:1500,height:800});await W(300);
await p.evaluate(()=>{ui.phid=[];ui.pord=[];ui.adv=0;pjSave();render()});await W(200);
ok(await p.evaluate(()=>document.querySelectorAll('.ppr .ppmod input[type=number]').length)==2,'rolador tem as caixas Buff e Debuff');
const setM=async(sel,v)=>{await p.fill(sel,String(v));await p.press(sel,'Tab');await W(250)};
await setM('.ppmod input[data-b=mb]',5);await setM('.ppmod input[data-b=md]',2);
const m1=await p.evaluate(()=>{const c=ppChar();return{mb:c.mb,md:c.md,mo:modOf(c),btn:document.querySelector('.ppgo').textContent,vb:document.querySelector('.ppmod input[data-b=mb]').value,vd:document.querySelector('.ppmod input[data-b=md]').value}});
ok(m1.mb==5&&m1.md==2&&m1.mo==3,'buff 5 e debuff 2 dão modificador +3 ('+m1.mo+')');
ok(m1.vb=='5'&&m1.vd=='2','as caixas mantêm o valor depois de atualizar');
ok(m1.btn.replace(/\s+/g,' ').trim()=='🎲 Rolar d50','botão de rolar sem a descrição pequena ('+m1.btn.replace(/\s+/g,' ').trim()+')');
const m2=await p.evaluate(async()=>{const k=calc(ppChar());const nl=[];const o=window.logRoll;window.logRoll=function(x){nl.push(x);return o.apply(this,arguments)};
 const bd=ppChar().bd;const bd0=JSON.stringify(bd);ppChar().bd={a:'',n:0};document.querySelector('[data-a=ppr]').click();await new Promise(r=>setTimeout(r,150));window.logRoll=o;ppChar().bd=JSON.parse(bd0);
 const x=nl[0];return{b:x.b,esp:k.tot[ppS().a||(ppS().s?dfaS(ppS().s):A[0][0])]+(ppS().s?BON[k.lv(ppS().s)]:0),l:x.l,t:x.t,v:x.v}});
ok(m2.b==m2.esp+3&&m2.t==m2.v+m2.b,'d50 soma o modificador (+3) ao atributo/perícia ('+m2.b+' = '+m2.esp+' + 3)');
ok(/modificador \+3/.test(m2.l),'o rótulo da rolagem informa o modificador ('+m2.l+')');
// debuff maior que o buff e digitado negativo
await setM('.ppmod input[data-b=mb]',1);await setM('.ppmod input[data-b=md]',-4);
ok(await p.evaluate(()=>modOf(ppChar()))==-3,'debuff vale sempre como penalidade (1 buff e debuff -4 = −3)');
// habilidade com dado: modificador e vantagem
await setM('.ppmod input[data-b=mb]',4);await setM('.ppmod input[data-b=md]',0);
const h1=await p.evaluate(()=>{const c=ppChar();const i=c.hab.findIndex(h=>hkQ(h));c.hab[i].dm='1d1+2';c.hab[i].da='';c.hab[i].dp='';const nl=[];const o=window.logRoll;window.logRoll=function(x){nl.push(x);return o.apply(this,arguments)};
 ui.adv=0;rollHab(c,i,true);const a=nl[0];const res=document.getElementById('res').textContent;window.logRoll=o;return{t:a.t,mv:a.mv,ad:a.a,res}});
ok(h1.t==7&&h1.mv==4,'habilidade soma o modificador ao total (1d1+2 +4 = 7)');
ok(/modificador/.test(h1.res),'resultado da habilidade mostra o modificador');
const h2=await p.evaluate(()=>{const c=ppChar();const i=c.hab.findIndex(h=>hkQ(h));c.hab[i].dm='1d20';const nl=[];const o=window.logRoll;window.logRoll=function(x){nl.push(x);return o.apply(this,arguments)};
 const ra=[],rd=[];for(let n=0;n<60;n++){ui.adv=1;rollHab(c,i,true);ra.push(nl[nl.length-1]);ui.adv=-1;rollHab(c,i,true);rd.push(nl[nl.length-1])}
 window.logRoll=o;ui.adv=0;return{vant:ra.every(x=>x.a==1&&x.al>0&&x.t>=x.al),desv:rd.every(x=>x.a==-1&&x.al>0&&x.t<=x.al),var:new Set(ra.map(x=>x.t)).size>1,media:(ra.reduce((a,x)=>a+x.t,0)/60),mediaD:(rd.reduce((a,x)=>a+x.t,0)/60)}});
ok(h2.vant,'vantagem na habilidade: vale a maior de duas rolagens');ok(h2.desv,'desvantagem na habilidade: vale a menor de duas rolagens');
ok(h2.media>h2.mediaD+3,'vantagem rende mais que desvantagem na média ('+h2.media.toFixed(1)+' x '+h2.mediaD.toFixed(1)+')');
// habilidade de teste (sem dado): d50 também soma o modificador
const h3=await p.evaluate(async()=>{const c=ppChar();c.hab.push({t:'Arcana',n:'Aura',e:'Fogo',lim:30,b:{[Object.keys(COST.A)[0]]:4},d:'',ef:'',o:0,dk:'u',da:A[2][0],dp:''});const i=c.hab.length-1;const k=calc(c);const nl=[];const o=window.logRoll;window.logRoll=function(x){nl.push(x);return o.apply(this,arguments)};
 c.bd={a:'',n:0};ui.adv=0;rollHab(c,i,true);await new Promise(r=>setTimeout(r,100));window.logRoll=o;return{b:nl[0].b,esp:k.tot[A[2][0]]+4,l:nl[0].l}});
ok(h3.b==h3.esp,'habilidade de Buff/Efeito (teste d50) soma o modificador ('+h3.b+')');
await p.evaluate(()=>{const c=ppChar();c.mb=0;c.md=0;c.hab.pop();ui.adv=0;save();render()});
// celular: setas continuam e a ordem é respeitada
await p.setViewportSize({width:390,height:800});await W(300);
ok(await p.evaluate(()=>{const e=document.querySelector('.pn.me [data-a=pmv]');return !!e&&document.querySelector('.pgrid').firstElementChild.classList.contains('me')}),'celular: controles das janelas disponíveis, painel em primeiro');
ok(await p.evaluate(()=>{const t=document.querySelector('#app .top');return !!t&&!/Sala online/.test(t.textContent)&&!!t.querySelector('[data-a=sala]')}),'sala do jogador: título "Sala online" removido da barra do topo');
ok(await p.evaluate(()=>{const b=[...document.querySelectorAll('#app [data-a=sala]')];return b.length==1&&/Voltar à ficha/.test(b[0].textContent)&&!!b[0].closest('.top')&&![...document.querySelectorAll('.hdr button')].some(x=>/Voltar à ficha/.test(x.textContent))}),'sala do jogador: o botão do topo é "← Voltar à ficha" e o botão repetido do cabeçalho foi removido');
ok(await p.evaluate(()=>{const t=document.querySelector('#app .top'),b=[...document.querySelectorAll('#app [data-a=sout]')];return b.length==1&&b[0].closest('.top')===t&&b[0].previousElementSibling.dataset.a=='sala'&&/Sair da sala/.test(b[0].textContent)}),'sala do jogador: "Sair da sala" fica no topo, ao lado do "Voltar à ficha"');
ok(await p.evaluate(()=>!document.querySelector('.hdr [data-a=drw]')&&document.querySelectorAll('#app [data-a=drw]').length==1&&/Minha ficha/.test(document.querySelector('#app .drwh').textContent)),'sala do jogador: botão "Minha ficha" do cabeçalho removido; fica só a aba lateral');
// botão de som único (mestre + interface) na barra do topo
ok(await p.evaluate(()=>document.querySelectorAll('#app [data-a=spop]').length==1&&!!document.querySelector('#app .top [data-a=spop]')&&!document.querySelector('.hdr [data-a=spop]')&&!document.querySelector('#app .top [data-a=snd]')),'sala do jogador: um só botão de som, na barra do topo');
await p.evaluate(()=>{localStorage.setItem('gods-mute','0');ui.smute=false;ui.pvol=1;ui.spop=false;render()});await W(150);
await p.click('#smb');await W(200);
const sp=await p.evaluate(()=>{const o=document.querySelector('.spo');return{aberto:!!o,mestre:!!(o&&o.querySelector('[data-a=smute]')),vol:!!(o&&o.querySelector('#pvol')),inter:!!(o&&o.querySelector('[data-a=snd]')),dentro:o&&(r=>r.left>=0&&r.right<=innerWidth+1)(o.getBoundingClientRect())}});
ok(sp.aberto&&sp.mestre&&sp.vol&&sp.inter&&sp.dentro,'o botão abre um painel com mudo e volume dos sons do mestre e o liga/desliga dos sons da interface '+JSON.stringify(sp));
await p.click('.spo [data-a=snd]');await W(200);
const s2=await p.evaluate(()=>({mute:localStorage.getItem('gods-mute'),aberto:!!document.querySelector('.spo'),ico:document.getElementById('smb').textContent}));
ok(s2.mute=='1'&&s2.aberto&&s2.ico=='🔊','desligar os sons da interface mantém o painel aberto e o ícone segue 🔊 enquanto os do mestre estão ligados '+JSON.stringify(s2));
await p.click('.spo [data-a=smute]');await W(200);
ok(await p.evaluate(()=>ui.smute===true&&document.getElementById('smb').textContent=='🔇'),'com os dois mutados o ícone vira 🔇');
await p.click('.spo [data-a=snd]');await W(200);
ok(await p.evaluate(()=>localStorage.getItem('gods-mute')=='0'&&document.getElementById('smb').textContent=='🔊'),'religar a interface volta o ícone para 🔊');
await p.evaluate(()=>{ui.smute=false;ui.spop=true;render()});await W(150);
await p.evaluate(()=>{const e=document.getElementById('pvol');e.value=0;e.dispatchEvent(new Event('input',{bubbles:true}))});
ok(await p.evaluate(()=>ui.pvol===0&&document.getElementById('smb').textContent=='🔊'),'volume do mestre em zero não muda o ícone se a interface está ligada');
await p.evaluate(()=>{ui.pvol=1;ui.spop=false;render()});await W(100);
ok(await p.evaluate(()=>{const t=document.querySelector('#app .top'),b=t.querySelector('button').getBoundingClientRect();return b.top>=12&&parseFloat(getComputedStyle(t).paddingTop)>=10}),'sala do jogador: espaço acima da barra do topo (botões não colam na borda da tela)');
ok(errs.length==0,'sem erros de JavaScript '+errs.join('; '));
await br.close();console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)})()

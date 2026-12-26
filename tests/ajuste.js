// Testa o mestre alterando as estatísticas dos jogadores (Vida, Mana, Fé, PV Temp, Graça e pets) pela sala.
const {chromium}=require('playwright');const path=require('path');const url=require('url');const fs=require('fs');
const URL=url.pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const W=ms=>new Promise(r=>setTimeout(r,ms));let falhas=0;
const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)falhas++};
const PR=process.env.PRINTS||'';if(PR)fs.mkdirSync(PR,{recursive:true});
(async()=>{const br=await chromium.launch();const errs=[];
const p=await br.newPage({viewport:{width:1100,height:850}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'#teste=ajuste');await W(500);
const shot=async n=>{if(PR)await p.screenshot({path:PR+'/'+n+'.png'})};
// sala com dois jogadores; a Ana tem um pet
const s=await p.evaluate(async()=>{ui.view='sala';ui.sr='m';ui.sf=ui.sf||{};ui.sf.nome='Mestre';await criarSala();stopRoom();window.RM=R;const code=R.code;
 const c1=persList()[0];c1.nome='Ana Heroína';c1.nivel=10;const k1=calc(c1);c1.hp=k1.hpM;c1.mn=Math.min(5,k1.mnM);c1.fe=k1.feM;c1.gr=2;c1.pt=0;
 const pet=ncT('pet');pet.nome='Lobo';pet.dono=c1.id;S.chars.push(pet);
 const c2=nc('pers');c2.nome='Beto Guerreiro';S.chars.push(c2);window.HPB=c2.hp;
 const ent=async(nome,id)=>{R=null;ui.sf={nome,cod:code,char:id};ui.sr='p';await entrarSala();stopRoom();return R};
 window.RA=await ent('Ana',c1.id);window.RB=await ent('Beto',c2.id);R=window.RA;await pushNow();
 R=window.RM;R.mc=undefined;await tick();await tick();
 const pid=Object.keys(R.st).find(x=>R.st[x].p=='Ana'),st=R.st[pid];
 return{code,pid,hpM:k1.hpM,mnM:k1.mnM,feM:k1.feM,pets:(st.pp||[]).length,petId:pet.id,petHpM:calc(pet).hpM,c1:c1.id}});
ok(s.pets==1,'mestre vê a Ana e o pet dela');
// 1) janela do jogador no quadro tem os controles
await p.evaluate(pid=>{ui.mv='mesa';const o=addWin('pj',pid);o.h=Math.max(o.h,600);render()},s.pid);await W(300);
const ctl=await p.evaluate(()=>{const w=document.querySelector('.win[data-wid^=w] .inw')||document.querySelector('.inw');const q=k=>[...w.querySelectorAll('[data-a=mpa][data-k='+k+']:not([data-e])')].map(b=>b.dataset.s);
 return{hp:q('hp'),mn:q('mn'),fe:q('fe'),pt:q('pt'),pips:w.querySelectorAll('[data-a=mpg]').length,pet:[...w.querySelectorAll('[data-a=mpa][data-e]')].map(b=>b.dataset.k+b.dataset.s),input:w.querySelectorAll('input[data-pq]').length}});
ok(ctl.hp.join()=='-1,1'&&ctl.mn.join()=='-1,1'&&ctl.fe.join()=='-1,1'&&ctl.pt.join()=='-1,1','Vida, Mana, Fé e PV Temp têm − e ＋');
ok(ctl.pips==5,'Graça: 5 bolinhas clicáveis');
ok(ctl.pet.join()=='hp-1,hp1,mn-1,mn1','pet: Vida e Mana (as barras que ele tem) também têm − e ＋ ('+ctl.pet.join(' ')+')');await shot('1-janela-do-jogador');
// helpers: digitar a quantidade e clicar
const qtd=async(k,v,e)=>p.evaluate(({k,v,e})=>{const i=[...document.querySelectorAll('.inw input[data-pq]')].find(x=>x.dataset.pq.endsWith('|'+(e||'')+'|'+k));i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))},{k,v,e});
const clica=async(k,sg,e)=>{await p.evaluate(({k,sg,e})=>{[...document.querySelectorAll('.inw [data-a=mpa]')].find(b=>b.dataset.k==k&&b.dataset.s==sg&&(e?b.dataset.e==e:!b.dataset.e)).click()},{k,sg,e});await W(350)};
const aj=async()=>p.evaluate(async({code,pid})=>Object.values(await dbx('GET','salas/'+code+'/ajustes/'+pid)||{}).map(a=>a.k+':'+a.d+(a.pe?'@pet':'')),s);
await qtd('pt','4');await clica('pt','1');
await qtd('hp','5');await clica('hp','-1');
await clica('mn','1');                       // quantidade vazia = 1
await qtd('fe','2');await clica('fe','-1');
await p.evaluate(()=>{[...document.querySelectorAll('.inw [data-a=mpg]')].find(b=>b.dataset.v=='4').click()});await W(350);     // Graça 2 → 4
const pk=await p.evaluate(()=>[...document.querySelectorAll('.inw input[data-pq]')].map(i=>i.dataset.pq).filter(k=>k.split('|')[1]));
const petKey=pk.find(k=>k.endsWith('|hp'));
await p.evaluate(k=>{const i=[...document.querySelectorAll('.inw input[data-pq]')].find(x=>x.dataset.pq==k);i.value='3';i.dispatchEvent(new Event('input',{bubbles:true}))},petKey);
await p.evaluate(e=>{[...document.querySelectorAll('.inw [data-a=mpa]')].find(b=>b.dataset.k=='hp'&&b.dataset.s=='-1'&&b.dataset.e==e).click()},s.petId);await W(350);
const fila=await aj();
ok(fila.length==6,'seis ajustes enviados pela sala ('+fila.join(' ')+')');
ok(fila.includes('pt:4')&&fila.includes('hp:-5')&&fila.includes('mn:1')&&fila.includes('fe:-2')&&fila.includes('gr:2')&&fila.includes('hp:-3@pet'),'valores certos: PV Temp +4, Vida −5, Mana +1 (vazio=1), Fé −2, Graça +2, pet Vida −3');
ok(await p.evaluate(()=>/aguardando o jogador/.test(document.querySelector('.inw').textContent)),'cartão avisa que o ajuste aguarda o jogador');await shot('2-ajustes-enviados');
// 2) jogador aplica na própria ficha
const ap=await p.evaluate(async({code,c1,petId,hpM,mnM,feM,petHpM})=>{R=window.RA;R.mc=undefined;await tick();const c=S.chars.find(x=>x.id==c1),pet=S.chars.find(x=>x.id==petId);
 const resta=await dbx('GET','salas/'+code+'/ajustes/'+R.pid);return{hp:c.hp,pt:c.pt,mn:c.mn,fe:c.fe,gr:c.gr,pet:pet.hp,hpM,mnM,feM,petHpM,resta:resta?Object.keys(resta).length:0,msg:document.getElementById('res')?document.getElementById('res').innerHTML:''}},s);
ok(ap.gr==4&&ap.pt==0&&ap.hp==ap.hpM-1,'Graça foi para 4; PV Temp absorveu 4 do dano e a Vida perdeu só 1 ('+ap.hp+'/'+ap.hpM+', PV Temp '+ap.pt+')');
ok(ap.mn==Math.min(ap.mnM,6)&&ap.fe==ap.feM-2,'Mana +1 e Fé −2 aplicadas');
ok(ap.pet==ap.petHpM-3,'pet perdeu 3 de Vida ('+ap.pet+'/'+ap.petHpM+')');
ok(ap.resta==0&&/O mestre ajustou/.test(ap.msg),'ajustes consumidos e jogador avisado ('+ap.msg.replace(/<[^>]*>/g,'').slice(0,60)+')');
// 3) limites: nunca passa do máximo nem fica abaixo de zero
const li=await p.evaluate(async({code,pid,hpM})=>{R=window.RM;await ajustar(pid,'hp',9999);await ajustar(pid,'gr',9);await ajustar(pid,'pt',-999);await ajustar(pid,'xx',5);
 const f=Object.values(await dbx('GET','salas/'+code+'/ajustes/'+pid)||{}).map(a=>a.k);R=window.RA;R.mc=undefined;await tick();const c=S.chars.find(x=>x.id==R.charId);return{f,hp:c.hp,gr:c.gr,pt:c.pt,hpM}},s);
ok(!li.f.includes('xx')&&li.f.length==3,'estatística desconhecida não é enviada');
ok(li.hp==li.hpM&&li.gr==5&&li.pt==0,'não passa do máximo (Vida '+li.hp+'/'+li.hpM+', Graça '+li.gr+') nem fica negativo (PV Temp '+li.pt+')');
// 4) o jogador que não recebeu nada não muda
const b=await p.evaluate(()=>{R=window.RB;R.mc=undefined;return tick().then(async()=>{const c=S.chars.find(x=>x.id==R.charId);return{hp:c.hp,hp0:window.HPB,fila:Object.keys(await dbx('GET','salas/'+R.code+'/ajustes/'+R.pid)||{}).length}})});
ok(b.hp===b.hp0&&b.fila==0,'o outro jogador não é afetado');
// 5) painel "Sala" (lista de jogadores) também tem os controles
const pn=await p.evaluate(()=>{R=window.RM;R.mc=undefined;ui.mv='info';render();return{mpa:document.querySelectorAll('#app [data-a=mpa]').length,pips:document.querySelectorAll('#app [data-a=mpg]').length}});
ok(pn.mpa>=8&&pn.pips>=5,'a aba de informações da sala também mostra os controles ('+pn.mpa+' botões)');await shot('3-painel-da-sala');
ok(errs.length==0,'sem erros de JavaScript '+errs.join('; '));
await br.close();console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)})()

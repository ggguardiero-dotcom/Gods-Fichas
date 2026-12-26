// Testa a opção do mestre de esconder as estatísticas dos jogadores entre si.
const {chromium}=require('playwright');const path=require('path');const url=require('url');
const URL=url.pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const W=ms=>new Promise(r=>setTimeout(r,ms));let falhas=0;
const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)falhas++};
(async()=>{const br=await chromium.launch();const errs=[];
const p=await br.newPage({viewport:{width:1100,height:800}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'#teste=ocultar');await W(500);

// formulário do mestre tem a opção
const form=await p.evaluate(()=>{ui.view='sala';ui.sr='m';ui.sf=ui.sf||{};ui.sf.nome='Mestre';render();const c=document.getElementById('sf-hs');return{existe:!!c,marcado:c&&c.checked,texto:document.getElementById('app').textContent.includes('Esconder as estatísticas')}});
ok(form.existe&&form.texto&&!form.marcado,'criar sala: opção "Esconder as estatísticas" aparece, desmarcada por padrão');

// 1) mestre cria sala com a opção marcada
const cria=await p.evaluate(async()=>{document.getElementById('sf-hs').checked=true;await criarSala();stopRoom();const code=R.code;const meta=await dbx('GET','salas/'+code+'/meta');return{code,hsMeta:meta&&meta.hs,hsR:R.hs}});
ok(cria.hsMeta===1&&cria.hsR===true,'sala criada com hs=1 ('+cria.code+')');
// 2) dois jogadores entram
const j=await p.evaluate(async code=>{window.RM=R;
 const c1=persList()[0];c1.nome='Ana Heroína';c1.hp=7;
 const c2=nc('pers');c2.nome='Beto Guerreiro';S.chars.push(c2);
 const ent=async(nome,id)=>{R=null;ui.sf={nome,cod:code,char:id};ui.sr='p';await entrarSala();stopRoom();return R};
 window.RA=await ent('Ana',c1.id);window.RB=await ent('Beto',c2.id);
 const st=await dbx('GET','salas/'+code+'/status'),stat=await dbx('GET','salas/'+code+'/stat');
 const pa=window.RA.pid;
 return{hsRA:window.RA.hs,hsRB:window.RB.hs,statusTemHp:Object.values(st).some(s=>'hp' in s||'mn' in s||'fe' in s||'ca' in s||'pp' in s),statusTemNome:Object.values(st).every(s=>s.n&&s.p),statTemHp:stat&&stat[pa]&&stat[pa].hp,pa,pb:window.RB.pid}},cria.code);
ok(j.hsRA===true&&j.hsRB===true,'jogadores entram sabendo que as estatísticas estão ocultas');
ok(!j.statusTemHp&&j.statusTemNome,'"status" (lido por todos) guarda só nome, jogador, classe, raça, nível, foto e presença');
ok(j.statTemHp===7,'números ficam em "stat" (vida da Ana = 7)');

// 3) mestre continua vendo tudo
const m=await p.evaluate(async()=>{R=window.RM;R.mc=undefined;await tick();await tick();const s=Object.values(R.st);const ana=s.find(x=>x.p=='Ana');return{n:s.length,hp:ana&&ana.hp,hpM:ana&&ana.hpM,ca:ana&&('ca' in ana),mn:ana&&('mn' in ana),hs:R.hs}});
ok(m.n==2&&m.hp===7&&m.hpM>0&&m.ca&&m.mn&&m.hs===true,'mestre recebe os números completos dos jogadores (Ana 7/'+m.hpM+')');
const jc=await p.evaluate(()=>{const pid=Object.keys(R.st)[0];return jCard(pid,R.st[pid]).includes('Vida')});ok(jc,'cartão do jogador no painel do mestre continua com Vida/Mana/Fé');

// 4) o outro jogador não vê os números
const v=await p.evaluate(async()=>{R=window.RB;R.mc=undefined;await tick();const ana=Object.values(R.st).find(x=>x.p=='Ana');const h=playersInner();return{semHp:ana&&!('hp' in ana),semBarras:!/class="bt"/.test(h.split('Ana Heroína')[1]||''),aviso:!h.includes('ocultou'),meuCartao:/Vida/.test(meCard()),nomeAna:h.includes('Ana Heroína')}});
ok(v.semHp,'o navegador do outro jogador nem recebe os números da Ana');
ok(v.semBarras&&v.aviso&&v.nomeAna,'lista do grupo mostra nome/foto/presença, sem barras e sem texto de aviso');
ok(v.meuCartao,'o jogador continua vendo as próprias barras');

// 5) mestre desliga: tudo volta a aparecer
const off=await p.evaluate(async code=>{R=window.RM;await toggleHs();const meta=await dbx('GET','salas/'+code+'/meta');const stat=await dbx('GET','salas/'+code+'/stat');
 R=window.RA;R.mc=undefined;await tick();R=window.RB;R.mc=undefined;await tick();
 const st=await dbx('GET','salas/'+code+'/status');const ana=Object.values(st).find(x=>x.p=='Ana');
 const h=playersInner();return{metaHs:meta&&meta.hs,statLimpo:!stat,anaHp:ana&&ana.hp,barras:/class="bt"/.test(h.split('Ana Heroína')[1]||''),hsB:R.hs}},cria.code);
ok(off.metaHs==null&&off.statLimpo,'mestre desliga: meta sem hs e "stat" apagado');
ok(off.anaHp===7&&off.barras&&off.hsB===false,'depois de desligar, os jogadores voltam a ver as estatísticas');
// 6) e liga de novo (botão do painel)
const on=await p.evaluate(async code=>{R=window.RM;const lbl1=painelM().includes('visíveis');await toggleHs();const lbl2=painelM().includes('ocultas');const meta=await dbx('GET','salas/'+code+'/meta');
 R=window.RA;R.mc=undefined;await tick();const st=await dbx('GET','salas/'+code+'/status');const ana=Object.values(st).find(x=>x.p=='Ana');return{lbl1,lbl2,hs:meta.hs,semHp:!('hp' in ana)}},cria.code);
ok(on.lbl1&&on.lbl2&&on.hs===1&&on.semHp,'botão do mestre alterna o texto e volta a ocultar (dados saem de "status")');
ok(errs.length==0,'sem erros de JavaScript '+errs.join('; '));
await br.close();console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)})()

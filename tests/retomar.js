// Reabrir a página com uma sala salva (mestre e jogador) não pode deixar a tela em branco.
const {chromium}=require('playwright');const path=require('path');const url=require('url');const fs=require('fs');const os=require('os');
const URL=url.pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const W=ms=>new Promise(r=>setTimeout(r,ms));let falhas=0;
const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)falhas++};
(async()=>{for(const papel of ['m','p']){
 const ud=fs.mkdtempSync(path.join(os.tmpdir(),'ret-'));const ctx=await chromium.launchPersistentContext(ud,{viewport:{width:1400,height:800}});const p=ctx.pages()[0]||await ctx.newPage();
 await p.goto(URL+'#teste=retomar'+papel);await W(500);
 const cod=await p.evaluate(async papel=>{const c=nc('pers');c.nome='Maga';S.chars=[c];S.cur=c.id;save();ui.view='sala';ui.sr='m';ui.sf=ui.sf||{};ui.sf.nome='Mestre';await criarSala();const code=R.code;
  if(papel=='p'){stopRoom();R=null;saveR();ui.sf={nome:'Ana',cod:code,char:c.id};ui.sr='p';await entrarSala()}
  await new Promise(r=>setTimeout(r,500));return{code:R.code,role:R.role}},papel);
 ok(cod.role==papel,'sala criada como '+(papel=='m'?'mestre':'jogador'));
 await p.close();
 const p2=await ctx.newPage();const errs=[];p2.on('pageerror',e=>errs.push(e.message));
 await p2.goto(URL+'#teste=retomar'+papel);await W(1200);
 const r=await p2.evaluate(()=>({len:document.getElementById('app').innerText.length,code:R&&R.code,role:R&&R.role,sala:ui.view}));
 ok(errs.length==0,'reabrir com sala salva ('+(papel=='m'?'mestre':'jogador')+') não dá erro '+errs.join('; '));
 ok(r.len>200&&r.code==cod.code&&r.role==papel,'a tela aparece e a sala é retomada ('+r.len+' caracteres, sala '+r.code+')');
 await ctx.close()}
console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)})()

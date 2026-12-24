const {chromium}=require('playwright');(async()=>{const br=await chromium.launch();let bad=0;const ok=(n,c)=>{if(!c)bad++;console.log((c?'✅':'❌')+' '+n)};const W=ms=>new Promise(r=>setTimeout(r,ms));
const p=await br.newPage({viewport:{width:1100,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(''+require('url').pathToFileURL(require('path').resolve(__dirname,'../index.html')).href+'#teste=sm');await W(3600);
for(const t of ['pers','ini','npc']){const n=await p.evaluate(()=>S.chars.length);await p.evaluate(()=>{ui.nm=true;ui.menu=true;render()});await p.evaluate(t=>document.querySelector('[data-a="newt"][data-t="'+t+'"]').click(),t);await W(150);ok('nova ficha '+t,await p.evaluate(n=>S.chars.length==n+1,n))}
await p.evaluate(()=>{const c=S.chars.find(x=>x.tipo=='pers');S.cur=c.id;ui.tab='hab';render();document.querySelector('[data-a="addh"][data-t="Arcana"]').click()});await W(150);
ok('habilidade Arcana criada',await p.evaluate(()=>cc().hab.length==1));
ok('backup ao abrir',(await p.evaluate(()=>BK.all())).length>=1);
ok('limite nível 1 ativo',await p.evaluate(()=>calc(cc()).lock===true));
await p.evaluate(()=>{ui.tab='nota';cc().rel=[{n:'A',img:'',st:1,d:''}];render();document.querySelector('[data-a="addrg"]').click()});await W(100);
ok('pastas de relacionamentos',await p.evaluate(()=>cc().relG.length==1));
ok('preços novos defesa',await p.evaluate(()=>COST.A['Barreira'][1]==3&&COST.A['Resistência'][1]==7&&COST.A['Redução de Dano'][1]==4));
await p.evaluate(()=>{ui.view='livro';render()});await W(300);ok('livro abre',await p.evaluate(()=>/Cronus/.test(document.getElementById('app').textContent)));
ok('sem erros JS '+errs.join('|'),!errs.length);console.log(bad?'FALHAS '+bad:'TUDO OK');await br.close()})();

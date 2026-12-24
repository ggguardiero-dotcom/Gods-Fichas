// Testes de desempenho e robustez da sala / quadro do mestre.
const {chromium}=require('playwright');const path=require('path');const url=require('url');
const URL=url.pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const W=ms=>new Promise(r=>setTimeout(r,ms));let falhas=0;
const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)falhas++};

// monta um quadro de mestre pesado (fichas com foto, chat, dados, notas com imagem, 6 jogadores)
const montar=()=>{
 const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');for(let i=0;i<300;i++){x.fillStyle=`hsl(${Math.random()*360},60%,${30+Math.random()*40}%)`;x.fillRect(Math.random()*w,Math.random()*h,60+Math.random()*100,60+Math.random()*100)}const d=x.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){const n=(Math.random()-.5)*50;d.data[i]+=n;d.data[i+1]+=n;d.data[i+2]+=n}x.putImageData(d,0,0);return c.toDataURL('image/jpeg',.65)};
 const img=mk(520,380);S.chars=[];const ids=[];
 for(let i=0;i<8;i++){const c=nc('pers');c.nome='Herói '+i;c.nivel=10;c.foto=mk(400,400);c.hab=[0,1,2,3,4].map(k=>({t:'Arcana',n:'Hab '+k,e:'Fogo',lim:30,b:{'Dano':3},d:'x'.repeat(200),ef:'',o:0}));S.chars.push(c);ids.push(c.id)}
 for(let i=0;i<6;i++){const c=nc('ini');c.nome='Inimigo '+i;S.chars.push(c);ids.push(c.id)}
 S.cur=ids[0];const b=bd();b.wins=[];let z=1;
 ids.forEach((id,i)=>b.wins.push({id:'w'+i,t:'sheet',ref:id,x:20+(i%5)*330,y:20+Math.floor(i/5)*480,w:310,h:460,z:z++}));
 b.wins.push({id:'wc',t:'chat',x:1700,y:20,w:320,h:460,z:z++},{id:'wd',t:'dice',x:1700,y:500,w:320,h:300,z:z++},{id:'wi',t:'ini',x:2050,y:20,w:320,h:460,z:z++});
 for(let i=0;i<4;i++)b.wins.push({id:'wn'+i,t:'note',x:2050,y:500+i*10,w:300,h:300,z:z++,txt:'nota '+i,img:img});
 const st={};for(let i=0;i<6;i++)st['P'+i+'AAAA']={n:'Jog '+i,p:'Jogador '+i,c:'Vanguarda',r:'Humano',l:10,hp:50,hpM:60,mn:10,mnM:20,fe:3,feM:3,gr:0,ca:5,pt:0,fh:0,t:Date.now(),pp:[]};
 b.wins.push({id:'wp0',t:'pj',ref:'P0AAAA',x:20,y:1000,w:260,h:200,z:z++});
 R={code:'TESTE1',role:'m',pid:'MESTRE1',name:'Mestre',st,sig:'',fc:{},chat:[],rolls:[],sc:null,sr:null};
 for(let i=0;i<60;i++)R.chat.push({id:'m'+i,p:'P'+(i%6)+'AAAA',n:'Jog '+(i%6),t:Date.now()-i*1000,x:'mensagem '+i,...(i%5==0?{i:img}:{})});
 ui.view='sala';ui.mv='mesa';render();return ids.length};

(async()=>{const br=await chromium.launch();const errs=[];
const p=await br.newPage({viewport:{width:1400,height:850}});p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'#teste=sala');await W(500);
await p.evaluate(montar);await W(800);

// 1) atualização parcial = mesmo resultado de uma tela nova
const norm=()=>p.evaluate(()=>document.getElementById('app').innerHTML.replace(/\s+/g,' ').replace(/ style="animation-delay: [^"]*"/g,''));
const igual=async rot=>{await p.evaluate(()=>render());const a=await norm();
 const b=await p.evaluate(()=>{document.getElementById('app').innerHTML='';render();return document.getElementById('app').innerHTML.replace(/\s+/g,' ').replace(/ style="animation-delay: [^"]*"/g,'')});
 if(a!==b){let i=0;while(i<a.length&&a[i]===b[i])i++;console.log('   1ª diferença em',i,'\n   parcial:',a.slice(Math.max(0,i-80),i+160).replace(/data:image[^"]{20}[^"]*/g,'data:…'),'\n   nova:   ',b.slice(Math.max(0,i-80),i+160).replace(/data:image[^"]{20}[^"]*/g,'data:…'))}
 return a===b};
ok(await igual(),'quadro igual ao de uma tela nova (estado inicial)');
await p.evaluate(()=>{R.st.P2AAAA={...R.st.P2AAAA,hp:7};render()});ok(await igual(),'igual após jogador perder vida');
await p.evaluate(()=>{const b=bd();b.wins.push({id:'wnovo',t:'note',x:50,y:1300,w:300,h:200,z:99,txt:'nova nota'});render()});ok(await igual(),'igual após adicionar janela');
await p.evaluate(()=>{const b=bd();b.wins=b.wins.filter(w=>w.id!='w3'&&w.id!='wn1');render()});ok(await igual(),'igual após remover janelas');
await p.evaluate(()=>{bd().wins.find(w=>w.id=='w1').mn=true;render()});ok(await igual(),'igual após minimizar janela');
await p.evaluate(()=>{R.chat.push({id:'zz1',p:'P1AAAA',n:'Jog 1',t:Date.now(),x:'oi mestre'});paintChat();render()});ok(await igual(),'igual após mensagem de chat');

// 2) o que não mudou não é recriado (imagens, janelas)
await p.evaluate(()=>{window.__img=document.querySelector('[data-wid=wn0] img');window.__w=document.querySelector('[data-wid=w0]');window.__pj=document.querySelector('[data-wid=wp0]');
 R.st.P0AAAA={...R.st.P0AAAA,hp:11};render()});
const idt=await p.evaluate(()=>({img:window.__img===document.querySelector('[data-wid=wn0] img'),ficha:window.__w===document.querySelector('[data-wid=w0]'),pj:window.__pj===document.querySelector('[data-wid=wp0]'),pjTxt:/11\/60/.test(document.querySelector('[data-wid=wp0]').textContent)}));
ok(idt.img&&idt.ficha&&idt.pj,'imagem da nota e janelas continuam os mesmos elementos (não foram recriados)');
ok(idt.pjTxt,'janela do jogador mostra a vida nova (11/60)');

// 3) digitação, foco e rolagem preservados
const est=await p.evaluate(()=>{const t=document.querySelector('[data-wn=wn2]');t.focus();t.value='texto digitado agora';t.setSelectionRange(3,7);
 const wb=document.querySelector('[data-wid=w2] .wb');wb.scrollTop=120;const antes=wb.scrollTop;
 R.st.P3AAAA={...R.st.P3AAAA,hp:9};render();
 return{foco:document.activeElement===t,valor:t.value,sel:[t.selectionStart,t.selectionEnd],scroll:document.querySelector('[data-wid=w2] .wb').scrollTop,antes}});
ok(est.foco&&est.valor=='texto digitado agora','campo de texto mantém foco e o que foi digitado');
ok(est.sel[0]==3&&est.sel[1]==7,'seleção do cursor preservada');
ok(est.scroll==est.antes,'rolagem dentro da janela preservada ('+est.scroll+')');
await p.evaluate(()=>document.activeElement.blur());

// 4) velocidade: atualização parcial vs troca completa
const vel=await p.evaluate(()=>{const med=f=>{const a=[];for(let i=0;i<10;i++){const t=performance.now();f();document.body.offsetHeight;a.push(performance.now()-t)}a.sort((x,y)=>x-y);return a[5]};
 const parcial=med(()=>{R.st.P1AAAA={...R.st.P1AAAA,hp:20+Math.floor(Math.random()*30)};render()});
 const total=med(()=>{R.st.P1AAAA={...R.st.P1AAAA,hp:20+Math.floor(Math.random()*30)};const h=document.getElementById('app');const keep=h.innerHTML;h.innerHTML='';render()});
 return{parcial:+parcial.toFixed(1),total:+total.toFixed(1)}});
console.log('   atualização parcial',vel.parcial,'ms | troca completa',vel.total,'ms');
ok(vel.parcial<=vel.total*1.05&&vel.parcial<40,'atualização parcial não é mais lenta que a completa e leva menos de 40 ms');

// 5) zoom: vários eventos no mesmo quadro viram uma atualização
const zoom=await p.evaluate(async()=>{let n=0;const o=window.setZoom;window.setZoom=function(){n++;return o.apply(this,arguments)};
 const bo=document.getElementById('board'),r=bo.getBoundingClientRect(),z0=zm();
 for(let i=0;i<10;i++)bo.dispatchEvent(new WheelEvent('wheel',{deltaY:-30,clientX:r.left+300,clientY:r.top+300,bubbles:true,cancelable:true}));
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));window.setZoom=o;return{chamadas:n,z0,z1:zm()}});
ok(zoom.chamadas==1&&zoom.z1>zoom.z0,'10 giros da roda no mesmo quadro = 1 atualização de zoom ('+zoom.z0.toFixed(2)+' → '+zoom.z1.toFixed(2)+')');
// 6) janelas fora da tela não são desenhadas
ok(await p.evaluate(()=>getComputedStyle(document.querySelector('#bin>.win')).contentVisibility=='auto'),'janelas do quadro usam content-visibility:auto');

// 7) intervalo adaptativo
const pd=await p.evaluate(()=>{const o={};ract=Date.now();o.ativo=pollDelay();ract=Date.now()-60000;o.parado=pollDelay();ract=Date.now()-300000;o.muitoParado=pollDelay();
 Object.defineProperty(document,'hidden',{value:true,configurable:true});o.oculta=pollDelay();delete document.hidden;rMark();o.volta=pollDelay();return o});
ok(pd.ativo==2000&&pd.parado==3500&&pd.muitoParado==5000&&pd.oculta==8000&&pd.volta==2000,'intervalo: ativo 2s, parado 3,5s, muito parado 5s, aba oculta 8s ('+JSON.stringify(pd)+')');
// loop único, meta a cada 3 ciclos
const lp=await p.evaluate(async()=>{await dbx('PUT','salas/TESTE1/meta',{m:'Mestre',t:1});R.mc=undefined;R.mn=0;
 const cont={meta:0,tick:0};const od=window.dbx,ot=window.tick;
 window.dbx=function(m,pth){if(m=='GET'&&/\/meta$/.test(pth))cont.meta++;return od.apply(this,arguments)};
 for(let i=0;i<7;i++)await tick();window.dbx=od;
 const ci={n:0};window.tick=function(){ci.n++;return ot.apply(this,arguments)};ract=Date.now();startRoom();await new Promise(r=>setTimeout(r,2600));const dentro=ci.n;stopRoom();const ap=ci.n;await new Promise(r=>setTimeout(r,2300));const dep=ci.n;window.tick=ot;
 return{...cont,loop:dentro,parou:dep==ap}});
ok(lp.meta<=3,'consulta "meta" feita só a cada 3 ciclos ('+lp.meta+' em 7)');
ok(lp.loop>=2&&lp.loop<=3,'um único ciclo de consultas em 2,6 s ('+lp.loop+')');
ok(lp.parou,'ao sair da sala as consultas param');
ok(errs.length==0,'sem erros de JavaScript '+errs.join('; '));
await p.close();

// 8) tempo limite: servidor que não responde não trava a sala
const q=await br.newPage({viewport:{width:900,height:700}});const e2=[];q.on('pageerror',e=>e2.push(e.message));
let modo='travar';
await q.route('https://godsfichas-f2b2d-default-rtdb.firebaseio.com/**',async route=>{if(modo=='travar')return;route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"m":"Mestre","t":1}'})});
await q.goto(URL);await W(400);
const t1=await q.evaluate(async()=>{window.__e='';DBX_TO.get=600;DBX_TO.set=600;const t=Date.now();let erro='';try{await dbx('GET','salas/X/meta')}catch(e){erro=e.message}return{erro,ms:Date.now()-t}});
ok(/tempo esgotado/.test(t1.erro)&&t1.ms<1500,'consulta sem resposta termina com erro em ~0,6 s ('+t1.ms+' ms)');
const t2=await q.evaluate(async()=>{R={code:'X',role:'m',name:'M',st:{},fc:{},chat:[],rolls:[]};const t=Date.now();await tick();return{busy:rbusy,ms:Date.now()-t,rede:ui.rnet}});
ok(t2.busy===false&&t2.ms<2500&&t2.rede===false,'ciclo de consultas não fica preso: termina e marca "sem conexão" ('+t2.ms+' ms)');
modo='ok';
const t3=await q.evaluate(async()=>{await tick();return{busy:rbusy,rede:ui.rnet}});
ok(t3.busy===false&&t3.rede===true,'quando a rede volta, reconecta sozinho');
ok(e2.length==0,'sem erros de JavaScript (teste de rede) '+e2.join('; '));
await br.close();console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)})()

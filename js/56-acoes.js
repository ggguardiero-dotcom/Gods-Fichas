/* 56-acoes — Despachante de ações (act) — todos os data-a */
function act(el){const a=el.dataset.a,c=cc(),k=calc(c),d=el.dataset,v=+d.v;
switch(a){
case'adj':{const mx={hp:k.hpM,mn:k.mnM,fe:k.feM}[d.k];hpApply(c,d.k,v,mx);break}
case'full':c.hp=c.mn=c.fe=null;c.gr=5;break;
case'gr':c.gr=c.gr==v?v-1:v;break;
case'at':{const n=(+c.at[d.k]||0)+v;if(n<0||n>k.lim)return;c.at[d.k]=n;break}
case'dom':{const old=c.per[d.n]||0,nv=+el.value;c.per[d.n]=nv;if(nv>old&&(c.tipo||'pers')=='pers'){const q=calc(c);if(q.lock){const m=q.pp>q.ppT?'PP insuficientes ('+q.pp+'/'+q.ppT+')':q.esp>3?'o limite de 3 Especialistas':q.mes>1?'o limite de 1 Mestre':'';if(m){c.per[d.n]=old;$('#res').innerHTML='⚠️ No nível 1 não dá: '+m+'. Esses limites acabam no nível 2.'}}}break}
case'sup':c.sup[+d.i]=el.value;break;
case'sa':ui.sa[d.n]=el.value;return;
case'rolla':roll(d.l,+d.m,d.cid?S.chars.find(x=>x.id==d.cid):c);return;
case'rollsk':{const at=ui.sa[d.n]||d.g;roll(d.n+' ('+A.find(x=>x[0]==at)[1]+')',k.tot[at]+BON[k.lv(d.n)],undefined,[[A.find(x=>x[0]==at)[1],k.tot[at]],[d.n,BON[k.lv(d.n)]]]);return}
case'd50':roll('d50',0);return;
case'd100':rollFree(100);return;
case'd3t':{const on=!d3On();setLS('gods-d3d',on?'1':'0');const b=eid('d3t');if(b)b.classList.toggle('off',!on);$('#res').innerHTML=on?'🧊 Dado 3D ligado.':'🧊 Dado 3D desligado.';return}
case'eqt':ui.eqt=d.t;break;case'tab':{const ts=tabsFor(c).map(x=>x[0]),a=ts.indexOf(ui.tab),b=ts.indexOf(d.t);ui.tanim=(a>=0&&b>a)?'l':(a>=0&&b>=0&&b<a)?'r':'';ui.tab=d.t;break}
case'cbask':if(cbOk())cbAsk();return;
case'cbstart':if(cbOk())cbStart();return;
case'cbnext':if(cbOk())cbNext();return;
case'cbprev':if(cbOk())cbPrev();return;
case'cbend':if(cbOk())cbEnd();return;
case'cbadd':if(cbOk())cbAddNpc();return;
case'cbrm':if(cbOk())cbRemove(d.id);return;
case'cbmv':if(cbOk())cbMove(d.id,+d.d);return;
case'cbt':if(cbOk())cbSetT(d.id,el.value);return;
case'cbroll':cbRoll();return;
case'cbskip':cbSkip();return;
case'cbhide':if(R&&R.cb)ui.iniHide=R.cb.req;iniAlert();return;
case'cbshow':ui.iniHide=null;iniAlert();return;
case'tclr':try{localStorage.removeItem(FK)}catch(e){}$('#res').innerHTML='🗑️ Sala de teste apagada (as fichas de cada perfil continuam).';return;
case'drw':if(R&&R.role=='p'){S.cur=R.charId;ui.drwc=''}if(ui.drw){const dv=eid('drw');if(dv&&!ui.drwX){ui.drwX=1;dv.classList.add('anclose');setTimeout(()=>{ui.drwX=0;ui.drw=false;ui.drwAn='out';render()},250);return}}else ui.drwAn='in';ui.drw=!ui.drw;break;
case'rollh':rollHab(c,+d.i);save();render();return;
case'wrh':{const cc2=S.chars.find(x=>x.id==d.cid);if(cc2){rollHab(cc2,+d.i);save();render()}return}
case'jw':ui.jw=!ui.jw;break;
case'new':ui.menu=false;ui.nm=true;break;
case'menu':ui.menu=!ui.menu;break;
case'selc':if(S.chars.some(x=>x.id==d.id)){S.cur=d.id;ui.hi=0;ui.menu=false}break;
case'newx':ui.nm=false;break;case'rndopen':ui.nm=false;rndOpen();break;
case'newt':{ui.nm=false;const n=ncT(d.t);S.chars.push(n);S.cur=n.id;ui.tab='geral';ui.hi=0;break}
case'del':ui.menu=false;ui.cf={t:'del'};break;
case'cfno':ui.cf=null;break;
case'cfok':{const q=ui.cf;ui.cf=null;if(!q)break;if(q.t=='del'){bkSnap('antes de excluir',true);const own=c.tipo=='pet'?S.chars.find(o=>o.id==c.dono&&o.tipo!='pet'):null;S.chars=S.chars.filter(x=>x!=c&&!(c.tipo!='pet'&&x.tipo=='pet'&&x.dono==c.id));if(!S.chars.length)S.chars.push(nc());S.cur=own?own.id:(selChars()[0]||S.chars[0]).id;ui.hi=0;ui.tab=own?'hab':'geral'}else if(q.t=='delh'){c.hab.splice(+q.i,1)}else if(q.t=='delq'){(c[q.l]||[]).splice(+q.i,1);clampRes(c)}else if(q.fn){q.fn()}break}
case'sel':S.cur=el.value;ui.hi=0;break;
case'addpet':{const p=ncT('pet');p.dono=c.id;S.chars.push(p);if(R&&R.role=='p'&&ui.view=='sala')ui.drwc=p.id;else S.cur=p.id;ui.tab='geral';ui.hi=0;break}
case'padj':{const p=S.chars.find(x=>x.id==d.id&&x.tipo=='pet'),kk=['hp','mn','fe'].includes(d.k)?d.k:'hp';if(p){const q=calc(p);hpApply(p,kk,v,{hp:q.hpM,mn:q.mnM,fe:q.feM}[kk])}break}
case'popen':{if(!S.chars.some(x=>x.id==d.id))return;if(R&&R.role=='p'&&ui.view=='sala')ui.drwc=d.id;else S.cur=d.id;ui.tab='geral';ui.hi=0;break}
case'pback':{if(c.dono&&S.chars.some(x=>x.id==c.dono)){if(R&&R.role=='p'&&ui.view=='sala')ui.drwc='';else S.cur=c.dono;ui.tab='hab';ui.hi=0;break}return}
case'addh':c.hab.push({t:d.t,n:'Nova '+d.t,e:'',lim:c.tipo=='pet'?Math.max(6,petPc(c)):30,b:{},d:'',ef:'',o:1});ui.hi=c.hab.length-1;break;
case'hp':ui.hanim='r';ui.hi=((ui.hi||0)-1+c.hab.length)%c.hab.length;break;
case'hn':ui.hanim='l';ui.hi=((ui.hi||0)+1)%c.hab.length;break;
case'hg':ui.hanim=(+d.i>(ui.hi||0))?'l':(+d.i<(ui.hi||0))?'r':'';ui.hi=+d.i;break;
case'pmv':case'phid':case'pshow':case'pdef':return pjAct(d);
case'fxp':{const o=d.t=='hab'?c.hab[+d.i]:c.armas[+d.i];fxGo(fxOf(o));return}
case'fxfile':{const f=el.files&&el.files[0];fxImport(f,d.t,+d.i);return}
case'fxdel':{const o=d.t=='hab'?c.hab[+d.i]:c.armas[+d.i];if(o){o.sndf='';o.sndn='';delete o.sndg;if(o.snd=='meu')o.snd=''}break}
case'tg':{const h=c.hab[d.i];h.o=h.o?0:1;break}
case'hkt':{const h=c.hab[+d.i];if(h){const on=new Set(hkl(h.dk).map(x=>x[0]));on.has(d.k)?on.delete(d.k):on.add(d.k);h.dk=HK.map(x=>x[0]).filter(x=>on.has(x)).join('')}break}
case'delh':ui.cf={t:'delh',i:d.i};break;
case'buy':{const h=c.hab[d.i],it=COST[h.t=='Tolki'?'T':'A'][d.n];let q=(h.b[d.n]||0)+v;q=Math.max(0,it[3]?Math.min(1,q):q);if(q)h.b[d.n]=q;else delete h.b[d.n];break}
case'fmt':{const t=eid(d.for);if(t)applyFmt(t,d.f);return}
case'fprev':{const t=eid(d.for),p=eid(d.for+'-p');if(!t||!p)return;p.style.display='none';t.style.display='';t.focus();try{t.setSelectionRange(t.value.length,t.value.length)}catch(_){}return}
case'pimg':{const f=el.files[0];if(!f)return;imgFile(f,+d.m||300,.78,u=>{if(!u)return;try{sp(c,d.p,u)}catch(e){return}save();render()});return}
case'pimgx':try{sp(c,d.p,'')}catch(e){}break;
case'lb':ui.lb=d.p;break;
case'wimg':{const f=el.files&&el.files[0],o=bd().wins.find(x=>x.id==d.w);if(!f||!o)return;wiFile(o,f,()=>{save();render()});return}
case'wnt':{const o=bd().wins.find(x=>x.id==d.w);if(o)o.nt=!!el.checked;break}
case'wisz':{const o=bd().wins.find(x=>x.id==d.w);if(o){o.w=Math.round(Math.max(110,Math.min(BW-(o.x||0),(+o.w||320)*(+d.d>0?1.25:.8))));o.h=wiH(o)}break}
case'wirat':{const o=bd().wins.find(x=>x.id==d.w);if(o&&+o.ar0){o.ar=o.ar0;o.h=wiH(o)}break}
case'wimgx':{const o=bd().wins.find(x=>x.id==d.w);if(o)o.img='';break}
case'ocopen':ui.ocm=true;ui.ocq='';break;
case'ocx':ui.ocm=false;break;
case'ocpick':if(d.n===''||ocFind(d.n))c.ocup=d.n===''?'':ocFind(d.n).n;ui.ocm=false;break;
case'occust':{const v=xs((eid('ocu')||{}).value||'',60).trim();if(v){c.ocup=v;ui.ocm=false}else return;break}
case'ocinfo':{const o=el.closest('.clopt');if(o)o.classList.toggle('open');return}
case'gopen':ui.gm=true;break;
case'gx':ui.gm=false;break;
case'gpick':if(d.g===''||godFind(d.g))c.deus=d.g===''?'':godFind(d.g).n;ui.gm=false;break;
case'gcust':{const v=xs((eid('gcu')||{}).value||'',60).trim();if(!v)return;c.deus=v;ui.gm=false;break}
case'gread':ui.gd=d.g;break;
case'grx':ui.gd=null;break;
case'ropen':ui.rm=true;ui.rmo=!!d.o;break;
case'rx':ui.rm=false;break;
case'rpick':if(RACAS[d.r]!=null||d.r=='Outra')c.raca=d.r;ui.rm=false;break;
case'rread':ui.rrd=d.r;break;
case'rrx':ui.rrd=null;break;
case'clopen':ui.clm=true;break;
case'clx':ui.clm=false;break;
case'noop':return;
case'clpick':if(CL[d.c])c.classe=d.c;ui.clm=false;break;
case'lbx':ui.lb=null;break;
case'tgl':sp(c,d.p,!gp(c,d.p));break;
case'addn':c.notas.push({n:'Nova anotação',txt:'',img:'',cl:false});break;
case'addr':c.rel.push({n:'',img:'',st:0,d:'',g:d.g||''});break;case'addrg':{const id='g'+Date.now().toString(36);c.relG.push({id,n:'Nova pasta'});break}case'rgt':{const x=c.relG.find(x=>x.id==d.id);if(x)x.x=x.x?0:1;break}case'rgd':c.rel.forEach(r=>{if(r.g==d.id)r.g=''});c.relG=c.relG.filter(x=>x.id!=d.id);break;case'relg':{const r=c.rel[+d.i];if(r)r.g=el.value;break}
case'neg':{const r=c.rel[+d.i];if(r)r.st=Math.max(-10,Math.min(10,(+r.st||0)+(+d.v)));break}
case'star':{const r=c.rel[+d.i];if(r){const s=+d.s,cur=+r.st||0;r.st=cur<0?(-cur===s?cur+1:-s):(cur===s?s-1:s)}break}
case'addw':c.armas.push({n:'',d:'',x:'',img:''});break;
case'delw':c.armas.splice(+d.i,1);break;
case'rolat':rollAtq(c.armas[+d.i],c);save();render();return;case'rolld':rollDmg(c.armas[+d.i],c);save();render();return;
case'wrf':rfWeapon(c,+d.i);break;
case'wra':{const t=S.chars.find(x=>x.id==d.cid),w=t&&t.armas[+d.i];if(w){rollAtq(w,t);save();render()}return}case'wrw':{const t=S.chars.find(x=>x.id==d.cid),w=t&&t.armas[+d.i];if(w){rollDmg(w,t);save();render()}return}
case'wrfp':{const t=S.chars.find(x=>x.id==d.cid);rfWeapon(t,+d.i);save();render();return}
case'mvs':ui.pgs=d.k+':'+d.i;render();return;
case'rfs':{const h=c.hab[+d.i];if(h&&!h.rfp&&el.value)h.rf=el.value;break}
case'rfx':{const t=S.chars.find(x=>x.id==(d.cid||c.id));if(t)rfToggle(t,+d.i);break}
case'foto':{const f=el.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,320/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=im.width*s;cv.height=im.height*s;cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);c.foto=cv.toDataURL('image/jpeg',.8);save();render()};im.src=r.result};r.readAsDataURL(f);return}
case'bk':ui.menu=false;ui.modal=1;ui.mt='exp';prep();break;case'mclose':ui.modal=0;break;
case'mtab':ui.mt=d.t;if(d.t=='exp')prep();if(d.t=='bk'){ui.bkl=null;bkLoad()}break;case'bknow':bkSnap('manual',true).then(bkLoad);return;case'bkr':ui.cf={t:'fn',msg:'Restaurar este backup? As fichas atuais serão substituídas (o estado atual fica guardado como backup).',fn:()=>bkRestore(+d.t)};break;case'bkd':bkDown(+d.t);return;case'bkx':BK.del(+d.t).then(bkLoad);return;case'bkm':ui.menu=false;ui.modal=1;ui.mt='bk';ui.bkl=null;bkLoad();break;
case'xs':ui.xs=el.value;prep();break;
case'xf':ui.xf=el.checked;prep();break;
case'baixar':baixar();return;
case'mcopy':{const t=$('#'+d.t),s=$('#mst');t.focus();t.select();const ok=()=>s.textContent='✅ Copiado!',fb=()=>{try{document.execCommand('copy')?ok():s.textContent='Toque e segure no texto para copiar.'}catch(e){s.textContent='Selecione o texto e copie manualmente.'}};try{navigator.clipboard.writeText(t.value).then(ok,fb)}catch(e){fb()}return}
case'mimp':doImport($('#mi').value);return;
case'mbo':ui.mbk=1;break;case'mbx':ui.mbk=0;break;case'mbj':mesaBaixar('json');return;case'mbt':mesaBaixar('txt');return;case'mbs':ui.mbs=el.checked?1:0;return;case'mbf':{const f=el.files[0];el.value='';if(f)mesaRestaurar(f);return}case'ifile':{const f=el.files[0];if(!f)return;const r=new FileReader();r.onload=()=>doImport(r.result);r.readAsText(f);return}
case'edr':ui.ed=d.k;break;
case'edc':ui.ed=null;break;
case'edset':{const r=$('#edv').value;if(r===''||isNaN(+r))return;c.mod[ui.ed]=Math.max(0,Math.round(+r))-k[ui.ed+'B'];break}
case'edd':{const n=Math.round(+$('#edq').value||0);if(!n)return;const b=k[ui.ed+'B'];c.mod[ui.ed]=Math.max(-b,(+c.mod[ui.ed]||0)+n*(+d.s));break}
case'edrs':c.mod[ui.ed]=0;c.modn[ui.ed]='';break;
case'eqon':c[d.l][+d.i].on=el.checked;clampRes(c);break;
case'addi':if(Array.isArray(c[d.l]))c[d.l].push({n:'',d:'',img:''});break;
case'addq':c[d.l].push({n:'',ca:0,d:'',on:true,img:''});break;
case'delq':ui.cf={t:'delq',l:d.l,i:d.i};break;
case'livro':ui.menu=false;ui.lvm=null;lvPrev=null;ui.view=ui.view=='livro'?'':'livro';ui.lvq='';window.scrollTo(0,0);break;case'lvc':ui.lvm=d.s;ui.lvmA=1;break;case'lvcx':ui.lvm=null;break;case'clg':ui.menu=false;render();clOpen();return;case'chx':{const v=document.getElementById('clg');if(v)v.remove();return}case'lvz':{const old=document.getElementById('lvz');if(old){old.remove();return}const v=document.createElement('div');v.id='lvz';v.innerHTML='<img src="'+LVMAP+'" alt="Mapa de Esperia" draggable="false"><button type="button" data-a="lvzx">✕</button><div class="lvzh">Scroll: zoom · Segure o botão direito e arraste: mover · Duplo clique: centralizar</div>';document.body.appendChild(v);lvzInit(v);return}case'lvzx':{const v=document.getElementById('lvz');if(v)v.remove();return}case'lvs':ui.lv=d.s;ui.lvq='';break;case'sala':ui.menu=false;ui.view=ui.view=='sala'?'':'sala';if(ui.view=='sala')ui.unread=0;break;
case'srole':ui.sr=d.r;ui.serr='';break;
case'sdb':salvarDb();return;
case'sdbreset':setLS('gods-db','');ui.sinfo='';ui.sr='';break;
case'sfm':criarSala();return;
case'shs':toggleHs();return;
case'sfr':reentrarMestre();return;
case'sfj':entrarSala();return;
case'sout':sairSala(false);return;
case'sexit':ui.cf={t:'fn',msg:'Sair sem encerrar? A sala continua existindo e você poderá reentrar com o código.',fn:()=>sairSala(false)};break;
case'sclose':ui.cf={t:'fn',msg:'Encerrar a sala para todos? Os dados da sala (chat, dados, fichas dos jogadores) serão apagados. Antes, guardo um backup da mesa em 🛟 Backups.',fn:async()=>{try{const o=await mesaPack(false);await bkSnap('mesa ao encerrar',true,o)}catch(e){}sairSala(true)}};break;
case'schar':R.charId=el.value;saveR();break;
case'scopy':copiarConv();return;
case'mq':return;
case'mm':return;
case'mf':abrirFicha(d.p,d.e);return;
case'mfx':ui.mf=null;break;
case'mrm':ui.cf={t:'fn',msg:'Remover '+(((R&&R.st)||{})[d.p]||{}).n+' da sala?',fn:()=>removerJ(d.p)};break;
case'csend':sendChat();return;
case'cimg':{const f=el.files[0];el.value='';if(f)sendChatImg(f);return}
case'mrv':ui.mrv=!!el.checked;setLS('gods-mrv',ui.mrv?'1':'0');return;
case'msec':ui.msec=!!el.checked;setLS('gods-msec',ui.msec?'1':'0');return;
case'rsec':{const r=(R.rolls||[]).find(x=>x.id==d.id);if(R&&R.role=='m'&&r)dbx('PATCH','salas/'+R.code+'/rolls/'+d.id,{sec:r.sec?0:1}).then(pollExtras).catch(()=>{});return}
case'rdel':if(R&&R.role=='m'&&/^[-\w]{3,40}$/.test(d.id))dbx('DELETE','salas/'+R.code+'/rolls/'+d.id).then(pollExtras).catch(()=>{});return;
case'cdel':if(R&&R.role=='m'&&/^[-\w]{3,40}$/.test(d.id)){const mm=(R.chat||[]).find(x=>x.id==d.id);if(mm&&/^[-\w]{3,40}$/.test(mm.i||''))dbx('DELETE','salas/'+R.code+'/imgs/'+mm.i).catch(()=>{})}if(R&&R.role=='m'&&/^[-\w]{3,40}$/.test(d.id))dbx('DELETE','salas/'+R.code+'/chat/'+d.id).then(pollExtras).catch(()=>{});return;
case'reye':{const r=(R.rolls||[]).find(x=>x.id==d.id);if(R&&R.role=='m'&&r)dbx('PATCH','salas/'+R.code+'/rolls/'+d.id,{rv:r.rv?0:1}).then(pollExtras).catch(()=>{});return}
case'rclr':ui.cf={t:'fn',msg:'Apagar todo o histórico de dados?',fn:()=>{dbx('DELETE','salas/'+R.code+'/rolls').then(pollExtras).catch(()=>{})}};break;
case'mview':ui.mv=d.m;break;
case'wa':ui.wa=true;break;
case'wax':ui.wa=false;break;
case'snfile':{const fs=[...(el.files||[])].filter(sndIs);if(fs.length)sndImport(fs,false);el.value='';return}
case'spop':ui.spop=!ui.spop;break;
case'smute':ui.smute=!ui.smute;setLS('gods-smute',ui.smute?'1':'0');if(ui.smute)sndStopAll();else toast('🔊 Sons do mestre ligados',2000);break;
case'snplay':sndPlay(d.id);return;
case'snprev':sndPreview(d.id);return;
case'snloop':{const x=bd().sounds.find(s=>s.id==d.id);if(x){x.loop=x.loop?0:1;save()}break}
case'snren':ui.snren=ui.snren==d.id?'':d.id;if(ui.snren)setTimeout(()=>{const i=eid('snin');if(i){i.focus();i.select()}},60);break;
case'sndel':{const x=bd().sounds.find(s=>s.id==d.id);if(x){ui.cf={t:'fn',msg:'Apagar o som "'+x.name+'"?',fn:()=>sndDelete(d.id)}}break}
case'snstop':sndStopBroadcast();return;
case'sndlist':return;
case'wadd':ui.wa=false;if(d.t=='chat')ui.unread=0;addWin(d.t,d.i);break;
case'wx':{const b=bd();b.wins=b.wins.filter(x=>x.id!=d.w);break}
case'nimgr':{const h=nHold(c,d.k);if(h.o){h.o[h.p]=null;(h.o[h.x]||[]).forEach(e=>{if(e)delete e.p})}break}
case'nimgx':{const h=nHold(c,d.k);if(!h.o)break;const j=+d.j;if(j<0){const ex=Array.isArray(h.o[h.x])?h.o[h.x]:[],n=ex.shift();h.o[h.i]=n?n.s:'';h.o[h.p]=n&&n.p?n.p:null;h.o[h.x]=ex}else if(Array.isArray(h.o[h.x]))h.o[h.x].splice(j,1);break}
case'nimgadd':{const fs=[...(el.files||[])].filter(f=>/^image\//.test(f.type)),k=d.k;if(!fs.length)return;let n=0;(async()=>{for(const f of fs){const u=await new Promise(r=>imgFile(f,800,.78,r));if(u&&nimgPush(c,k,u))n++}if(n)save();render();if(n<fs.length)try{$('#res').innerHTML='⚠️ Limite de '+NIMG_MAX+' imagens por anotação.'}catch(_){}})();return}
case'wpin':{const o=bd().wins.find(x=>x.id==d.w);if(o){o.fx=o.fx?0:1;if(o.fx)o.f=null}break}
case'wfmin':{const o=bd().wins.find(x=>x.id==d.w);if(o&&o.f)o.f.mn=!o.f.mn;break}
case'wmin':{const o=bd().wins.find(x=>x.id==d.w);if(o)o.mn=!o.mn;break}
case'wpj':{const o=bd().pj;o.hide=!o.hide;break}
case'wpjmin':{const o=bd().pj;o.mn=!o.mn;break}
case'worg':organizar();break;
case'wz':{const z=zm();setZoom(+d.d?z*(+d.d>0?1.25:.8):1);return}
case'mpj':ui.wa=false;addWin('pj',d.p);break;
case'mpa':{const n=Math.max(1,Math.min(999,Math.round(Math.abs(+(ui.pq||{})[adjKey(d.p,d.k,d.e)])||1)));ajustar(d.p,d.k,n*(+d.s),d.e);return}
case'mpg':{const s=((R&&R.st)||{})[d.p]||{},g=Math.max(0,Math.min(5,+s.gr||0)),v=+d.v;ajustar(d.p,'gr',v==g?-1:v-g);return}
case'wopen':if(S.chars.some(x=>x.id==d.cid)){S.cur=d.cid;ui.view='';ui.tab='geral';ui.hi=0}break;
case'wq':{const t=S.chars.find(x=>x.id==d.cid);if(t)adjC(t,d.k,v);break}
case'wm':{const t=S.chars.find(x=>x.id==d.cid),e=eid('wv-'+d.cid+'-'+d.k),n=Math.round(Math.abs(+(e&&e.value)||0));if(!t||!n)return;adjC(t,d.k,n*(+d.s));break}
case'caset':{const v=el.value===''?NaN:Math.round(+el.value);if(Number.isFinite(v)){const y=caKey(c);c[y]=(+c[y]||0)+(Math.max(0,v)-k.ca)}break}case'careset':c[caKey(c)]=0;break;case'cainfo':ui.cai=1;break;case'caix':ui.cai=0;break;
case'wu':{const t=S.chars.find(x=>x.id==d.cid),h=t&&t.hab[+d.i];if(!h)break;const key=habInfo(h).mile?'fe':'mn',antes=t[key];usarW(d);if(t[key]!==antes&&hkRoll(h)){const um=$('#res').innerHTML;rollUse(t,+d.i);$('#res').innerHTML=um+'<br>'+$('#res').innerHTML}break}case'ppsel':case'ppdd':case'ppr':case'pu':case'ppadv':return ppAct(el,d);
case'wsk':{const t=S.chars.find(x=>x.id==d.cid),s=el.value;if(!t||!s)return;const kk=calc(t),at=A.find(([a])=>SK[a].split(',').includes(s))||A[0];roll(t.nome+' — '+s+' ('+at[1]+')',kk.tot[at[0]]+BON[kk.lv(s)],t,[[at[1],kk.tot[at[0]]],[s,BON[kk.lv(s)]]]);el.value='';return}
case'hfile':{const f=el.files[0],s=$('#hst');if(!f)return;if(f.size>2e6){if(s)s.textContent='❌ Arquivo grande demais (máx. 2 MB).';return}const r=new FileReader();r.onload=()=>{const t=String(r.result||'').replace(/^﻿/,'').trim();if(!t){if(s)s.textContent='❌ O arquivo está vazio ou não é texto.';return}const had=!!(c.hist&&c.hist.trim());c.hist=had?c.hist.replace(/\s+$/,'')+'\n\n'+t:t;save();render();const m=$('#hst');if(m)m.textContent=had?'✅ Texto adicionado ao final da história.':'✅ História importada.'};r.onerror=()=>{if(s)s.textContent='❌ Não consegui ler o arquivo.'};r.readAsText(f);return}
case'adjm':{const mx={hp:k.hpM,mn:k.mnM,fe:k.feM}[d.k],n=Math.round(Math.abs(+$('#v'+d.k).value||0));if(!n)return;hpApply(c,d.k,n*(+d.s),mx);break}
case'usar':{const h=c.hab[d.i],mile=h.t=='Milagre',key=mile?'fe':'mn',mx=mile?k.feM:k.mnM,cur=c[key]??mx,rfx=mile?0:rfPend(h),custo=(mile?1:Math.floor(pcOf(h)/4))+rfx,rn=mile?'Fé':'Mana';
if(cur<custo){$('#res').innerHTML=`⚠️ <b>${E(h.n)}</b>: ${rn} insuficiente (você tem ${cur}, custa ${custo}).`;return}
c[key]=cur-custo;habFx(h);const rfN=rfAsp(h),rfOn=!!rfN&&!mile;if(rfOn){h.rfp=1;if(!rfAuto(h)){h.rf='';h.rfp=0}}const um=`✨ <b>${E(h.n)}</b>${rfOn?' com Reforço ⚡ ('+E(rfN)+')':''} usada: −${custo} ${rn} (restam ${c[key]}/${mx})`;$('#res').innerHTML=um;
/* se a habilidade tem rolagem configurada (dado + atributo + perícia), lança junto com o uso */
if(hkRoll(h)){rollUse(c,+d.i);$('#res').innerHTML=um+'<br>'+$('#res').innerHTML}break}
case'snd':try{localStorage.setItem('gods-mute',rMuted()?'0':'1')}catch(e){}if(!rMuted()){uClick()}break;case'theme':thOpen();return
}save();render()}

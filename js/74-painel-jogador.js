/* 74-painel-jogador — sala (jogador): painel "Meu personagem" com ficha resumida, rolagem e habilidades */
/* janelas da sala (jogador): ordem e quais estão abertas ficam guardadas neste aparelho */
const PJ={me:'🧍 Meu personagem',c:'💬 Chat',d:'🎲 Histórico de dados',p:'👥 Painel dos Jogadores'},PJ_IDS=Object.keys(PJ);
ui.pord=(getLS('gods-pord')||(getLS('gods-pps')==='r'?'c,d,p,me':'')).split(',').filter(x=>PJ[x]);ui.phid=(getLS('gods-phid')||'').split(',').filter(x=>PJ[x]);
const pjOrd=()=>{const o=(ui.pord||[]).filter(x=>PJ[x]);PJ_IDS.forEach(x=>{if(!o.includes(x))o.push(x)});return o},pjVis=()=>pjOrd().filter(x=>!(ui.phid||[]).includes(x));
const pjSave=()=>{setLS('gods-pord',pjOrd().join(','));setLS('gods-phid',(ui.phid||[]).join(','))};
const pjHead=(id,vis)=>{const i=vis.indexOf(id);return`<div class="fl phd"><b style="flex:1;min-width:0">${PJ[id]}</b><span class="pctl"><button class="sm" data-a="pmv" data-p="${id}" data-d="-1" title="Mover esta janela para antes" ${i<=0?'disabled':''}>◀</button><button class="sm" data-a="pmv" data-p="${id}" data-d="1" title="Mover esta janela para depois" ${i>=vis.length-1?'disabled':''}>▶</button><button class="sm" data-a="phid" data-p="${id}" title="Fechar esta janela (reabra pelo botão lá em cima)">✕</button></span></div>`};
function pjGrid(aj){const vis=pjVis();if(!vis.length)return'<div class="card" style="margin:0"><small class="mut">Nenhuma janela aberta. Use os botões “＋” lá em cima para abrir de novo.</small></div>';
const bodies={me:()=>`<div class="pb" data-keep="pme">${painelEu()}</div>`,c:()=>`<div class="pb">${chatBox('flex:1;min-height:60px')}</div>`,d:()=>`<div class="pb">${diceBox('flex:1;min-height:60px')}</div>`,p:()=>`<div id="plist" class="pl-list">${playersInner()}</div>${aj}`};
return`<div class="pgrid" style="grid-template-columns:${vis.map(x=>x=='me'?'minmax(0,1.2fr)':'minmax(0,1fr)').join(' ')}">${vis.map(id=>`<div class="card pn ${id}"${id=='c'?' data-dc="1"':''}>${pjHead(id,vis)}${bodies[id]()}</div>`).join('')}</div>`}
/* botões para reabrir janelas fechadas e voltar ao padrão */
function pjRestore(){const h=ui.phid||[],mud=h.length||pjOrd().join()!=PJ_IDS.join();if(!mud)return'';return h.map(id=>`<button class="sm pjr" data-a="pshow" data-p="${id}" ${id=='c'?'id="pchatr"':''} title="Abrir de novo">＋ ${PJ[id]}${id=='c'&&ui.unread?'<small> '+ui.unread+'</small>':''}</button>`).join('')+`<button class="sm pjr" data-a="pdef" title="Mostrar todas as janelas na ordem original">↺ Padrão</button>`}
function pjAct(d){const id=d.p;
if(d.a=='pmv'){const o=pjOrd(),vis=pjVis(),i=vis.indexOf(id),j=i+(+d.d>0?1:-1);if(i<0||j<0||j>=vis.length)return;const a=o.indexOf(vis[i]),b=o.indexOf(vis[j]);[o[a],o[b]]=[o[b],o[a]];ui.pord=o}
else if(d.a=='phid'){if(!(ui.phid||[]).includes(id))ui.phid=[...(ui.phid||[]),id]}
else if(d.a=='pshow'){ui.phid=(ui.phid||[]).filter(x=>x!=id);if(id=='c'){ui.unread=0;try{badgeUpd()}catch(e){}}}
else if(d.a=='pdef'){ui.pord=[];ui.phid=[]}
pjSave();render()}
const ADV=[[0,'Normal'],[1,'⬆️ Vantagem'],[-1,'⬇️ Desvantagem']],advN=v=>v>0?'com vantagem (2 dados, vale o maior)':v<0?'com desvantagem (2 dados, vale o menor)':'';
function ppAdvSync(){document.querySelectorAll('.ppadv [data-a=ppadv]').forEach(b=>b.classList.toggle('on',+b.dataset.v==(ui.adv|0)));const g=document.getElementById('ppgoadv');if(g)g.textContent=advN(ui.adv|0)}
const ppS=()=>ui.pp||(ui.pp={a:'',s:''});
const ppChar=()=>R&&S.chars.find(x=>x.id==R.charId);
const ppBar=(cid,key,lb,cur,mx,col)=>`<div class="ppb"><div class="bl"><b>${lb}</b><span class="ppq">${[-5,-1,1,5].map(v=>`<button class="sm" data-a="wq" data-cid="${cid}" data-k="${key}" data-v="${v}">${v>0?'+'+v:v}</button>`).join('')}</span><span>${cur}/${mx}</span></div><div class="bt"><i style="width:${mx?Math.max(0,Math.min(100,cur/mx*100)):0}%;background:var(--${col})"></i></div></div>`;
function ppRolador(c,k){const p=ppS(),sk=skl(c),tr=sk.filter(s=>k.lv(s)>0).sort((a,b)=>k.lv(b)-k.lv(a)||a.localeCompare(b)),ot=sk.filter(s=>k.lv(s)<=0);
if(p.s&&!sk.includes(p.s))p.s='';const at=p.a||(p.s?dfaS(p.s):A[0][0]),a=A.find(x=>x[0]==at)||A[0],bs=p.s?BON[k.lv(p.s)]:0,tot=k.tot[a[0]]+bs,mo=modOf(c),cid=E(c.id);
const lbA=`${a[2]} ${a[1]} <small>${k.tot[a[0]]}</small>`,lbS=p.s?`${E(p.s)} <small>${k.lv(p.s)>0?'+'+BON[k.lv(p.s)]:'sem treino'}</small>`:'<span class="mut">— sem perícia —</span>';
return`<div class="ppr"><b>🎲 Rolar dado</b><div class="g2"><label><small>Atributo</small><button type="button" class="ppdd" data-a="ppdd" data-k="a"><span>${lbA}</span><i>▾</i></button></label><label><small>Perícia</small><button type="button" class="ppdd" data-a="ppdd" data-k="s"><span>${lbS}</span><i>▾</i></button></label></div><div class="g2 ppmod"><label title="Bônus temporário (buff) somado às rolagens"><small>⬆️ Buff (+)</small><input type="number" data-b="mb" data-cid="${cid}" value="${Math.round(+c.mb)||0}" step="1" inputmode="numeric"></label><label title="Penalidade temporária (debuff) subtraída das rolagens"><small>⬇️ Debuff (−)</small><input type="number" data-b="md" data-cid="${cid}" value="${Math.round(+c.md)||0}" step="1" inputmode="numeric"></label></div><div class="ppadv">${ADV.map(([v,n])=>`<button type="button" class="sm${v==(ui.adv|0)?' on':''}" data-a="ppadv" data-v="${v}">${n}</button>`).join('')}</div><button class="ppgo" data-a="ppr" title="Rola d50 + atributo + perícia + modificador (${a[1]} ${k.tot[a[0]]}${p.s?' + '+E(p.s)+' '+bs:''}${mo?(mo>0?' + buff ':' − debuff ')+Math.abs(mo):''} = ${tot+mo<0?'−':'+'}${Math.abs(tot+mo)})">🎲 Rolar d50<small id="ppgoadv">${advN(ui.adv|0)}</small></button></div>`}
/* lista suspensa do rolador (no estilo do site, compacta) */
function ppMenuX(){const m=document.getElementById('ppmenu');if(m)m.remove();document.removeEventListener('keydown',ppKey,true)}
function ppKey(e){if(e.key=='Escape')ppMenuX()}
function ppMenu(btn,k){const had=document.getElementById('ppmenu'),same=had&&had.dataset.k==k;ppMenuX();if(same)return;const c=ppChar();if(!c)return;const kk=calc(c),p=ppS(),sk=skl(c);
const cur=k=='a'?(p.a||(p.s?dfaS(p.s):A[0][0])):(p.s||''),row=(v,t,r)=>`<div class="pm-i${v==cur?' on':''}" data-v="${E(v)}"><span>${t}</span>${r?`<small>${r}</small>`:''}</div>`;let h='';
if(k=='a')h=A.map(x=>row(x[0],`${x[2]} ${x[1]}`,kk.tot[x[0]])).join('');
else{const tr=sk.filter(x=>kk.lv(x)>0).sort((a,b)=>kk.lv(b)-kk.lv(a)||a.localeCompare(b)),ot=sk.filter(x=>kk.lv(x)<=0);h=row('','— sem perícia —','')+(tr.length?'<div class="pm-h">Treinadas</div>'+tr.map(x=>row(x,E(x),'+'+BON[kk.lv(x)])).join(''):'')+(ot.length?'<div class="pm-h">Sem treino</div>'+ot.map(x=>row(x,E(x),'')).join(''):'')}
const m=document.createElement('div');m.id='ppmenu';m.dataset.k=k;m.innerHTML=h;document.body.appendChild(m);
const r=btn.getBoundingClientRect(),vh=innerHeight,below=vh-r.bottom,up=below<200&&r.top>below;m.style.minWidth=Math.max(r.width,170)+'px';m.style.left=Math.max(4,Math.min(r.left,innerWidth-m.offsetWidth-4))+'px';
if(up){m.style.bottom=(vh-r.top+3)+'px';m.style.maxHeight=Math.min(250,r.top-10)+'px'}else{m.style.top=(r.bottom+3)+'px';m.style.maxHeight=Math.min(250,below-10)+'px'}
const a=m.querySelector('.on');if(a)a.scrollIntoView({block:'nearest'});document.addEventListener('keydown',ppKey,true);
m.addEventListener('click',e=>{const it=e.target.closest('.pm-i');if(!it)return;const v=it.dataset.v;p[k]=v;if(k=='s'&&v)p.a=dfaS(v);ppMenuX();render()})}
document.addEventListener('pointerdown',e=>{if(document.getElementById('ppmenu')&&!e.target.closest('#ppmenu,.ppdd'))ppMenuX()},true);
window.addEventListener('scroll',e=>{if(document.getElementById('ppmenu')&&!(e.target&&e.target.closest&&e.target.closest('#ppmenu')))ppMenuX()},true);window.addEventListener('resize',ppMenuX);
/* golpes: habilidades e armas numa grade compacta (como o menu de ataques de um RPG de turnos). O ▶ marca a escolhida e as ações dela ficam embaixo */
function ppMoves(c,cid,k){const H=c.hab.map((x,i)=>['h',i,x]),Wp=(c.armas||[]).map((x,i)=>['w',i,x]).filter(m=>String(m[2].n||m[2].d||'').trim());if(!H.length&&!Wp.length)return'';
let sel=String(ui.pgs||'');if(!H.concat(Wp).some(m=>m[0]+':'+m[1]==sel))sel=(H[0]||Wp[0]).slice(0,2).join(':');
const tile=m=>{const[t,i,x]=m,on=t+':'+i==sel;let nm,chip,no='';
 if(t=='h'){const f=habInfo(x),key=f.mile?'fe':'mn',cur=c[key]??(f.mile?k.feM:k.mnM),cu=f.mc+(f.mile?0:rfPend(x));nm=x.n||'Habilidade';chip='−'+cu+' '+(f.mile?'Fé':'Mana');if(cur<cu)no=' no'}
 else{nm=x.n||'Arma';chip=String(x.d||'').trim()}
 return`<button type="button" class="mvt${on?' on':''}${no}" data-a="mvs" data-k="${t}" data-i="${i}" title="${E(nm)}"><b>${E(nm)}</b>${chip?`<small>${E(chip)}</small>`:''}</button>`};
const grp=(t,l)=>l.length?`<div class="mvh">${t}</div><div class="mvg">${l.map(tile).join('')}</div>`:'';
const[st,si]=sel.split(':'),x=st=='h'?c.hab[+si]:c.armas[+si];let det='';
if(st=='h'){const f=habInfo(x),rn=f.mile?'Fé':'Mana',ef=hkRoll(x),dc=ef&&hkDado(x)?dmgCalc(x,c):null;det=`<div class="phn"><b>${E(x.n)}</b> <small class="mut">${E(x.t)}${x.e&&x.t!='Milagre'?' · '+E(x.e):''}</small>${hkTags(x)}</div>${ef?`<small class="mut">🎲 ${E(hkn(x.dk))}${hkDado(x)?' '+E(dc?dc.parts:x.dm):''}</small>`:''}<div class="phb"><button class="sm" data-a="pu" data-cid="${cid}" data-i="${si}" title="Gasta o custo${ef?' e rola o d50 + atributo + perícia da habilidade':''}">▶ Usar <small>−${f.mc+(f.mile?0:rfPend(x))} ${rn}</small></button>${ef&&hkQ(x)?`<button class="sm" data-a="wrh" data-cid="${cid}" data-i="${si}" style="background:${hkCor(x.dk)};color:#fff" title="${E(hkn(x.dk)+' '+x.dm)}">🎲 Efeito</button>`:''}${rfBtn(cid,si,x,'sm')}</div>`}
else{const dc=String(x.d||'').trim()?dmgCalc({dm:x.d,da:x.da,dp:x.dp},c):null,ok=!!String(x.d||'').trim();const ao=atkOf(x,c);det=`<div class="phn"><b>${E(x.n||'Arma')}</b> <small class="mut">Arma</small></div><small class="mut">🎲 Dado d50 ${E(ao.parts)}</small>${ok?`<small class="mut">💥 Dano ${E(dc?dc.parts:x.d)}</small>`:'<small class="warn">Sem dano: informe o dado na ficha (Equipamento).</small>'}${x.x?`<small class="mut mvx">${E(xs(x.x,160))}</small>`:''}<div class="phb"><button class="sm" data-a="wra" data-cid="${cid}" data-i="${si}" title="Rola o d50 e soma atributo, perícia e Buff/Debuff (com a animação do dado)">🎲 Dado</button>${ok?`<button class="sm" data-a="wrw" data-cid="${cid}" data-i="${si}" title="Rola o dano e soma atributo, perícia e Buff/Debuff">💥 Dano</button>`:''}${k.mnM>0&&ok?`<button class="sm" data-a="wrfp" data-cid="${cid}" data-i="${si}" title="Reforço no ataque básico: ao lançar o dado, desconta 1 Mana e soma +1 dado de dano." style="${+x.rfa?'background:#f5c542;color:#222;font-weight:800':''}">${+x.rfa?'⚡ Reforço ✓':'⚡ Reforço'}</button>`:''}</div>`}
return`<div class="mvb">${grp('✨ Habilidades',H)}${grp('⚔️ Armas',Wp)}<div class="mvd">${det}</div></div>`}
function painelEu(){const c=ppChar();if(!c)return'';const k=calc(c),cid=E(c.id),foto=c.foto&&/^data:image\//.test(c.foto)?`<img src="${c.foto}" class="ppf">`:`<div class="ppf ph">${ICO[c.tipo||'pers']}</div>`;
return`<div class="ppw"><div class="fl" style="gap:10px">${foto}<div style="flex:1;min-width:0"><b style="font-size:18px">${E(c.nome)}</b><br><small>${subt(c,k)}</small></div><div class="ppt"><span class="tag">CA ${k.ca}</span>${+c.pt?`<span class="tag" title="Vida temporária">🛡️ ${+c.pt}</span>`:''}</div></div>`
+ppBar(cid,'hp','❤️ Vida',c.hp??k.hpM,k.hpM,'hp')+ppBar(cid,'mn','🔵 Mana',c.mn??k.mnM,k.mnM,'mn')+ppBar(cid,'fe','🙏 Fé',c.fe??k.feM,k.feM,'fe')
+`<div class="fl" style="gap:6px;margin:6px 0"><b>✨ Graça</b>${[1,2,3,4,5].map(i=>`<span class="pip ${i<=(+c.gr||0)?'on':''}" style="display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px">${i}</span>`).join('')}</div>`
+ppRolador(c,k)+ppMoves(c,cid,k)+`</div>`}
function ppAct(el,d){const c=ppChar(),p=ppS();
if(d.a=='ppdd'){ppMenu(el,d.k);return}
if(d.a=='ppadv'){ui.adv=+d.v;const s=document.getElementById('adv');if(s)s.value=String(ui.adv);ppAdvSync();return}
if(d.a=='ppsel'){p[d.k]=el.value;if(d.k=='s'&&el.value)p.a=dfaS(el.value);render();return}
if(d.a=='ppr'){if(!c)return;const k=calc(c),a=A.find(x=>x[0]==(p.a||(p.s?dfaS(p.s):A[0][0])))||A[0];roll(p.s?`${c.nome} — ${p.s} (${a[1]})`:`${c.nome} — ${a[1]}`,k.tot[a[0]]+(p.s?BON[k.lv(p.s)]:0),c,[[a[1],k.tot[a[0]]]].concat(p.s?[[p.s,BON[k.lv(p.s)]]]:[]));save();return}
if(d.a=='pu'){const t=S.chars.find(x=>x.id==d.cid),h=t&&t.hab[+d.i];if(!h)return;const f=habInfo(h),key=f.mile?'fe':'mn',antes=t[key];usarW(d);
if(t[key]!==antes&&hkRoll(h)){const um=$('#res').innerHTML;rollUse(t,+d.i);$('#res').innerHTML=um+'<br>'+$('#res').innerHTML}save();render()}}

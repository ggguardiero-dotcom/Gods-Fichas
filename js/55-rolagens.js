/* 55-rolagens — Rolagens de dados */
/* modificador temporário do personagem (caixas Buff e Debuff do rolador): buff soma, debuff subtrai */
const modOf=c=>(Math.round(+(c&&c.mb))||0)-Math.abs(Math.round(+(c&&c.md))||0),modTxt=n=>(n>0?'+':'−')+Math.abs(n);
/* pt (opcional) = partes da soma, ex.: [['Força',2],['Atletismo',3]]; o dado 3D mostra cada parte somando ao valor do dado */
function roll(l,m,ch,pt){ch=ch||cc();const bd=(ch&&ch.bd)||{},bn=Math.round(+bd.n)||0,at=A.find(x=>l.endsWith(x[1])||l.endsWith(x[1]+')'));m=+m||0;
let ps=Array.isArray(pt)?pt.map(x=>[String(x[0]),Math.round(+x[1])||0]):null;if(ps){const df=m-ps.reduce((a,x)=>a+x[1],0);if(df)ps.push(['Bônus',df])}else ps=m?[[at?at[1]:'Bônus',m]]:[];
if(bn&&bd.a&&(bd.a=='*'||(at&&at[0]==bd.a))){m+=bn;ps.push(['Bônus',bn]);l+=` [bônus ${bn>0?'+':''}${bn}]`}
const mo=modOf(ch);if(mo){m+=mo;ps.push([mo>0?'Buff':'Debuff',mo]);l+=` [modificador ${modTxt(mo)}]`}
const n=ui.adv?2:1,d=[...Array(n)].map(()=>1+Math.floor(Math.random()*50)),v=ui.adv>0?Math.max(...d):ui.adv<0?Math.min(...d):d[0],t=v+m;
$('#res').innerHTML=`<b>${E(l)}</b>: d50 ${n>1?`(${d.join(', ')}) `:''}<b class="big">${v}</b> ${m<0?'−':'+'} ${Math.abs(m)} = <b class="big">${t}</b> ${v==50?'⭐ Crítico':v==1?'💀 Falha Catastrófica':t>=31?'✅':'⚠️'}`;logRoll({k:'t',l:xs(l,80),d:d,v:v,b:m,t:t,a:ui.adv|0,cn:xs((ch&&ch.nome)||'',30),pt:ps.filter(x=>x[1]).slice(0,5).map(x=>[xs(x[0],18),x[1]])});try{dieRoll({v,d,a:ui.adv|0,t,who:(ch&&ch.nome)||(R?R.name:'Você'),sub:xs(l,60),pt:ps})}catch(e){}return{v,t,m}}
/* características da habilidade: h.dk guarda uma ou mais letras (ex.: 'd', 'bk'); dado/atributo/perícia valem para a habilidade toda */
const HK=[['d','⚔️ Dano'],['c','💚 Cura'],['b','🛡️ Barreira'],['u','⬆️ Buff'],['w','⬇️ Debuff'],['k','⛓️ Controle'],['e','🌀 Efeito']],HKC={d:'bad',c:'hp',b:'mn',u:'fe',w:'bad',k:'mn',e:'acc'};
const hkl=v=>HK.filter(x=>String(v||'').includes(x[0])),hkn=v=>hkl(v).map(x=>x[1]).join(' + ')||'Efeito',hkHas=(h,k)=>String(h&&h.dk||'').includes(k),hkCor=v=>'var(--'+(HKC[(hkl(v)[0]||['d'])[0]])+')';
/* Dano, Cura e Barreira precisam de dado; Buff, Debuff, Controle e Efeito sozinhos (ou entre si) não */
const hkDado=h=>/[dcb]/.test(String(h&&h.dk||'')),hkQ=h=>hkDado(h)&&!!String(h.dm||'').trim(),hkT=h=>!hkDado(h)&&hkl(h.dk).length>0&&!!(h.da||h.dp),hkRoll=h=>hkQ(h)||hkT(h);
const hkTags=h=>hkl(h.dk).length?`<div class="hkt">${hkl(h.dk).map(x=>`<span class="tag">${x[1]}</span>`).join('')}</div>`:'';
function evalD(str){const dd=[];let r=String(str||'').replace(/\s/g,'').replace(/(\d*)d(\d+)/gi,(x,n,f)=>{n=Math.min(+n||1,100);f=Math.max(1,Math.min(+f,1000));let t=0;for(let i=0;i<n;i++){const q=1+Math.floor(Math.random()*f);dd.push(q);t+=q}return t});
if(!r||!/^[+-]?\d+([+-]\d+)*$/.test(r))return null;const t=(r.match(/[+-]?\d+/g)||[]).reduce((a,x)=>a+(+x),0),sd=dd.reduce((a,x)=>a+x,0);return{t,dd,fl:t-sd}}
const evalF=str=>{const o=evalD(str);return o?o.t:null};
function dmgCalc(h,c){const raw=String(h.dm||'').replace(/\s/g,'');if(!c||!raw||!/^[+-]?(\d*d\d+|\d+)([+-](\d*d\d+|\d+))*$/i.test(raw))return null;
const dice=[];let flat=0;(raw.match(/[+-]?(\d*d\d+|\d+)/gi)||[]).forEach(t=>{const m=/^([+-]?)(\d*)d(\d+)$/i.exec(t);if(m){dice.push((m[1]=='-'?'-':dice.length?'+':'')+(m[2]||'1')+'d'+m[3])}else flat+=parseInt(t,10)});
const k=calc(c),at=A.find(x=>x[0]==h.da),av=at?(+(k.tot||{})[h.da]||0):0,sk=(c.tipo||'pers')=='pers'&&h.dp&&skl(c).includes(h.dp)?h.dp:'',sv=sk?(BON[k.lv(sk)]||0):0;
let ex='';if(rfAsp(h)&&rfAuto(h)){const dl=dice.length?dice[0].replace(/^[+-]?\d*d/,''):'6';ex='+1d'+(+dl||rfDef(h))}
const tot=flat+av+sv,txt=dice.join('')+ex+(tot?(tot>0?'+':'−')+Math.abs(tot):'');
const parts=[dice.join('')+ex,flat?(flat>0?'+':'−')+Math.abs(flat)+' fixo':'',at?'+'+av+' '+at[1]:'',sk?'+'+sv+' '+sk:''].filter(Boolean).join(' ');
return{txt:txt||String(flat),parts}}
function hRollBtn(h,i,a,cid,c){if(!hkRoll(h))return'';if(hkT(h)){const at=A.find(x=>x[0]==(h.da||dfaS(h.dp)));return`<button class="${cid?'sm':''}" data-a="${a}" data-i="${i}" ${cid?`data-cid="${cid}"`:''} style="background:${hkCor(h.dk)};color:#fff" title="Teste: d50 + atributo + perícia">🎲 Teste d50${at?' +'+at[1]:''}${h.dp?' +'+E(h.dp):''}</button>`}const at=A.find(x=>x[0]==h.da),dc=c?dmgCalc(h,c):null;return`<button class="${cid?'sm':''}" data-a="${a}" data-i="${i}" ${cid?`data-cid="${cid}"`:''} style="background:${hkCor(h.dk)};color:#fff" title="${dc?E('Lançar '+hkn(h.dk)+': '+dc.parts):'Lançar '+hkn(h.dk)}">🎲 ${hkn(h.dk)} ${dc?E(dc.txt):E(h.dm)+(at?' +'+at[1]:'')+(h.dp?' +'+E(h.dp):'')}</button>`}
function rollFree(n){const a=ui.adv|0,q=a?2:1,d=[...Array(q)].map(()=>1+Math.floor(Math.random()*n)),v=a>0?Math.max(...d):a<0?Math.min(...d):d[0],who=R&&R.role=='m'?'🧙':'🎲';
$('#res').innerHTML=`<b>d${n}</b>${q>1?' ('+d.join(', ')+')':''}: <b class="big">${v}</b>${a>0?' <small>(vantagem)</small>':a<0?' <small>(desvantagem)</small>':''}`;logRoll({k:'f',l:'d'+n,f:n,d:d,v:v,b:0,t:v,a:a})}
/* quiet=true (botão Usar): mostra só o nome da habilidade; o tipo (Dano/Cura/Barreira) e a fórmula só aparecem ao usar o botão 🎲 do efeito */
function rollHab(c,i,quiet){const h=c&&c.hab[i];if(!h||!hkRoll(h))return;
if(hkT(h)){const k=calc(c),pers=(c.tipo||'pers')=='pers',sk=pers&&h.dp&&skl(c).includes(h.dp)?h.dp:'',at=A.find(x=>x[0]==(h.da||(sk?dfaS(sk):'')));if(!at&&!sk)return;roll(c.nome+' — '+h.n+(sk?' · '+sk:'')+' ('+at[1]+')',(+(k.tot||{})[at[0]]||0)+(sk?(BON[k.lv(sk)]||0):0),c,[[at[1],+(k.tot||{})[at[0]]||0]].concat(sk?[[sk,BON[k.lv(sk)]||0]]:[]));return}if(rfAsp(h)&&rfAuto(h)&&!h.rfp){$('#res').innerHTML=`⚠️ <b>${E(h.n)}</b>: Reforço selecionado — clique em ▶ Usar primeiro (a Mana do Reforço é paga ao usar) ou cancele o Reforço.`;return}
const rfOn=!!rfAsp(h)&&rfAuto(h)&&!!h.rfp,dm=rfOn?String(h.dm)+'+1d'+rfFaces(h.dm,rfDef(h)):h.dm;if(rfOn){h.rf='';h.rfp=0}let o=evalD(dm);if(!o){$('#res').innerHTML=`⚠️ <b>${E(h.n)}</b>: valor inválido "${E(h.dm)}". Use algo como 2d6+3.`;return}
const k=calc(c),at=A.find(x=>x[0]==h.da),av=at?(+(k.tot||{})[h.da]||0):0,sk=(c.tipo||'pers')=='pers'&&h.dp&&skl(c).includes(h.dp)?h.dp:'',sv=sk?(BON[k.lv(sk)]||0):0,mo=modOf(c),ad=ui.adv|0;let alt=null;if(ad){const o2=evalD(dm);if(o2){if(ad>0?o2.t>o.t:o2.t<o.t){alt=o.t;o=o2}else alt=o2.t}}const t=o.t+av+sv+mo,al=alt==null?null:alt+av+sv+mo;
const parts=[o.dd.length?'('+o.dd.join(', ')+')':'',o.fl?(o.fl>0?'+ ':'− ')+Math.abs(o.fl):'',at?'+ '+at[1]+' '+av:'',sk?'+ '+sk+' '+sv:'',mo?(mo>0?'+ ':'− ')+Math.abs(mo)+' modificador':''].filter(Boolean).join(' '),adN=al==null?'':` <small>${ad>0?'⬆️ vantagem':'⬇️ desvantagem'} (outra rolagem: ${al})</small>`;
$('#res').innerHTML=quiet?`<b>${E(h.n)}</b>${rfOn?' ⚡':''}: 🎲 ${E(parts)} = <b class="big">${t}</b>${adN}`:`${hkn(h.dk)} — <b>${E(h.n)}</b>${rfOn?' ⚡':''} ${E(dm)}: 🎲 ${E(parts)} = <b class="big">${t}</b>${adN}`;
logRoll({k:'h',y:quiet?'':h.dk,l:xs(c.nome+' · '+h.n+(rfOn?' ⚡Reforço':''),70),f:quiet?'':xs(dm,30),fc:dieFc(dm),dd:o.dd.slice(0,40),fl:o.fl,an:at?at[1]:'',av,sk:xs(sk,30),sv,mv:mo,a:ad,al:al==null?0:al,t});
try{dieSum(c.nome,h.n+(rfOn?' ⚡':''),o.dd,dieFc(dm),t,o.fl,at?at[1]:'',av,sk,sv,mo)}catch(e){}}
/* dado da arma (d50 de ataque, com a animação do dado 3D): soma atributo + perícia da arma e Buff/Debuff, igual ao Teste das habilidades */
function atkOf(w,c){const k=calc(c),sk=(c.tipo||'pers')=='pers'&&w.dp&&skl(c).includes(w.dp)?w.dp:'',at=A.find(x=>x[0]==(w.da||(sk?dfaS(sk):''))),av=at?(+(k.tot||{})[at[0]]||0):0,sv=sk?(BON[k.lv(sk)]||0):0;
return{at,av,sk,sv,parts:[at?'+'+av+' '+at[1]:'',sk?'+'+sv+' '+sk:''].filter(Boolean).join(' ')}}
/* ▶ Usar da habilidade: d50 + atributo + perícia da habilidade (com a animação do dado). O efeito (dano, cura, barreira) é rolado à parte no 🎲 Efeito */
function rollUse(c,i){const h=c&&c.hab[i];if(!h||!hkRoll(h))return;const o=atkOf(h,c);
roll(c.nome+' — '+h.n+(o.sk?' · '+o.sk:'')+(o.at?' ('+o.at[1]+')':' · Uso'),o.av+o.sv,c,(o.at?[[o.at[1],o.av]]:[]).concat(o.sk?[[o.sk,o.sv]]:[]))}
function rollAtq(w,c){const ch=c||cc();if(!w)return;const o=atkOf(w,ch);armaFx(w,'a');
return roll(ch.nome+' — '+(w.n||'Arma')+(o.sk?' · '+o.sk:'')+(o.at?' ('+o.at[1]+')':' · Ataque'),o.av+o.sv,ch,(o.at?[[o.at[1],o.av]]:[]).concat(o.sk?[[o.sk,o.sv]]:[]))}
function rollDmg(w,c){const ch=c||cc(),k=calc(ch),rfOn=+w.rfa>0&&/d\d+/i.test(w.d||'');if(rfOn){const mx=k.mnM,cur=ch.mn??mx;if(cur<1){$('#res').innerHTML=`⚠️ <b>${E(w.n||'Arma')}</b>: Mana insuficiente para o Reforço (você tem ${cur}, custa 1). Cancele o ⚡ ou recupere Mana.`;return}ch.mn=cur-1}
armaFx(w,'d');const wd=rfOn?String(w.d)+'+1d'+rfFaces(w.d):w.d;if(w.rfa)w.rfa=0;let o=evalD(wd)||{t:0,dd:[],fl:0};
const at=A.find(x=>x[0]==w.da),av=at?(+(k.tot||{})[w.da]||0):0,sk=(ch.tipo||'pers')=='pers'&&w.dp&&skl(ch).includes(w.dp)?w.dp:'',sv=sk?(BON[k.lv(sk)]||0):0,mo=modOf(ch),ad=ui.adv|0;let alt=null;
if(ad){const o2=evalD(wd);if(o2){if(ad>0?o2.t>o.t:o2.t<o.t){alt=o.t;o=o2}else alt=o2.t}}const t=o.t+av+sv+mo,al=alt==null?null:alt+av+sv+mo;
const ds=[o.dd.length?'('+o.dd.join(', ')+')':'',o.fl?(o.fl>0?'+ ':'− ')+Math.abs(o.fl):'',at?'+ '+at[1]+' '+av:'',sk?'+ '+sk+' '+sv:'',mo?(mo>0?'+ ':'− ')+Math.abs(mo)+' modificador':''].filter(Boolean).join(' '),adN=al==null?'':` <small>${ad>0?'⬆️ vantagem':'⬇️ desvantagem'} (outra rolagem: ${al})</small>`;
$('#res').innerHTML=`<b>${E(w.n||'Dano')}</b>${rfOn?' ⚡ (−1 Mana)':''} ${E(wd)}: 🎲 ${E(ds)} = <b class="big">${t}</b>${adN}`;logRoll({k:'d',l:xs((w.n||'Dano')+(rfOn?' ⚡Reforço':''),60),f:xs(wd,40),fc:dieFc(wd),dd:o.dd.slice(0,40),fl:o.fl,t,an:at?at[1]:'',av,sk:xs(sk,30),sv,mv:mo,a:ad,al:al==null?0:al});
try{dieSum(ch.nome,'Dano — '+(w.n||'Arma')+(rfOn?' ⚡':''),o.dd,dieFc(wd),t,o.fl,at?at[1]:'',av,sk,sv,mo)}catch(e){}}

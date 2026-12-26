/* 72-reforco — Reforço / fortalecimento de habilidades e armas */
/* ===== REFORÇO / FORTALECIMENTO ===== */
const rfCost=(h,n)=>{const m=COST[h.t=='Tolki'?'T':'A'][n];return m?(m[1]<=4?1:m[1]<=6?2:3):0};
const rfAsp=h=>String(h.rf||''),rfC=h=>rfAsp(h)?rfCost(h,rfAsp(h)):0,rfPend=h=>rfAsp(h)&&!h.rfp?rfC(h):0;
const rfAuto=h=>{const n=rfAsp(h);return !!n&&((hkHas(h,'d')&&n=='Aumento de Dano')||(hkHas(h,'c')&&n=='Cura'))};
const rfFaces=(str,def)=>{const m=String(str||'').match(/(\d*)d(\d+)/i);return m?Math.max(1,Math.min(+m[2],1000)):(def||6)};
const rfDef=h=>ELEM[h.e]?+((rfAsp(h)=='Cura'||(hkHas(h,'c')&&!hkHas(h,'d')))?ELEM[h.e][1]:ELEM[h.e][0]).slice(1):6;
function rfToggle(c,i){const h=c&&c.hab[i];if(!h)return;const f=habInfo(h),k=calc(c),mx=k.mnM,R_=$('#res');
if(h.rf){if(h.rfp){c.mn=Math.min(mx,(c.mn??mx)+rfC(h));R_.innerHTML=`⚡ Reforço de <b>${E(h.n)}</b> cancelado (+${rfC(h)} Mana devolvida).`}else R_.innerHTML=`⚡ Reforço de <b>${E(h.n)}</b> cancelado.`;h.rf='';h.rfp=0;return}
if(f.mile||!f.fn){R_.innerHTML=`⚠️ <b>${E(h.n)}</b>: Reforço só vale para Arcana/Tolki que tenham algum efeito comprado.`;return}
h.rf=f.fn;h.rfp=0;R_.innerHTML=`⚡ Reforço selecionado em <b>${E(h.n)}</b> (<b>${E(f.fn)}</b>, +${rfC(h)} Mana). O custo será somado ao clicar em ▶ Usar. Você pode trocar a característica no seletor.`}
function rfBtn(cid,i,h,cls){const f=habInfo(h);if(f.mile||!f.fn)return'';const on=!!rfAsp(h);return`<button class="${cls||''}" data-a="rfx" data-cid="${cid}" data-i="${i}" title="Reforço: +1 compra de uma característica. Selecione antes de usar; o custo soma ao Usar." style="${on?'background:#f5c542;color:#222;font-weight:800':''}">${on?`⚡ Reforço (+${rfC(h)}) ✕`:`⚡ Reforço`}</button>`}
function rfSel(c,i,h){if(!rfAsp(h))return'';const en=Object.entries(h.b||{}).filter(([n,q])=>q>0&&COST[h.t=='Tolki'?'T':'A'][n]);if(!en.some(x=>x[0]==rfAsp(h)))en.push([rfAsp(h),0]);
return`<div class="fl" style="flex-wrap:wrap;margin:-2px 0 8px;font-size:13px"><small>⚡ Reforçar:</small><select data-a="rfs" data-i="${i}" ${h.rfp?'disabled':''} style="flex:1;min-width:140px">${en.map(([n])=>`<option value="${E(n)}" ${n==rfAsp(h)?'selected':''}>${E(n)} (+${rfCost(h,n)} Mana)</option>`).join('')}</select><small class="mut">${h.rfp?'já pago':'soma ao Usar'}${rfAuto(h)?' · +1 dado no lançamento':' · aplique na habilidade (Mestre aprova)'}</small></div>`}
function rfWeapon(c,i){const w=c&&c.armas[i];if(!w)return;const R_=$('#res');
if(w.rfa){w.rfa=0;R_.innerHTML=`⚡ Reforço de <b>${E(w.n||'arma')}</b> cancelado.`;return}
if(!/d\d+/i.test(w.d||'')){R_.innerHTML=`⚠️ <b>${E(w.n||'Arma')}</b>: informe o dano da arma (ex.: 1d8+2) para usar o Reforço.`;return}
w.rfa=1;R_.innerHTML=`⚡ Reforço selecionado em <b>${E(w.n||'Arma')}</b>: ao lançar o dado, −1 Mana e +1 dado de dano (1d${rfFaces(w.d)}).`}
function usarW(d){const c=S.chars.find(x=>x.id==d.cid),h=c&&c.hab[+d.i];if(!h)return;const k=calc(c),f=habInfo(h),key=f.mile?'fe':'mn',mx=f.mile?k.feM:k.mnM,cur=c[key]??mx,custo=f.mc+(f.mile?0:rfPend(h)),rn=f.mile?'Fé':'Mana';
if(cur<custo){$('#res').innerHTML=`⚠️ <b>${E(c.nome)}</b> — ${E(h.n)}: ${rn} insuficiente (${cur}, custa ${custo}).`;return}
c[key]=cur-custo;habFx(h);const rfN=rfAsp(h),rfOn=!!rfN&&!f.mile;if(rfOn){h.rfp=1;if(!rfAuto(h)){h.rf='';h.rfp=0}}$('#res').innerHTML=`✨ <b>${E(c.nome)}</b> usa <b>${E(h.n)}</b>${rfOn?' com Reforço ⚡ ('+E(rfN)+')':''}: −${custo} ${rn} (restam ${c[key]}/${mx})`}
const mb=(cur,mx,col)=>{cur=+cur||0;mx=+mx||0;return`<div class="mb"><i style="width:${mx>0?Math.max(0,Math.min(100,cur/mx*100)):0}%;background:var(--${col})"></i><span>${cur}/${mx}</span></div>`};
const rbarW=(cid,key,lb,cur,mx,col)=>`<div style="margin:6px 0"><div class="bl"><b>${lb}</b><span>${cur}/${mx}</span></div><div class="bt" style="height:9px"><i style="width:${mx?Math.max(0,Math.min(100,cur/mx*100)):0}%;background:var(--${col})"></i></div><div class="bb" style="flex-wrap:wrap;gap:3px">${[-5,-1,1,5].map(v=>`<button class="sm" data-a="wq" data-cid="${cid}" data-k="${key}" data-v="${v}">${v>0?'+'+v:v}</button>`).join('')}<input type="number" min="0" id="wv-${cid}-${key}" placeholder="valor" style="width:62px;padding:2px 6px"><button class="sm" data-a="wm" data-cid="${cid}" data-k="${key}" data-s="-1">−</button><button class="sm" data-a="wm" data-cid="${cid}" data-k="${key}" data-s="1">+</button></div></div>`;

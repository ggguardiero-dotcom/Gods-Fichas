/* 31-dom-morph — Atualização parcial do DOM: só troca o que mudou (usado no quadro do mestre) */
/* Compara o HTML novo com o que já está na tela. Trechos iguais (janelas, imagens, textos) não são recriados:
   isso evita decodificar as imagens de novo, perder rolagem/foco e redesenhar o quadro inteiro. */
const mKey=n=>n.nodeType==1?(n.id||n.getAttribute('data-wid')||null):null;
const mSame=(a,b)=>a.nodeType==b.nodeType&&(a.nodeType!=1||a.nodeName==b.nodeName);
function morphApp(host,html){const t=document.createElement('template');t.innerHTML=html;morphKids(host,t.content)}
function morphKids(a,b){const old=[...a.childNodes],nw=[...b.childNodes],km=new Map();
old.forEach(n=>{const k=mKey(n);if(k!=null&&!km.has(k))km.set(k,n)});
const used=new Set(),res=[];let oi=0;
for(const n of nw){const k=mKey(n);let m=null;
if(k!=null){m=km.get(k)||null;if(m&&(used.has(m)||!mSame(m,n)))m=null}
else{while(oi<old.length&&(used.has(old[oi])||mKey(old[oi])!=null))oi++;if(oi<old.length&&mSame(old[oi],n)){m=old[oi];oi++}}
if(m){used.add(m);morphNode(m,n);res.push(m)}else res.push(document.importNode(n,true))}
old.forEach(o=>{if(!used.has(o))a.removeChild(o)});
res.forEach((n,i)=>{if(a.childNodes[i]!==n)a.insertBefore(n,a.childNodes[i]||null)})}
function morphNode(a,b){
if(a.nodeType!=1){if(a.nodeValue!==b.nodeValue)a.nodeValue=b.nodeValue;return}
if(a.isEqualNode(b))return;
for(const at of [...a.attributes])if(!b.hasAttribute(at.name))a.removeAttribute(at.name);
for(const at of b.attributes)if(a.getAttribute(at.name)!==at.value)a.setAttribute(at.name,at.value);
const act=document.activeElement,tag=a.nodeName;
if(tag=='TEXTAREA'){const v=b.textContent;if(a!==act&&a.value!==v)a.value=v;return}
if(tag=='INPUT'){if(a.type=='file')return;if(a.type=='checkbox'||a.type=='radio'){a.checked=b.hasAttribute('checked')}else if(a!==act){const v=b.getAttribute('value')||'';if(a.value!==v)a.value=v}return}
morphKids(a,b);
if(tag=='SELECT'&&a!==act){[...a.options].forEach((o,i)=>{const bo=b.options[i];if(bo)o.selected=bo.hasAttribute('selected')})}}

/* 20-modo-teste-local — Modo de teste local (banco falso) */
/* ===== MODO DE TESTE LOCAL: banco falso no localStorage, compartilhado entre abas do mesmo navegador ===== */
const FK='gods-fakedb',fdb=()=>{try{return JSON.parse(localStorage.getItem(FK)||'{}')||{}}catch(e){return{}}},fput=o=>localStorage.setItem(FK,JSON.stringify(o));
const fseg=p=>p.split('/').filter(Boolean);
function fprune(o){if(o&&typeof o=='object'){for(const k of Object.keys(o)){o[k]=fprune(o[k]);if(o[k]===null||(typeof o[k]=='object'&&!Object.keys(o[k]).length))delete o[k]}}return o}
let fctr=0;
async function fakeDbx(m,path,body){const qi=path.indexOf('?'),pq=qi<0?path:path.slice(0,qi),qs=qi<0?'':path.slice(qi),root=fdb(),sg=fseg(pq);
const get=()=>{let n=root;for(const k of sg){if(n==null||typeof n!='object'||!(k in n))return null;n=n[k]}return n===undefined?null:JSON.parse(JSON.stringify(n))};
const set=v=>{if(!sg.length){fput(v||{});return}let n=root;for(const k of sg.slice(0,-1)){if(typeof n[k]!='object'||n[k]===null)n[k]={};n=n[k]}if(v===null)delete n[sg.at(-1)];else n[sg.at(-1)]=v;fput(fprune(root))};
if(m=='GET'){let o=get();const lm=/limitToLast=(\d+)/.exec(qs);if(o&&typeof o=='object'&&lm){const ks=Object.keys(o).sort().slice(-(+lm[1]));const r={};ks.forEach(k=>r[k]=o[k]);o=r}return o}
if(m=='PUT'){set(body);return body}
if(m=='DELETE'){set(null);return null}
if(m=='PATCH'){for(const[k,v]of Object.entries(body)){sg.push(k);const keep=sg.length;set(v);sg.pop()}return body}
if(m=='POST'){const id='-N'+Date.now().toString(36).padStart(9,'0')+String(++fctr%1000).padStart(3,'0');sg.push(id);set(body);return{name:id}}
return null}

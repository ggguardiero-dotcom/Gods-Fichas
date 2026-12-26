/* 61-sala-chat-poll — Sala: leitura periódica do chat e rolagens */
/* ===== CHAT E HISTÓRICO DE DADOS ===== */
const xs=(s,n)=>String(s==null?'':s).slice(0,n);
const hhmm=t=>{try{return new Date(+t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}catch(e){return''}};
const myPid=()=>R?(R.role=='m'?'m':R.pid):'';
const nrm=o=>Object.entries(o&&typeof o=='object'?o:{}).filter(([k,v])=>/^[-\w]{3,40}$/.test(k)&&v&&typeof v=='object').sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0).map(([id,v])=>({...v,id}));
const XQ='?orderBy=%22%24key%22&limitToLast=80';
async function pollExtras(){if(!R)return;const base='salas/'+R.code;try{const[ch,rl,cbr]=await Promise.all([dbx('GET',base+'/chat'+XQ),dbx('GET',base+'/rolls'+XQ),dbx('GET',base+'/combate')]);if(!R)return;
const c=nrm(ch),r=nrm(rl),sc=JSON.stringify(c),sr=JSON.stringify(r);
if(sc!==R.sc){const first=R.sc==null,old=new Set((R.chat||[]).map(m=>m.id));R.sc=sc;R.chat=c;if(!first)rMark();if(!first&&!eid('chatlist')){const n=c.filter(m=>!old.has(m.id)&&m.p!=myPid()).length;if(n){ui.unread=(ui.unread||0)+n;badgeUpd()}}paintChat()}
if(sr!==R.sr){const first=R.sr==null;R.sr=sr;R.rolls=r;if(!first)rMark();paintDice();dieScan(r,first);critScan(r,first)}
const scb=JSON.stringify(cbr||null);if(scb!==R.scb){const o=R.cb||cbN(null);R.scb=scb;R.cb=cbN(cbr);rMark();cbChanged(o,R.cb)}}catch(e){}}

// Guarda contra "espaguete": confere a organização dos arquivos do site (sem abrir navegador).
const fs=require('fs'),path=require('path');const raiz=path.resolve(__dirname,'..');let falhas=0;
const ok=(c,m)=>{console.log((c?'✅ ':'❌ ')+m);if(!c)falhas++};
const html=fs.readFileSync(raiz+'/index.html','utf8');
const jsDir=fs.readdirSync(raiz+'/js').filter(f=>f.endsWith('.js')).sort();
const refs=[...html.matchAll(/<script src="js\/([^"]+)"/g)].map(m=>m[1]);
ok(JSON.stringify(refs)==JSON.stringify(jsDir),'index.html carrega todos os arquivos de js/ em ordem alfabética ('+jsDir.length+')');
ok(!/<script>/.test(html)&&!/<style>/.test(html),'index.html sem script/estilo embutido');
ok(!/data:image\/(jpeg|png);base64/.test(html+jsDir.map(f=>fs.readFileSync(raiz+'/js/'+f,'utf8')).join('')),'nenhuma imagem embutida em base64 (usar img/)');
ok(html.length<20000,'index.html enxuto ('+Math.round(html.length/1024)+' KB)');
// arquivos de dados/texto grandes são permitidos; o resto precisa ser pequeno
const DADOS=['11-deuses-dados.js','40-livro-mapa-e-texto.js','10-dados-base.js'];
const grandes=jsDir.filter(f=>!DADOS.includes(f)&&fs.statSync(raiz+'/js/'+f).size>30*1024);
ok(grandes.length==0,'nenhum módulo de lógica passa de 30 KB'+(grandes.length?': '+grandes.join(', '):''));
for(const f of jsDir){try{new Function(fs.readFileSync(raiz+'/js/'+f,'utf8'))}catch(e){ok(false,f+' tem erro de sintaxe: '+e.message)}}
ok(true,'todos os módulos têm sintaxe válida');
// imagens referenciadas existem
const todo=html+jsDir.map(f=>fs.readFileSync(raiz+'/js/'+f,'utf8')).join('');
const imgs=[...new Set([...todo.matchAll(/img\/[\w\-\/]+\.(?:jpg|png)/g)].map(m=>m[0]))];
const faltam=imgs.filter(i=>!fs.existsSync(raiz+'/'+i));
ok(imgs.length>=30&&faltam.length==0,imgs.length+' imagens referenciadas existem'+(faltam.length?' — faltam: '+faltam.join(', '):''));
console.log(falhas?'FALHOU':'TUDO OK');process.exit(falhas?1:0)

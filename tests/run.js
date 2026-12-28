// Roda todos os testes e termina com erro se algum falhar.
const {spawnSync}=require('child_process');let ruim=0;
for(const f of ['smoke.js','pw86.js','recursos.js','sala.js','ocultar.js','usar.js','painel.js','efeitos.js','sons.js','dado3d.js','imagem.js','retomar.js','ajuste.js','armas.js','abas.js','ca.js','equip.js','barras.js','dadosoma.js','nivel.js']){
 const r=spawnSync('node',[__dirname+'/'+f],{encoding:'utf8',timeout:240000});
 const out=(r.stdout||'')+(r.stderr||'');const passou=/TUDO OK/.test(out)&&r.status===0;
 console.log((passou?'✅ ':'❌ ')+f);if(!passou){ruim++;console.log(out.split('\n').filter(l=>/❌|Error|FALHOU/.test(l)).join('\n'))}}
console.log(ruim?ruim+' arquivo(s) de teste falharam':'Todos os testes passaram');process.exit(ruim?1:0)

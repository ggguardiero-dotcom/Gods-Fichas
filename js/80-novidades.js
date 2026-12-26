/* 80-novidades — Log de mudanças (Novidades) */
const CHLOG=[
'Dado 3D de 50 lados: aparece ao rolar d50 (depois da imagem da habilidade, se tiver) e anuncia quem jogou e o valor. O botão 🧊 3D liga e desliga',
'Histórico de dados em ordem: o mais antigo em cima e o mais novo embaixo',
'Habilidades: Buff, Debuff, Controle e Efeito não pedem dado de dano (só atributo e perícia, que rolam um d50); Dano, Cura e Barreira pedem o dado',
'Painel "Meu personagem": opção de rolar com vantagem ou desvantagem',
'Sala (computador): o painel "Meu personagem" pode ficar na esquerda ou na direita',
'Habilidades e armas: dá para importar o seu próprio arquivo de som (até 400 KB) para tocar ao usar',
'Sons de habilidades e armas (22 opções) e a imagem da habilidade aparece para a sala ao usar, sem ir para o chat',
'Habilidades: novas características (Buff, Debuff, Controle e Efeito) e dá para marcar mais de uma por habilidade',
'Milagres não têm mais a caixa de Elemento (só Arcanas usam elemento)',
'Sala (jogador): novo painel "Meu personagem" com vida, mana, fé, atributos, habilidades (Usar, Efeito, Reforço) e rolagem escolhendo atributo e perícia'];
function clOpen(){const old=document.getElementById('clg');if(old)old.remove();const v=document.createElement('div');v.id='clg';v.className='mod';v.setAttribute('data-a','chx');v.innerHTML='<div class="card lvcm" data-a="noop"><div class="fl" style="justify-content:space-between;position:sticky;top:-12px;background:var(--card);padding:6px 0;margin-top:-6px;z-index:1"><b style="font-size:17px">🆕 Novidades</b><button data-a="chx" style="background:var(--line);color:var(--ink)" title="Fechar">✕</button></div><p class="mut" style="margin:4px 0 8px">Últimas 10 atualizações, da mais recente para a mais antiga:</p>'+'<ul style="margin:6px 0 0;padding-left:20px">'+CHLOG.map(x=>'<li style="margin:6px 0">'+E(x)+'</li>').join('')+'</ul>'+'</div>';document.body.appendChild(v)}

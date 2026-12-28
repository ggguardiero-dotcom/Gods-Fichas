/* 80-novidades — Log de mudanças (Novidades) */
const CHLOG=[
'Sala do jogador: removido o título "Sala online" da barra do topo.',
'Sons: limite de volume (dB). Ao importar, o app mede cada som e guarda um ajuste que abaixa os estourados e sobe os baixos (de −30 a +12 dB), e um limitador suave segura os picos. Vale para o painel sonoro e para os sons de armas e habilidades, e os jogadores ouvem no mesmo nível.',
'Habilidades: o ▶ Usar rola sempre o d50 + atributo + perícia (com o dado animado) e o 🎲 Efeito rola os dados de dano, cura ou barreira. Vale na ficha, no painel do jogador e no quadro.',
'Dados: cura, dano e barreira das habilidades (ex.: 2d6) e o dano das armas agora têm o dado animado, e os outros jogadores também veem. O 🎲 Dado da arma agora mostra a imagem e toca o som da arma.',
'Armas: novo botão 🎲 Dado (d50 com a animação do dado, somando atributo, perícia e Buff/Debuff da arma) ao lado do 💥 Dano, na ficha e no painel do jogador.',
'Barras de Vida, Mana e Fé redesenhadas: formato inclinado (paralelogramo), cores mais vivas com brilho e animação suave quando o valor sobe ou desce.',
'Equipamentos: armaduras e acessórios ganharam caixas de bônus de Vida, Mana e Fé (além da CA); quando estão como Equipado, somam nos máximos da ficha.',
'Ficha: a aba Equipamentos agora tem sub-abas (Armaduras, Acessórios, Armas, Itens e Consumíveis), no mesmo estilo das abas da ficha, com contador de itens em cada uma.',
'Ficha: a CA do topo ganhou o botão ⓘ (mostra de onde vem cada ponto: raça, classe, armaduras, acessórios e ajuste manual) e o botão ↺ para restaurar a CA calculada.',
'Ficha: a CA do topo agora é editável (digite o valor que quiser; a diferença vira o Extra e armaduras equipadas continuam somando). O cartão Classe de Armadura saiu da aba Equipamentos.',];
function clOpen(){const old=document.getElementById('clg');if(old)old.remove();const v=document.createElement('div');v.id='clg';v.className='mod';v.setAttribute('data-a','chx');v.innerHTML='<div class="card lvcm" data-a="noop"><div class="fl" style="justify-content:space-between;position:sticky;top:-12px;background:var(--card);padding:6px 0;margin-top:-6px;z-index:1"><b style="font-size:17px">🆕 Novidades</b><button data-a="chx" style="background:var(--line);color:var(--ink)" title="Fechar">✕</button></div><p class="mut" style="margin:4px 0 8px">Últimas 10 atualizações, da mais recente para a mais antiga:</p>'+'<ul style="margin:6px 0 0;padding-left:20px">'+CHLOG.map(x=>'<li style="margin:6px 0">'+E(x)+'</li>').join('')+'</ul>'+'</div>';document.body.appendChild(v)}

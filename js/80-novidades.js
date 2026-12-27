/* 80-novidades — Log de mudanças (Novidades) */
const CHLOG=[
'Ficha: a CA do topo agora é editável (digite o valor que quiser; a diferença vira o Extra e armaduras equipadas continuam somando). O cartão Classe de Armadura saiu da aba Equipamentos.',
'Ficha: as abas (Geral, Atributos, Perícias…) agora formam uma grade alinhada, com botões do mesmo tamanho, como o menu do Livro. No celular ficam em 2 linhas, sem rolagem lateral.',
'Painel do jogador: habilidades e armas numa grade compacta de golpes (▶ marca o escolhido; Usar, Efeito e Dano ficam embaixo). Armas agora pedem atributo e perícia, somam ao dano com Buff/Debuff e vantagem, e mostram a imagem ao rolar.',
'Mestre: agora altera as estatísticas dos jogadores na sala (Vida, Mana, Fé, PV Temp, Graça e a Vida/Mana dos pets) com − e ＋ e quantidade. O jogador recebe e aplica na própria ficha.',
'Quadro do mestre: Nota e Imagem viraram uma janela só (＋ Adicionar → Imagem / Anexo). Estique ou encolha a imagem como quiser (Shift mantém a proporção) e use o Anexo, uma caixa de texto que você move e redimensiona onde quiser. Notas antigas foram convertidas.',
'Corrigido: a tela ficava em branco ao reabrir o site com uma sala de mestre salva',
'Quadro do mestre: nova janela de Imagem (＋ Adicionar → Imagem, ou solte um arquivo no quadro). A moldura acompanha a imagem, o tamanho é livre (arraste o canto ou use − e ＋) e a nota é opcional pela caixa Nota',
'Dado 3D: depois que o dado cai, o atributo, a perícia e o buff/debuff são somados ao valor, um por um, até o total',
'Rolador do painel: caixas de Buff (+) e Debuff (−) somam ao d50 e às habilidades; vantagem e desvantagem agora também valem nas habilidades com dado',
'Rolador do painel "Meu personagem": listas de atributo e perícia compactas e no estilo do site',];
function clOpen(){const old=document.getElementById('clg');if(old)old.remove();const v=document.createElement('div');v.id='clg';v.className='mod';v.setAttribute('data-a','chx');v.innerHTML='<div class="card lvcm" data-a="noop"><div class="fl" style="justify-content:space-between;position:sticky;top:-12px;background:var(--card);padding:6px 0;margin-top:-6px;z-index:1"><b style="font-size:17px">🆕 Novidades</b><button data-a="chx" style="background:var(--line);color:var(--ink)" title="Fechar">✕</button></div><p class="mut" style="margin:4px 0 8px">Últimas 10 atualizações, da mais recente para a mais antiga:</p>'+'<ul style="margin:6px 0 0;padding-left:20px">'+CHLOG.map(x=>'<li style="margin:6px 0">'+E(x)+'</li>').join('')+'</ul>'+'</div>';document.body.appendChild(v)}

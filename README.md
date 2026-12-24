# Gods — Fichas

Gerenciador de fichas do RPG **Gods** (Arquivos de Cronus). Site estático: HTML + CSS + JavaScript puro, sem build e sem dependências para rodar.

## Como publicar
Publique a pasta inteira em qualquer hospedagem estática. No Netlify: *Add new site → Import from Git*, deixando *Build command* e *Publish directory* vazios.

## Organização

```
index.html      só a estrutura (carrega CSS e os módulos JS)
css/estilo.css  todos os estilos
img/            imagens (deuses/, racas/, icones/, mapa-esperia.jpg)
js/             módulos, carregados na ordem do nome do arquivo
tests/          testes automáticos
```

Os módulos de `js/` são scripts comuns que compartilham o mesmo escopo global, então **a ordem importa**: o prefixo numérico define quando cada um carrega.

| Prefixo | Assunto |
|---|---|
| `01` | Tema (cores) |
| `10`–`15` | Dados e regras: raças, classes, deuses, perícias, lojas, ocupações, estado global |
| `20`–`21` | Modo de teste local e backup automático |
| `30`–`31` | Cálculos de ficha, componentes de interface e atualização parcial do DOM (`morphApp`) |
| `40`–`41` | Livro (Arquivos de Cronus) |
| `50`–`57` | Ficha: renderização, abas, exportar/importar, rolagens, ações (`act`) |
| `60`–`65` | Sala online (Firebase), chat, turnos, lista suspensa |
| `70`–`73` | Mesa do mestre, backup da mesa, reforço, janelas |
| `80`–`81` | Novidades (log de mudanças) e mapa com zoom |
| `90`–`91` | Aleatorizador de personagem e painel sonoro |

### Regras para não virar espaguete
- Código novo vai no módulo do assunto. Se não existir um, crie `js/NN-assunto.js` e ele entra no `index.html` na posição certa.
- Imagens ficam em `img/`, nunca embutidas em base64.
- Módulos de lógica ficam abaixo de 30 KB (só arquivos de dados/texto podem ser maiores).
- Nova ação de botão = novo `case` em `js/56-acoes.js` (atenção: cada nome de `data-a` precisa ser único).
- Atualizou algo visível? Acrescente uma linha no topo de `CHLOG` em `js/80-novidades.js` e tire a mais antiga (o log mostra 10).

## Testes
```
npm install
npx playwright install chromium
npm test
```
`tests/estrutura.js` confere a organização dos arquivos; `smoke.js`, `pw86.js`, `recursos.js` e `sala.js` abrem o site num Chromium de verdade (`sala.js` cobre o desempenho e a robustez do quadro do mestre). O GitHub roda tudo a cada envio (`.github/workflows/testes.yml`).

## Desempenho da sala (decisões)
- O quadro do mestre é atualizado por diferença (`js/31-dom-morph.js`): janelas, imagens e textos que não mudaram não são recriados.
- Toda consulta ao Firebase tem limite de tempo (`DBX_TO` em `js/60-sala-online.js`); sem resposta, o ciclo termina e tenta de novo.
- O intervalo das consultas é adaptativo (`pollDelay`): 2 s com atividade, até 5 s parado e 8 s com a aba em segundo plano.
- Janelas do quadro usam `content-visibility:auto`; vários giros da roda no mesmo quadro de tela viram uma só atualização de zoom.

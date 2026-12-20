# Precontable

Mesa de Commander com precons, direto no navegador: contra bots ou online.
No ar: https://chaoos001.github.io/precontable/

## Ver no computador
Abra `index.html` no Chrome. No VS Code, com a extensão Live Server, clique em **Go Live**: a página recarrega a cada arquivo salvo. Não precisa instalar nem compilar nada. O login online só funciona no endereço do site e em `localhost`.

## Onde fica cada coisa
| Arquivo | O que tem |
| --- | --- |
| `index.html` | estrutura da página e a ordem dos arquivos |
| `css/estilo.css` | todo o visual; a identidade atual começa no comentário "identidade Precontable" |
| `js/01-dados.js` | listas dos 181 precons |
| `js/02-decks-e-scryfall.js` | leitura de listas e imagens do Scryfall |
| `js/03-regras-do-jogo.js` | estado da partida, mana, turno e combate |
| `js/04-desenho-da-mesa.js` | desenho da mesa, menus e janelas |
| `js/05-paginas-do-site.js` | início, decks, torneio, contador e histórico |
| `js/06` a `js/10` | gatilhos, prioridade, pilha e leitura dos textos das cartas |
| `js/11` a `js/14` | arrastar, ferramentas, interface e menus |
| `js/15-bots.js` | como os bots decidem |
| `js/16-decisoes-e-combos.js` | escolhas dos oponentes, regra das lendas, combo infinito, modo manual |
| `js/17-visual.js` | estante de caixas, tapetes e a roda de turno |
| `js/18-online.js` | contas, salas e partida ao vivo (Firebase) |
| `js/19-iniciar.js` | monta a mesa e abre o site |

## Publicar
No VS Code: aba **Controle do Código-Fonte**, escreva o que mudou, **Commit** e depois **Sincronizar**. O GitHub Pages atualiza em cerca de um minuto.
Antes de publicar, troque o `?v=` no `index.html` (por exemplo, a data), para o navegador não usar arquivo antigo.

## Testes (opcional)
Precisam de Python e do Chrome: `pip install playwright`, depois, dentro de `testes`, `python tr.py`. Cada linha `OK` é uma regra conferida; `FALHA` mostra o que quebrou.

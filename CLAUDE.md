# Precontable: guia para o Claude

Site em português para jogar Commander com precons. Testado no PC e no iPhone. Explique sem jargão e em português do Brasil.

## Como funciona
- HTML, CSS e JavaScript puros, sem compilação. Os arquivos de `js/` são scripts comuns carregados em ordem pelo `index.html` e dividem o mesmo escopo global: um `const` ou `let` com nome repetido quebra o site inteiro. Arquivos posteriores substituem funções dos anteriores (`const antes=f; f=function(){...antes()...}`), então procure a última definição.
- `S` é o estado da partida em JSON; `DB` tem as cartas por nome em minúsculas; `C(id)` a carta, `P(i)` o jogador, `D(c)` os dados. `act(fn)` muda o estado com desfazer. `say` registra.
- Efeitos: `trigs/cond/fire/pushT` geram gatilhos; `plan(texto)` vira passos; `doStep/step2` executam; `S.todo` guarda escolhas pendentes; `pedeP/pedeO` perguntam (bots respondem sozinhos). O que não é entendido vira passo `man`, na janela guiada.
- Online: o estado precisa ficar idêntico em todos os navegadores; só o cliente condutor joga pelos bots.
- `localStorage` usa o prefixo `quarteto.`; não apague `quarteto.save`, que é a partida salva.

## Regras do projeto
- Efeito sem escolha resolve sozinho, na ordem do texto. Só alvo e escolha pedem ação. Nenhum gatilho pode se perder.
- Janelas curtas, com pouco texto e botões grandes. Menus limpos.
- Botão Auto/Manual sempre à vista; o manual vale só para as cartas do jogador. Partidas sem bots começam no manual.
- Bots devem fazer jogadas inteligentes e na hora certa.
- Visual próprio (estante de caixas, tapetes por cor, roda de turno, vida em d20). Não copiar marca, layout, textos ou código de outros sites.
- Publicação: GitHub Pages, branch `main`. Atualize o `?v=` do `index.html` a cada publicação.

## Antes de publicar
Rode os testes de `testes/` quando houver Python e Playwright; no mínimo, abra o site, comece uma partida contra bots e confira o console sem erros.

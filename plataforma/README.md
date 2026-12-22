# O Despertar do Mensageiro do Fim

## Capítulo 1 • Plataforma 2D

[Jogar a versão de plataforma do GitHub](https://htmlpreview.github.io/?https://github.com/gvsmodenezzi123-ui/odespertar2/blob/main/plataforma/index.html)

[Baixar o jogo em HTML pelo GitHub](https://github.com/gvsmodenezzi123-ui/odespertar2/raw/refs/heads/main/plataforma/index.html)

Abra o arquivo baixado em um navegador com JavaScript habilitado. O jogo é autocontido. Nenhum recurso externo é carregado. O GitHub exibe o código na página do arquivo. Use o download para executar o jogo no seu dispositivo. Para servir a pasta localmente, use `python3 -m http.server 8080` e abra `http://localhost:8080/`.

### Percurso

Comece na casa de Shin. Aproxime-se do ponto de exclamação e pressione J, X ou o botão de ação para atender o telefone, acender o incenso, vestir o uniforme e sair. Atravesse Dōgenzaka e a galeria de Shibuya. Siga à direita pelo portão do Meiryo e vá até o quadro da sala 2-B. Depois do impacto, atravesse o terraço, a sala destruída e a passarela. Aproxime-se dos três colegas nas plataformas altas para resgatá-los. Os resgates e fragmentos são opcionais e concedem XP uma única vez.

Andar até a borda direita, sobre o piso sólido, leva à próxima sala. É possível voltar pela esquerda e treinar até entrar no pátio. Shin recupera HP ao entrar na arena. Depois da vitória, caminhe até Haru e depois até a fenda. O treino do menu inicial não modifica a campanha.

### Comandos

| Ação | Teclado e mouse |
| --- | --- |
| Mover | A / D ou setas |
| Pular | Espaço, W, Z ou seta para cima |
| Atravessar uma plataforma para baixo | Segure S ou seta para baixo e pule |
| Combo de três golpes | J, X ou clique esquerdo no jogo, uma vez por golpe |
| Dash na direção escolhida | K, C ou Shift |
| Avançar diálogo | Enter, ataque, pulo ou Seguir |
| Reiniciar sala | R |
| Pausar | Esc |
| Ativar diagnóstico com hitboxes | F3 |

No celular, use o direcional e os botões de ação. O áudio começa com a primeira interação. A campanha grava um checkpoint local por sala quando o navegador permite armazenamento. Reiniciar recupera HP, conserva o nível e repõe os inimigos comuns. A batalha do pátio recomeça pela Fase 1.

### Parâmetros e testes manuais

1. A simulação avança a 60 Hz. O salto começa em −8,45 px por quadro. A gravidade é 0,44 na subida e 0,72 na queda, com limite de 11,5 px por quadro. Soltar corta a subida em −3,1. A tolerância após a borda e o buffer de salto usam janelas de 7 quadros, cerca de 117 ms. Corra para fora da plataforma, pule tarde e compare o salto curto com o salto completo.
2. O dash concede 12 quadros de invulnerabilidade e tem recarga de 43. Atravessa um ataque breve. Contra a onda de chão, pule pouco antes do fim do aviso e mantenha o botão pressionado. A área de fogo exige deslocamento lateral. Contra a rasante, salte ou atravesse as garras com o dash. Ataque o dragão quando ele abaixar as asas.
3. Elimine um inimigo no terraço, vá à sala destruída e volte. A posição inicial do grupo é restaurada, o XP permanece e os itens já coletados ficam ausentes. Cada nível dá 14 de HP, 3 de dano e 13 de Tensão Vital máxima.
4. Ative F3 e execute o combo. O hitstop dura 3, 4 e 6 quadros, respectivamente. Aperte dash durante o impacto para testar o buffer. As caixas turquesa são de Shin, as rosas são dos inimigos e a amarela representa o alcance do ataque.
5. No treino do pátio, baixe o dragão a 620 de 1.240 HP ou deixe Shin com até 25% do próprio HP, sem morrer. O Voto de Sacrifício ativa a Fase 2 na mesma arena. Dano base ×2,08, velocidade ×1,37 e dreno de 6,5 pontos de Tensão Vital por segundo de simulação ativa. Golpes conectados recuperam 1,3 ou 4 pontos. Desvie sem atacar até esgotar a barra. Em outra tentativa deixe o HP acabar. Só um golpe que zere o HP do dragão após o Despertar encerra o combate.

### Fonte e manutenção

Execute `node test.cjs` para os testes e `node build.cjs` para gerar o HTML. Ambos usam apenas módulos nativos do Node. O teste de percurso envia comandos exclusivamente no processo de testes. O pacote entregue ao navegador não inclui o teste.

| Arquivo | Responsabilidade |
| --- | --- |
| src/physics.js | Entradas, acumulador de tempo, movimento, plataformas e colisão vertical |
| src/rooms.js | Geometria, spawns e pool de entidades |
| src/game.js | Atributos, combate e estados do dragão |
| src/story.js | Cenas do capítulo, resgates, diálogos e encerramento |
| src/pixels.js e src/wyrm.js | Matrizes, paletas e atlas de animações |
| src/paint.js | Composição em Canvas 2D, parallax, iluminação, rastros, cachecol e partículas |
| src/audio.js | Três camadas de música, efeitos, crossfade e redução de volume em impactos |
| src/main.js e shell.html | Controles, HUD, menus e salvamento |

O elenco usa art/cast.webp com 24 quadros em quatro colunas, pés na base e altura de referência de 120 px. sceneHeight em src/pixels.js define as escalas de Shin para a casa (118 px), a sala de aula (104 px), a rua (82 px) e o combate (54 px). As dimensões de colisão são independentes.

Para trocar sprites, chame `paint.atlas.replace('Run0', imagem, 160, 128, 4, 0)` após criar o renderizador. Use a mesma âncora central nos pés. O sufixo 0 indica Shin normal e 1 indica o Despertar. Os nomes-base são Idle, Run, Jump, Fall, Dash, Attack 1, Attack 2, Attack 3 e Hurt. O dragão usa a chave `dragon` e quatro quadros de 172 × 108. Os WebP em art são embutidos no build. Para áudio gravado, associe um AudioBuffer a `sound.samples.hit` ou a outra chave de evento depois de iniciar o AudioContext.

A resolução interna é 480 × 270. A composição usa Canvas 2D diretamente e dispensa WebGL. O som é sintetizado. Esta edição condensa o cotidiano anterior à queda e concentra os resgates e a contenção em três travessias de plataforma.

# O Despertar do Mensageiro do Fim • capítulo 1

Abra index.html no navegador. O HTML contém a arte, o áudio procedural e o jogo completo, sem servidor ou bibliotecas externas. Para reconstruir e testar com Node, rode `node build.cjs` e `node test.cjs`.

## Controles

- A/D ou setas movem. Espaço, W ou Z pulam. Baixo + pulo desce da passarela.
- J, X ou clique atacam, interagem e avançam diálogos. K, Shift ou C esquivam. R reinicia a sala. Esc pausa e F3 mostra diagnóstico.
- Celular em paisagem com controles por toque. O botão ⛶ solicita tela cheia quando o navegador permite. Em retrato o quadro gira para preservar o enquadramento.

## Percurso de validação

1. Atenda o telefone, acenda o incenso, vista o uniforme e saia pela porta. Atravesse Shibuya, encontre Haru e Kuro e siga até o quadro.
2. No corredor leste, passe pela rampa e resgate Aya. Atravesse a porta da 2-B e volte. Confira a reposição dos monstros, a preservação do HP na passagem e a permanência do XP. Os resgates são opcionais. Ren está na sala e Yui na passarela da galeria.
3. Entre no ginásio. Durante a entrada do Dragão, ambos ficam protegidos. Observe as faixas de aviso e pule a onda. Ataque com três comandos sucessivos. Durante o impacto de 3, 4 ou 6 quadros, pressione esquiva para verificar a fila.
4. Com o Dragão a 50% de HP ou Shin a 25%, o Voto de Sacrifício aumenta dano e velocidade. Esquive sem atacar até a Tensão Vital zerar para testar a derrota. Reinicie e ataque nas aberturas até zerar a vida do Dragão. Na campanha, siga até Haru e depois até a fenda.
5. O treino permite praticar o confronto isolado. A sequência de despedida é exclusiva da campanha.

## Código

- src/physics.js contém o relógio de 60 Hz, colisão vertical e perfil da rampa. Gravidade de subida 0,44 e queda 0,72 px/quadro², salto inicial 8,45, corte em 3,1. Tolerância e fila de salto de 7 quadros (117 ms), esquiva de 12 (200 ms).
- src/rooms.js define a laje contínua, passarelas, patrulhas e pools. src/game.js implementa combate e progressão. src/story.js organiza cenas e objetivos.
- src/stage.js desenha o colégio em camadas. src/paint.js e src/interface.js compõem o quadro 480 × 270, a câmera, efeitos, medidores e cenas. Os diálogos e controles usam HTML para leitura e toque.
- src/pixels.js usa art/cast.webp com células de 160 × 128, quatro colunas e âncora no centro da base. Para trocar uma sequência use paint.atlas.replace('Run0', imagem, 160, 128, 4, 0). O Dragão usa src/wyrm.js.
- src/audio.js controla as três trilhas. Para substituir um som associe um AudioBuffer à chave correspondente em sound.samples após a inicialização.
- src/main.js cuida de toque, teclado, menus, checkpoint e agendamento. shell.html é a página usada pelo empacotador.

## Revisão de combate • Meiryo

O módulo src/combat.js define os golpes, as patrulhas, armadura, cobertura e projéteis. src/strike.js desenha poses, rastros, guarda e varredura. src/game.js coordena os impactos e os padrões do Dragão. A mira do meteoro e o projétil usam a mesma curva.

| Golpe | Contato | Hitstop | Dash normal | Dash no Voto | Salto após acertar |
|---|---|---|---|---|---|
| Horizontal | 3–6 | 3 | 9–13 | 6–10 | 3–9 |
| Ascendente | 4–9 | 4 | 12–16 | 9–13 | 4–12 |
| Finalizador | 7–13 | 6 | 20–24 | 17–21 | sem cancelamento |

Valores em quadros de 60 Hz, com o primeiro quadro numerado como 1. O salto requer chão ou tolerância de borda. A esquiva tem dois quadros de preparação dentro dos 12 de invulnerabilidade. A recarga é de 43 quadros. O comando recebido na pausa de impacto é processado no primeiro quadro de retomada.

Os armários da 2-B e da galeria seguram disparos. Pule ou quebre a cobertura. O pesado resiste à interrupção por dois golpes leves. O terceiro golpe do combo quebra a guarda de uma vez.

O Dragão tem 4.100 HP. A base de dano de Shin contra o chefe é limitada ao intervalo 21–28 antes dos multiplicadores. O Dragão recebe 34% em guarda, 14% na investida e 123% na abertura. O Voto multiplica o dano por 1,72 e a velocidade por 1,37. O dreno é de 5,2 unidades por segundo, inclusive no hitstop. Acertos no chefe devolvem 1, 1 e 3 unidades. O HP continua vulnerável.

No treino do ginásio, reduza o chefe até a metade e pare de atacar. Se ficar parado, os ataques matam Shin. Se continuar desviando sem acertar, a Tensão Vital acaba em cerca de 22 segundos no nível 3. F3 exibe estados, quadros do ataque, colisões, dreno e hitstop. Os testes de derrota usam apenas comandos do jogo desde a entrada no ginásio.

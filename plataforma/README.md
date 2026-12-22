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
- src/pixels.js usa art/cast.webp com células de 160 × 128, quatro colunas e âncora no centro da base. Para trocar uma sequência use paint.atlas.replace('Run0', imagem, 160, 128, 4, 0). O Dragão usa art/colossus.webp via mountRig em src/colossus.js.
- src/audio.js controla as três trilhas. Para substituir um som associe um AudioBuffer à chave correspondente em sound.samples após a inicialização.
- src/main.js cuida de toque, teclado, menus, checkpoint e agendamento. shell.html é a página usada pelo empacotador.

## Revisão de combate • Meiryo

O módulo src/combat.js define os golpes, as patrulhas, armadura, cobertura e projéteis. src/strike.js desenha poses, rastros, guarda e varredura. src/game.js coordena os impactos e os padrões do Dragão. A mira do meteoro e o projétil usam a mesma curva.

| Golpe | Contato | Hitstop | Dash normal | Dash no Voto | Salto após acertar |
|---|---|---|---|---|---|
| Horizontal | 3–6 | 3 | 9–13 | 8–10 | 3–9 |
| Ascendente | 4–9 | 4 | 12–16 | 10–13 | 4–12 |
| Finalizador | 7–13 | 6 | 20–24 | 18–21 | sem cancelamento |

Valores em quadros de 60 Hz, com o primeiro quadro numerado como 1. O salto requer chão ou tolerância de borda. A esquiva tem dois quadros de preparação dentro dos 12 de invulnerabilidade. A recarga é de 43 quadros. O comando recebido na pausa de impacto é processado no primeiro quadro de retomada.

Os armários da 2-B e da galeria seguram disparos. Pule ou quebre a cobertura. O pesado resiste à interrupção por dois golpes leves. O terceiro golpe do combo quebra a guarda de uma vez.

O Dragão tem 4.100 HP. A base de dano de Shin contra o chefe é limitada ao intervalo 21–28 antes dos multiplicadores. O Dragão recebe 34% em guarda, 14% na investida e 123% na abertura. O Voto multiplica o dano por 1,72 e a velocidade por 1,37. O dreno de Tensão Vital é 4,5/s. Após mais de 132 quadros sem acertar, sobe para 8,1/s. Cada acerto no Dragão devolve 1,5 e reinicia o contador. Fora da luta, o piso é 15. A vida continua vulnerável em ambas as fases.

## Dragão articulado

- Em Treino de combate → Ginásio do Dragão, desvie da sombra de esmagamento e volte para golpear a garra durante a recuperação. São 320 HP por garra. Uma garra quebrada reduz em 28% a força do lado atingido. O braço tem 430 HP e reduz a força em 38% quando quebrado. A mandíbula tem 540 HP e reduz a baforada em 30%. A cabeça compartilha a vida do chefe. Quebrar uma parte não encerra a luta.
- Para validar a derrota, deixe o chefe com metade da vida. Evite ataques sem acertar mais golpes. Com 116 de Tensão Vital, o dreno mata em cerca de 15,3 segundos. Em outra partida, pare de se mover e confira o dano no HP.
- F3 exibe os volumes de contato e o estado da simulação. O menu de pausa alterna Baixo, Médio e Alto sem mudar as colisões. O renderizador é Canvas 2D, sem dependência de GPU dedicada.
- src/contracts.d.ts declara CombatPhase, FrameData, BossLimbRig e TensionDrainConfig. src/timing.js implementa os tempos e o dreno. src/rig.js controla pivôs e dano localizado. src/colossus.js aplica o enquadramento e desenha as partes. O atlas tem uma arte de braço e de garra espelhadas. As partes quebradas usam máscara escura. Para substituir por quadros próprios, adapte mountRig e drawPart.

| Golpe | Preparação, ativo, continuação e recuperação em ms | Shake | Recuo X / Y | Razão dash / salto |
|---|---|---:|---|---|
| 1 | 33,33 / 66,67 / 33,33 / 100 | 1 | 1,45 / −0,8 | 9/14 e 3/14 |
| 2 | 50 / 100 / 50 / 83,33 | 2 | 2,1 / −3,6 | 12/17 e 4/17 |
| 3 | 100 / 116,67 / 100 / 100 | 7 | 5,6 / −2,2 | 20/25 e 1 |

O Voto reduz a recuperação em 50 ms por golpe. Os valores de recuo são divididos pela massa do alvo.

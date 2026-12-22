# Chūmon — O Despertar do Mensageiro do Fim
## Análise do jogo original e contrato da reconstrução do Capítulo 1

### Escopo e fonte

Repositório analisado: https://github.com/gvsmodenezzi123-ui/o-despertar-do-mensageiro-do-fim
(Ramo principal; roteiro verificado nos arquivos `s_intro.js`, `s_city.js`, `s_school.js`, `s_fight.js`, `s_end.js` e `lore.js`.)

Esta reconstrução é independente. O código, as imagens, os mapas, os personagens renderizados, o HUD e os sistemas do projeto antigo **não** devem ser importados. Preservam-se o universo, o roteiro, o elenco e a inspiração de gênero em RPGs de ação de GBA. Não se pretende reproduzir uma tela, sprite, mapa ou música específica de Dragon Ball Buu’s Fury.

### Inventário estrutural do original

O jogo principal é um RPG de ação para Canvas/HTML5 e JS clássico, com arquivos especializados por responsabilidade. O HTML de entrada carrega 32 scripts. O diretório também contém uma integração alternativa de arte de personagens (`charart.js` e `charnew.js`), que não constava na sequência de scripts do HTML inspecionado.

| Área | Implementação original | Implicação para a reescrita |
|---|---|---|
| Motor | entrada, teclado/toque, câmera, transições, partículas, iluminação (`core.js`) | manter a fluidez, sem dependência do código antigo |
| Render | arte pré-renderizada, sprites procedurais, pós-processamento, cenas e efeitos | separar arte de chão, prop, ator e efeitos; resolução lógica consistente |
| Combate | movimento, golpes, esquiva, guarda, Tensão, Risco; inimigos e ataques telegráficos | antecipação visual, resposta imediata, hitboxes e recurso legíveis |
| Progressão | XP/nível, inventário, itens, economia, códice, checkpoints | estado serializável, recuperação segura após derrota |
| Narrativa | cenas e diálogos, eventos de interação, escolhas, cutscenes, capítulos | sequência de eventos independente da apresentação visual |
| Áudio | Web Audio procedural e estados musicais | música e efeitos próprios, mute e inicialização sob gesto |
| Capítulo 1 | prólogo, Shibuya, Meiryo, ataque, Voto e epílogo | escopo integral desta entrega |
| Capítulo 2 | Psico: caverna, Corrente Invisível, Belt, caça, docas, reator de Julios e relógio | fora do escopo desta reconstrução |
| Capítulo 3 | Aetheria: travessia, Magnólia, trono, rota para Askaddin e outras regiões | fora do escopo desta reconstrução |

### Pontos fortes do jogo atual

- A escalada narrativa é gradual: silêncio cotidiano, presságios, ruptura, luta e consequência emocional.
- Haru e Kuro têm funções dramáticas distintas. A ação não é só combate: o que se perde é construído pelas interações anteriores.
- O combate do pátio muda objetivos em vez de repetir uma única barra de vida: proteger, sobreviver, despertar, enfrentar.
- Colegas resgatados, memórias, contos e objetos reforçam a exploração e dão consequência a decisões.
- Existe suporte a teclado e toque, assim como checkpoints e ferramentas internas para reproduzir cenas.

### Oportunidades da reconstrução

- Código independente e legível, com menos acoplamento entre atualização, renderização e narrativa.
- Cenários desenhados para serem navegáveis, não apenas ilustrações inteiras; cada elemento sólido deve ter uma pegada coerente.
- Coesão regional: madrugada fria, vitrines quentes, escola de luz neutra, pátio em fogo dourado e despertar violeta.
- Silhuetas dos personagens reconhecíveis em tamanho real, animação de caminhada, ações e retratos próprios.
- Interface adaptada à mão no celular, com texto legível e controles que não escondem os objetivos.
- Dificuldade justa: janela para esquiva, feedback de dano e salvamento antes de fases longas.
- O jogador deve saber o que fazer sem depender de instruções externas à tela.

### Roteiro obrigatório do Capítulo 1

| Ordem | Local / sequência | Evento e objetivo |
|---|---|---|
| 1 | Livro de contos | Entidade cria Chūmon; cinco Nações, guerra e divisão do mundo em camadas; a Terra fica com os humanos. |
| 2 | Apartamento, 06:20 | Pesadelo e luz no peito. Pegar celular com chamadas de Haru, vestir uniforme, sair. Interações: tios, livro, espelho, solidão. |
| 3 | Dōgenzaka | Caminhar sob neblina, falar com Dona Fumiko. Comércio e pistas sobre o clima. |
| 4 | Cruzamento de Shibuya | Atravessar trânsito e semáforos, notícias da névoa, canto nordeste. |
| 5 | Beco dos caçadores | Lúcios e Jinichi atravessam fenda, rastreiam o Núcleo Exponencial, temem outras Nações. |
| 6 | Galeria e portão | Encontrar Haru, que percebe o cansaço; Kuro chega com humor. A promessa de conversar depois da aula. |
| 7 | Colégio Meiryo | Corredor, ambiente cotidiano; sala 2-B. Salas opcionais e presságios. |
| 8 | Aula / ruptura | Sinal e Wi-Fi somem, luzes falham, peito lateja; caçadores veem que Aetheria mandou um executor. Fenda dourada, dragão, colégio atingido. |
| 9 | Corredor em chamas | Cano de ferro, brasas e lascas, portas emperradas e colegas opcionais; Kuro ajuda a evacuar; localizar Haru. |
| 10 | Pátio / escolta | Executor de Aetheria: dragão dourado de olhos verdes; proteger Haru e chegar ao refúgio. Se ela cair, auxiliá-la. |
| 11 | Barreira | Lúcios cria a barreira; Jinichi combate; segurar as ameaças até a queda da proteção. |
| 12 | Sacrifício | Hakkai protege Haru dos escombros, aceita pagar o preço; nove batimentos do Voto, despertar violeta. |
| 13 | Luta desperta | Tensão alimenta o poder; enfrentar o executor com força e pulsos, não terminar só por cutscene. A garra é apagada e o dragão foge. |
| 14 | O Recibo | Braços necrosados, preço do Voto, Lúcios explica a caça, Haru sente medo. Despedida e passagem pela fenda. |
| 15 | Conclusão | Capítulo 1 encerrado, transição narrativa à guerra. Contabilizar progresso. |

### Conteúdo secundário

O original possui cinco contos (Entidade, demônios e anjos, psicopombos, Aetheria, humanos) e cinco memórias (tios, foto da turma, muro, café e desenho). A loja de conveniência, o café, a biblioteca, a enfermaria e o clube de artes reforçam o cotidiano e o presságio.

### Critérios de aceitação para o teste jogável

- Abrir direto em navegador moderno sem erro; primeira partida e continuar devem ser ações reais.
- Em teclado e toque, caminhar com diagonal normalizada e câmera seguir o jogador.
- Cada objetivo tem um caminho acessível, uma interação explícita e transição correta.
- Colecionáveis não bloqueiam a história. Diálogos opcionais podem ser deixados para trás.
- Atores e objetos têm ordenação por profundidade; obstáculos não aprisionam o jogador.
- Combate com ataque, esquiva, guarda, feedback de acerto, recarga de habilidade e comportamento conclusivo de inimigos.
- Derrota permite reiniciar a fase sem refazer tudo.
- Escolta, defesa, Voto e luta desperta são interativos; epílogo conclui a história.
- Nenhum asset/código do jogo original ou de Dragon Ball é usado diretamente.
- Projeto não altera o repositório anterior. Novo repositório só será utilizado após o proprietário fornecer o endereço.

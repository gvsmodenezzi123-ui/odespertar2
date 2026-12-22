# O Despertar do Mensageiro do Fim

## Etapa 2 na Unreal Engine 5.7

Projeto C++ de um ARPG 2,5D com câmera de 480 × 270 pixels. Shin Hakkai começa em seu quarto. Atravesse a porta à direita para chegar ao corredor principal. A passagem verde segue pela Sala 2-B. A azul, mais abaixo, leva direto à Ala B. Ambas as rotas chegam ao pátio interno. O ginásio permanece selado.

![Quarto do Hakkai](Docs/Quarto.png)

![Aviso da investida no corredor](Docs/Corredor.png)

Os dois quadros foram gerados pelos testes do renderizador C++. A compilação pelo Unreal Build Tool, o teste no editor e o empacotamento para dispositivos ainda precisam de validação.

## Abrir o projeto

Baixe o repositório inteiro e extraia o ZIP. Instale a Unreal Engine 5.7 com a ferramenta de compilação C++ da plataforma. O atlas e os dados de sala já estão incluídos. O jogo funciona sem servidor, navegador ou Node.js.

1. **Windows** — com o Visual Studio 2022 e a carga de trabalho de desenvolvimento de jogos com C++ instalados, execute [Abrir-No-Windows.bat](Abrir-No-Windows.bat). Ele compila o alvo `DespertarEditor` e inicia o jogo em janela pelo editor com `-game`. Se a engine estiver fora do diretório padrão, defina `UE_ROOT` com a pasta que contém `Engine`.
2. **macOS ou Linux** — na pasta `Unreal`, execute `UE_ROOT="/caminho/da/UE_5.7" sh Abrir.sh` com o compilador da plataforma instalado.
3. **Para editar** — abra [Despertar.uproject](Despertar.uproject), compile o módulo se solicitado e clique em **Play**. O mapa padrão é `/Engine/Maps/Entry`. A cena 2D aparece durante a partida, criada pelo código de jogo. A janela de edição do mapa fica vazia.

Os scripts usam o editor local. Para distribuir uma versão instalável, gere um pacote do alvo `Despertar`. Para iOS, configure o identificador do aplicativo, o provisionamento e a assinatura com Xcode em um Mac. O projeto já define orientação horizontal e inclui o analógico.

## Controles

| Ação | Teclado e mouse | Controle ou toque |
|---|---|---|
| Andar | WASD ou setas | Analógico esquerdo |
| Combo | J, X, Z ou clique esquerdo, uma vez por golpe | Botão de baixo ou Ataque |
| Dash | K, C ou Shift | Botão da direita ou Dash |
| Repetir após a derrota | R ou ataque | Ataque |
| Diagnóstico | F3 ou Tab | F3 no canto superior direito |
| Colisões e grade | H e G | Teclado |
| Teste de pausa de impacto | 3, 4, 5 ou 6 | Teclado |

O HUD informa a zona e a sala. O painel de diagnóstico mostra HP, Tensão Vital, nível, XP, tempo do dash, estado dos personagens, FPS e contadores dos pools. A faixa vermelha indica a investida, a linha azul indica o tiro e a área laranja indica o esmagamento. Ataque em sequência para quebrar a guarda do inimigo pesado.

## Conferir a migração

- Saia do quarto, derrote um inimigo, volte ao quarto e entre de novo. Os inimigos reaparecem, o XP permanece e os projéteis antigos são descartados. A próxima transição exige 250 ms. A chegada protege Shin por 54 passos de simulação.
- A partir de uma partida nova, mantenha direita por 1.850 passos a 60 Hz. O teste de referência da versão web `59c4a92` chega ao corredor no passo 231, à Sala 2-B no 654, à Ala B no 978 e ao pátio no 1.353. O resultado esperado no fim do trajeto é 102 HP junto à porta selada. Outros movimentos e golpes mudam esse resultado.
- No console do editor, execute `Automation RunTests Despertar.Etapa2` para testar a leitura do atlas, as classes de jogo e a travessia.
- Fora do editor, use `sh Tests/run.sh` com um compilador C++20 para os 20 testes de lógica, entrada e áudio. O comando `node Tools/preview.cjs` repete os testes e acrescenta a validação de sete quadros em `Saved/Frames`. Essa ferramenta opcional usa o módulo `@napi-rs/canvas` para ler e gravar PNG.

## Onde alterar o jogo

| Arquivo em `Source/Despertar/Private` | Responsabilidade |
|---|---|
| `DespertarGameMode.h/.cpp` | GameMode, controle local, toque, textura com filtragem por vizinho mais próximo e HUD. Os Blueprints podem consultar a sala, o HP e o nível e receber `OnSchoolRoomChanged`. |
| `DespertarAudio.h/.cpp` e `Stage/SchoolAudio.h` | Componente de síntese da Unreal, fila de sons e mixer independente da pausa de impacto. |
| `Stage/SchoolSim.h/.cpp` | Passo fixo, câmera, colisões, navegação, troca de sala e pools. |
| `Stage/SchoolCombat.cpp` | Combo, dash, inimigos, dano, recuperação e progressão. |
| `Stage/SchoolPixels.h/.cpp` | Ordenação por profundidade, sombras, sprites, avisos, analógico e diagnóstico. |
| `Stage/SchoolMap.inl` | Portas, obstáculos, posições iniciais e recortes do atlas [School.png](Content/Pixel/School.png). |

Para substituir a arte, preserve as dimensões e os recortes do atlas ou atualize a tabela junto com a imagem. O comando opcional `node Tools/export-atlas.mjs` regenera ambos a partir de `../src` e substitui alterações manuais nesses dois arquivos. A execução dessa ferramenta também usa `@napi-rs/canvas`.

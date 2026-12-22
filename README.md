# Chūmon – O despertar do mensageiro do fim
## Capítulo 1 • Reconstrução independente v0.1

RPG de ação em pixel art em português. Reconstrução original em JavaScript e Canvas 2D, com roteiro e universo de Chūmon. O projeto anterior permanece intacto.

### Jogar
Abra `index.html` em um navegador moderno. O jogo não precisa de dependências externas, servidor, login ou download de assets em tempo de execução. Os checkpoints são locais ao navegador.

| Controle | Ação |
|---|---|
| WASD / setas | Movimento |
| Z / Enter | Interagir / atacar |
| Segurar Z e soltar | Ataque giratório |
| X | Esquiva |
| Shift | Defesa |
| C | Pulso |
| V | Cura |
| Esc | Pausa / códice |

No celular, use o controle direcional e os botões de toque. Recomendamos a orientação horizontal.

### Código
- `index.html` — interface, responsividade e canvas.
- `engine.js` — entrada, movimento, colisão, checkpoints, combate e renderização.
- `chapter.js` — roteiro, cenas, NPCs e objetivos.
- `art.js` — arte autoral procedural em pixel art, personagens e arquitetura.
- `music.js` — trilha e som próprios via Web Audio.
- `assets/exportados/` — sprites PNG transparentes e atlas de quadros, exportados do próprio motor.
- `assets/mapas/` — 17 exportações dos mapas, sem atores, HUD ou efeitos dinâmicos, com manifesto das dimensões e objetos sólidos.

### Testes
O jogo não usa Node.js em tempo de execução. Para regenerar os PNGs e testar cenas localmente, instale `@napi-rs/canvas` como dependência de desenvolvimento:
```sh
npm install --no-save @napi-rs/canvas
node tools/export-art.cjs
node tools/export-maps.cjs
node tools/test-render.cjs
node tools/test-story.cjs
```
Abra `index.html?qa` para habilitar o seletor de cena de desenvolvimento via console (`qa.go(id)`, 0–16), sem salvar checkpoints.
O teste de roteiro automatiza pontos de interação e ataques; não substitui a exploração manual integral.

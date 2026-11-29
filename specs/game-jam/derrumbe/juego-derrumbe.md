# GAME JAM DERRUMBE — Juego DERRUMBE jugable en el reproductor

> **Status:** Borrador
> **Depends on:** SPEC 05, SPEC 06, SPEC 07
> **Date:** 2026-11-29
> **Game jam:** derrumbe (con los otros dos juegos: GRIETA `grieta`, DEMOLICIÓN `demolicion`)
> **Objective:** Crear el juego DERRUMBE (romper grupos de 3 o más bloques del mismo color mientras el muro sube desde abajo) y montarlo en `/juegos/derrumbe/jugar` como juego real del registro, con su fila nueva en el catálogo, sus puntos, filas subidas y grupos reflejados en ambos HUD y guardable en el leaderboard.

---

## Por qué existe esta spec

DERRUMBE es un PUZZLE de presión arcade. Un muro de bloques de colores sube desde el fondo del pozo, fila a fila. El jugador mueve un cursor y rompe grupos de 3 o más bloques del mismo color. Al romperlos, todo lo que había encima se derrumba hacia abajo y rellena el hueco. Si el muro desborda el techo, la partida acaba.

Interpreta el tema en su mecánica central: cada rotura provoca un derrumbe de columnas, y la puntuación `n² × 10` premia provocar derrumbes grandes en lugar de muchos pequeños. Es la sugerencia DERRUMBE de `references/game-suggestions-todo.md` (ronda 4 del `game-planner`), respetada tal cual: PUZZLE, `yellow`, fila nueva, `n² × 10` y `hudExtras` SUBIDA y GRUPOS.

Hoy no existe la fila `derrumbe` en `public.games`, así que `proxy.ts` responde 404 en `/juegos/derrumbe` y `/juegos/derrumbe/jugar`. No hay template en `references/resources/templates/started-games/`: es un juego nuevo. Usa las stats extra de SPEC 07.

---

## Scope

**In:**

- Catálogo: migración `insert` de la fila `derrumbe` en `public.games` (`title` `DERRUMBE`, `cat` `PUZZLE`, `cover` `cover-derrumbe`, `color` `yellow`, `sort_order` `9`), con el SQL de "Modelo de datos".
- Portada nueva `.cover-derrumbe` en `app/globals.css`, con el patrón de `cover-tetro` (fondo en degradado y `::after` con bloques de `linear-gradient`), diseñada con `/frontend-design`.
- Motor TypeScript strict en `lib/games/derrumbe/engine.ts` que implementa `GameEngine`, sin estado de módulo, con esta jugabilidad:
  - Pozo de `12 × 14` celdas de `38` px (456×532 px), en `x` 172–628 e `y` 34–566. Fila `0` arriba, fila `13` abajo.
  - Al empezar, las `6` filas inferiores (filas 8–13) están llenas de bloques de color al azar, uniforme entre los colores activos.
  - **Subida:** todo el muro sube de forma continua a `38 / riseTime` px/s, con `riseTime = max(1.5, 6 − (nivel − 1) × 0.5)` s por fila. Es decir, 6 s por fila en el nivel 1, 0,5 s menos por nivel y un mínimo de 1,5 s desde el nivel 10.
  - Por el borde inferior del pozo asoma la **fila entrante**: 12 bloques nuevos, atenuados, que ocupan la franja de alto igual al desplazamiento acumulado y no se pueden romper. El dibujo se recorta al rectángulo del pozo, así que la fila 0 se oculta por arriba a medida que sube.
  - Cuando el desplazamiento acumulado llega a `38` px, la fila entrante se fija: cada fila sube un puesto, la entrante pasa a ser la fila 13, se genera otra fila entrante y el desplazamiento vuelve a `0`. Cada fila fijada suma `1` a `Subida`.
  - **Colores activos** (solo afectan a las filas que se generan): `4` en los niveles 1–2 (cyan, magenta, yellow, green), `5` en los niveles 3–5 (más orange) y `6` desde el nivel 6 (más violet).
  - **Cursor:** marca una celda. Empieza en la columna `5`, fila `10`. Se mueve una celda con flechas o `W` `A` `S` `D` y no sale del pozo. Al fijarse una fila, el cursor sube una fila (como mucho hasta la fila 0) para seguir sobre el mismo bloque.
  - **Romper:** Espacio, `Z` o click rompen el grupo bajo el cursor. Un grupo es el conjunto de bloques del mismo color conectados en horizontal y vertical (4 vecinos).
    - Si el grupo tiene `3` o más bloques, se rompe entero.
    - Si tiene `1` o `2`, no pasa nada salvo una sacudida del cursor de `0,15` s. No hay penalización.
    - Sobre una celda vacía, no pasa nada.
  - **Derrumbe:** tras romper un grupo, los bloques de cada columna caen hasta apoyarse en el bloque de debajo o en el fondo. La lógica es instantánea; la caída se anima a `1400` px/s solo en el dibujo. No hay desplazamiento horizontal de columnas ni roturas en cadena automáticas.
  - **Sistema de puntos:**
    - Romper un grupo de `n` bloques suma `n² × 10` (`GROUP_POINTS`). Ejemplos: 3 → `90`, 4 → `160`, 5 → `250`, 10 → `1.000`.
    - Si tras el derrumbe el pozo queda vacío (las 168 celdas, sin contar la fila entrante), suma además `CLEAR_BONUS = 1000`.
    - Sin multiplicador por nivel ni otros bonus.
    - La puntuación nunca supera `SCORE_CAP = 9_999_999`: al llegar al tope deja de sumar y la partida sigue.
    - Cota del máximo teórico: un bloque aporta `10 × n` puntos dentro de un grupo de `n`, como mucho `10 × 168 = 1.680`. Desde el nivel 10 entran 12 bloques cada 1,5 s (8 por segundo), así que la cota es de unos `13.440` puntos por segundo, más los `CLEAR_BONUS`. Se pasaría de `9_999_999` en unos 12,5 minutos de partida, por eso hace falta `SCORE_CAP`.
  - **Nivel:** `floor(filas subidas / 10) + 1`. Empieza en `1`.
  - Sin vidas: `lives: null`. No se usa la fase `dead`.
  - **Peligro:** si hay algún bloque en las filas 0 o 1, el marco del pozo late en magenta con un periodo de `0,5` s.
  - **Fin:** si al fijar una fila ya hay algún bloque en la fila 0, el muro desborda → `phase: "gameover"` y el canvas dibuja `GAME OVER`. La fila no se fija.
- Stats extra en `snapshot.extra`: `rows` (filas subidas, etiqueta `Subida`) y `groups` (grupos rotos, etiqueta `Grupos`), declaradas en `hudExtras`.
- Definición `derrumbeDef` en `lib/games/derrumbe/index.ts` y entrada en `lib/games/registry.ts`.
- Mundo lógico 800×600 (4:3), nítido según `devicePixelRatio`, sin letterbox, con el pozo centrado y dos paneles dibujados en el canvas:
  - Panel izquierdo (`x` 0–172): `PUNTOS` (con `formatScore`), `NIVEL`, `SUBIDA` y `GRUPOS`.
  - Panel derecho (`x` 628–800): barra `PRÓXIMA FILA` (desplazamiento actual / 38), `COLORES` (número de colores activos) y la lista de controles.
- Dos HUD:
  - HUD de canvas: los dos paneles laterales.
  - HUD React `.player-hud`: `Jugador`, `Puntuación`, `Vidas` (`—`), `Nivel`, `Subida`, `Grupos`.
- Fase `ready`: el canvas dibuja el pozo con el patrón fijo `DEMO_PATTERN` en las filas 8–13 y los marcos de los paneles. No hay cursor, fila entrante, subida ni valores. No usa `Math.random()` ni toca el snapshot.
- Pantalla de inicio (`GameScreen`) con `startTitle: "DERRUMBE"` y controles: `←` `↑` `→` `↓` `WASD` `RATÓN` mover cursor, `ESPACIO` `Z` `CLICK` romper, `P` pausa.
- Fin de partida: el canvas dibuja `GAME OVER` (`--pixel`, magenta, con glow) y debajo `PUNTAJE: N` en `--mono`, sin instrucción de reinicio. El muro queda atenuado donde desbordó. El reproductor abre el modal `FIN DEL JUEGO`. `GUARDAR PUNTUACIÓN` guarda con `saveScore` y el jugador aparece en `/salon` y `/juegos/derrumbe`.
- Pausa (`PAUSA`, `P`, `Escape`, automática al perder el foco), `FIN`, `JUGAR DE NUEVO` e input bloqueado con el modal abierto (teclado y ratón): como SPEC 05.
- Estilo neón del Vault con `PALETTE`, diseñado con `/frontend-design`:
  - Bloques con el color de `BLOCK_COLORS` y un símbolo propio por color (círculo, triángulo, cuadrado, rombo, cruz, hexágono) para que se distingan sin depender del color.
  - Cursor `ink` con glow. Destello de `0,2` s del color del bloque en cada celda rota.
  - Fila entrante con `globalAlpha = 0.35`.

**Out of scope (para specs futuras):**

- Sonido y música.
- Sprites o imágenes.
- Subida manual de filas con una tecla.
- Roturas en cadena automáticas, combos y multiplicador por nivel.
- Desplazamiento horizontal de columnas vacías.
- Bloques especiales (bombas, comodines, bloques de piedra).
- Modo contrarreloj o selección de nivel inicial.
- Controles táctiles.
- Anti-trampas (validación de partidas en servidor).
- Tests (no hay framework configurado).

---

## Modelo de datos

- Constantes en `lib/games/derrumbe/constants.ts`:
  - `W = 800`, `H = 600`, `MAX_DT = 0.05`.
  - `COLS = 12`, `ROWS = 14`, `CELL = 38`, `BOARD_X = 172`, `BOARD_Y = 34` (el pozo va de `x` 172 a 628 y de `y` 34 a 566).
  - `START_ROWS = 6`, `START_CURSOR = { col: 5, row: 10 }`.
  - `MIN_GROUP = 3`, `GROUP_POINTS = (n: number) => n * n * 10`, `CLEAR_BONUS = 1000`, `SCORE_CAP = 9_999_999` (igual que `SCORE_MAX` de `lib/scores.ts`, duplicado porque ese módulo es `server-only`).
  - `ROWS_PER_LEVEL = 10`, `levelForRows = (rows: number) => Math.floor(rows / 10) + 1`.
  - `riseTimeFor = (level: number) => Math.max(1.5, 6 - (level - 1) * 0.5)` (s por fila).
  - `colorCountFor = (level: number) => (level >= 6 ? 6 : level >= 3 ? 5 : 4)`.
  - `FALL_SPEED = 1400` (px/s, solo dibujo), `SHAKE_DURATION = 0.15`, `BREAK_FX_DURATION = 0.2`, `DANGER_ROWS = 2`, `DANGER_PERIOD = 0.5` (s), `INCOMING_ALPHA = 0.35`.
  - `PALETTE` con los hex de `app/globals.css` (`bg #000000`, `ink #e6e9ff`, `inkDim #8a8fb5`, `inkFaint #4a4f70`, `cyan #00f5ff`, `magenta #ff006e`, `yellow #f5ff00`, `green #00ff88`) más `orange #ffae00` y `violet #aa00ff` (los mismos que SPEC 08 y 09).
  - Colores y símbolos de bloque:

```ts
export type BlockGlyph = "circle" | "triangle" | "square" | "diamond" | "cross" | "hex";

// Índice 0..5. Los colores activos son siempre los primeros colorCountFor(level).
export const BLOCK_COLORS: readonly { color: string; glyph: BlockGlyph }[] = [
  { color: PALETTE.cyan, glyph: "circle" },
  { color: PALETTE.magenta, glyph: "triangle" },
  { color: PALETTE.yellow, glyph: "square" },
  { color: PALETTE.green, glyph: "diamond" },
  { color: PALETTE.orange, glyph: "cross" },
  { color: PALETTE.violet, glyph: "hex" },
];

// Filas 8..13 de la fase `ready`, índices de color 0..3.
export const DEMO_PATTERN: readonly string[] = [
  "001122330011",
  "011223300112",
  "112233001122",
  "122330011223",
  "223300112233",
  "233001122330",
];
```

- Sin `entities.ts`: el juego es una matriz.
- Estado en el closure de `createDerrumbeGame`:

```ts
type Cell = number; // -1 vacía, 0..5 índice de BLOCK_COLORS

board: Cell[][];        // ROWS × COLS, fila 0 arriba
incoming: Cell[];       // COLS bloques de la fila entrante
riseOffset: number;     // px de subida acumulados, 0..CELL
cursor: { col: number; row: number };
fallOffset: number[][]; // ROWS × COLS, px que le quedan a cada bloque por caer (solo dibujo)
breakFx: { col: number; row: number; color: number; elapsed: number }[];
shake: number;          // s restantes de sacudida del cursor
score: number; rows: number; groups: number; level: number;
phase: GamePhase; paused: boolean; inputEnabled: boolean;
time: number;           // s de juego, para el latido de peligro
```

- Snapshot: `{ phase, paused, score, lives: null, level, extra: { rows, groups } }`, comparado con `sameSnapshot` de `lib/games/types.ts`. `onChange` nunca se emite por frame.
- `derrumbeDef`:
  - `id: "derrumbe"`, `create: createDerrumbeGame`, `world: { width: 800, height: 600 }`.
  - `initialSnapshot: { phase: "ready", paused: false, score: 0, lives: null, level: 1, extra: { rows: 0, groups: 0 } }`.
  - `startTitle: "DERRUMBE"`.
  - `controls: [{ keys: ["←", "↑", "→", "↓", "WASD", "RATÓN"], label: "mover cursor" }, { keys: ["ESPACIO", "Z", "CLICK"], label: "romper" }, { keys: ["P"], label: "pausa" }]` (etiquetas únicas: `GameScreen` usa `label` como `key`).
  - `pauseHint: "PULSA REANUDAR, P O ESC PARA CONTINUAR"`.
  - `hudExtras: [{ key: "rows", label: "Subida" }, { key: "groups", label: "Grupos" }]`.
- Base de datos: migración nueva en `supabase/migrations/` con el nombre `insert_game_derrumbe` (el timestamp del archivo lo pone `npx supabase migration new insert_game_derrumbe`) y este SQL:

```sql
insert into public.games (id, title, short, long, cat, cover, color, sort_order) values
  ('derrumbe', 'DERRUMBE',
   'Rompe grupos de color antes de que el muro te alcance.',
   'Un muro de bloques cromáticos sube desde el abismo fila tras fila. Rompe grupos de tres o más del mismo color y deja que todo lo de encima se derrumbe. Cuanto mayor el grupo, más brutal la recompensa.',
   'PUZZLE', 'cover-derrumbe', 'yellow', 9);
```

---

## Estructura de archivos

```
lib/games/derrumbe/
  constants.ts      (nuevo: constantes, PALETTE, BLOCK_COLORS, DEMO_PATTERN)
  engine.ts         (nuevo: createDerrumbeGame: CreateEngine)
  index.ts          (nuevo: derrumbeDef: RealGameDef)
lib/games/registry.ts   (modificar: añadir derrumbeDef)
supabase/migrations/*_insert_game_derrumbe.sql   (nuevo, timestamp generado por la CLI)
app/globals.css     (modificar: añadir .cover-derrumbe)
```

No cambian `lib/games/types.ts`, `components/game-player.tsx`, `components/game-screen.tsx`, `lib/catalog.ts`, `lib/scores.ts`, `proxy.ts` ni `app/juegos/[id]/jugar/actions.ts`.

---

## Plan de implementación

1. Crear la migración con `npx supabase migration new insert_game_derrumbe`, pegar el SQL de "Modelo de datos" y aplicarla con `npx supabase db push`. Antes, comprobar con `execute_sql` que `sort_order = 9` sigue libre; si lo ocupa otra fila, usar el máximo actual + 1 y anotarlo en la tabla de decisiones. Añadir `.cover-derrumbe` en `app/globals.css` con `/frontend-design`. Verificar: `execute_sql` devuelve la fila `derrumbe`, `get_advisors` (security) no muestra avisos nuevos y, tras reiniciar `npm run dev`, `/juegos/derrumbe` muestra la portada y `/juegos/derrumbe/jugar` usa la simulación de SPEC 01.
2. Crear `lib/games/derrumbe/constants.ts` con todo el modelo de datos. Verificar: `npx tsc --noEmit`.
3. Crear `lib/games/derrumbe/engine.ts` con la lógica:
   - Estado en el closure, `resetGame()`, `randomRow(level)` y `findGroup(col, row)` con búsqueda en anchura sobre 4 vecinos.
   - `breakAt(col, row)`: grupo, puntos con `SCORE_CAP`, `groups`, derrumbe por columnas con `fallOffset`, `CLEAR_BONUS`.
   - `commitRow()`: comprobación de desborde, desplazamiento del tablero y del cursor, nueva fila entrante, `rows` y nivel.
   - Fases `ready → playing → gameover`, loop con `dt` limitado a `MAX_DT` y `lastTime = null` al reanudar.
   - `onChange` con `sameSnapshot` y `extra: { rows, groups }`.
   Verificar: `npx tsc --noEmit`.
4. Añadir el input en `engine.ts`:
   - `keydown` / `blur` en `window`, `visibilitychange` en `document` y `mousemove` / `mousedown` en el canvas, todos quitados en `destroy()`.
   - Flechas y `W` `A` `S` `D` mueven el cursor, con la repetición del sistema operativo.
   - Espacio y `Z` rompen ignorando `e.repeat`. Espacio en `ready` solo inicia, sin romper.
   - `P` y `Escape` alternan pausa.
   - El ratón convierte a coordenadas del mundo con `getBoundingClientRect()` (`(clientX − rect.left) × W / rect.width`, igual en `y`) y fija el cursor en la fila `floor((y − 34 + riseOffset) / 38)` y la columna `floor((x − 172) / 38)`. Fuera del pozo o sobre la fila entrante (fila calculada `>= 14`) se ignora. `mousedown` con el botón 0 rompe.
   - Teclado y ratón solo actúan en `playing`, sin pausa y con el input activo.
   - `preventDefault` en flechas y Espacio. Se ignoran eventos con el foco en `INPUT`, `TEXTAREA`, `SELECT`, `BUTTON` o `contentEditable`.
   - `setInputEnabled(false)` ignora teclado y ratón.
   Verificar: `npx tsc --noEmit`.
5. Dibujar en `engine.ts`: paneles, pozo con recorte (`clip`) a su rectángulo, bloques desplazados por `riseOffset` y `fallOffset`, fila entrante atenuada, cursor, destellos, latido de peligro, fin de partida y la fase `ready` con `DEMO_PATTERN`. Fuentes con `getComputedStyle(document.documentElement)` (`--pixel`, `--mono`). Verificar: `npx tsc --noEmit`.
6. Crear `lib/games/derrumbe/index.ts` con `derrumbeDef` y registrarlo en `lib/games/registry.ts`. Verificar: `/juegos/derrumbe/jugar` muestra la pantalla de inicio de DERRUMBE con el pozo de fondo y se juega.
7. Aplicar el estilo neón con `/frontend-design`: símbolos de bloque, cursor, destellos, glow con `shadowBlur` solo en el cursor, los destellos y el texto de fin. Los bloques van con relleno y trazo, sin glow.
8. Probar GAME OVER → modal → guardar con sesión → el jugador aparece en `/salon` (pestaña DERRUMBE) y en `/juegos/derrumbe`.
9. Correr `npm run lint`, `npx tsc --noEmit` y `npm run build`. `getGames` usa `cacheLife("days")`: si `/biblioteca` no muestra DERRUMBE en desarrollo, reiniciar el servidor; en producción aparece con el nuevo build/deploy.

---

## Criterios de aceptación

**Comunes:**

- [ ] `npm run lint`, `npx tsc --noEmit` y `npm run build` pasan sin errores ni avisos de "uncached data accessed outside of `<Suspense>`".
- [ ] `/juegos/derrumbe` y `/juegos/derrumbe/jugar` responden 200 y muestran el título DERRUMBE.
- [ ] `lib/games/registry.ts` contiene `derrumbe` y su motor implementa `GameEngine` sin estado de módulo.
- [ ] Al entrar a `/juegos/derrumbe/jugar` se ve la pantalla de inicio con los controles y `PULSA ESPACIO PARA EMPEZAR`; la partida no empieza hasta pulsar Espacio o hacer click.
- [ ] La puntuación, las vidas y el nivel del HUD del canvas y del HUD React coinciden en todo momento.
- [ ] `PAUSA`, `P` y `Escape` congelan el juego y muestran `EN PAUSA`; `REANUDAR`, `P` o `Escape` lo reanudan sin salto de posiciones.
- [ ] Cambiar de pestaña o de ventana pausa el juego automáticamente.
- [ ] Al terminar la partida el canvas muestra el fin de partida con el puntaje y se abre el modal `FIN DEL JUEGO` con la misma puntuación.
- [ ] `FIN` abre el modal con la misma puntuación que muestran los HUD.
- [ ] `JUGAR DE NUEVO` cierra el modal y empieza una partida nueva con el estado inicial en ambos HUD.
- [ ] Con el modal abierto, el teclado no mueve ni acciona nada en el juego.
- [ ] Con sesión, `GUARDAR PUNTUACIÓN` guarda la partida, muestra `▸ PUNTUACIÓN GUARDADA · PUESTO #N_` y el jugador aparece en `/salon` (pestaña DERRUMBE) y en `/juegos/derrumbe`.
- [ ] Sin sesión, el modal muestra `INICIA SESIÓN PARA GUARDAR`.
- [ ] Las flechas y Espacio no hacen scroll de la página mientras se juega.
- [ ] Navegar a otra página y volver a `/juegos/derrumbe/jugar` (varias veces) no duplica velocidad, input ni listeners.
- [ ] El canvas se ve nítido con `devicePixelRatio` 2 y mantiene su proporción al redimensionar la ventana.
- [ ] El canvas usa la paleta neón del Vault.
- [ ] En un dispositivo táctil sin puntero fino, la pantalla de inicio muestra `REQUIERE TECLADO`.
- [ ] ASTEROIDES, CAÍDA, BLOQUE BUSTER, SERPENTINA y los juegos simulados siguen funcionando igual.
- [ ] No hay errores en la consola del navegador durante una partida completa.

**Específicos de DERRUMBE:**

- [ ] `public.games` contiene la fila `derrumbe` con `title` `DERRUMBE`, `cat` `PUZZLE`, `cover` `cover-derrumbe`, `color` `yellow` y `sort_order` `9`.
- [ ] `/biblioteca` muestra DERRUMBE con la portada `.cover-derrumbe` y aparece al filtrar por `PUZZLE`.
- [ ] El HUD React muestra `Jugador`, `Puntuación`, `Vidas` con `—`, `Nivel`, `Subida` y `Grupos`, en ese orden.
- [ ] `Subida` y `Grupos` del HUD React coinciden en todo momento con `SUBIDA` y `GRUPOS` del panel izquierdo del canvas.
- [ ] En fase `ready` el canvas muestra el pozo con el patrón fijo en sus 6 filas inferiores, sin cursor, sin fila entrante y sin valores en los paneles.
- [ ] Al empezar, las 6 filas inferiores están llenas, el cursor está en la columna 5, fila 10, y ambos HUD muestran `0` en `Subida` y `Grupos`.
- [ ] Pulsar Espacio en `ready` inicia la partida sin romper ningún grupo.
- [ ] Las flechas y `W` `A` `S` `D` mueven el cursor una celda y no lo sacan del pozo.
- [ ] Mover el ratón sobre el pozo coloca el cursor en la celda bajo el puntero, también con la ventana redimensionada y con el muro a media subida.
- [ ] Romper un grupo de 3 bloques suma 90 puntos, de 4 suma 160, de 5 suma 250 y de 10 suma 1.000.
- [ ] Pulsar romper sobre un grupo de 1 o 2 bloques no rompe nada, no suma puntos y sacude el cursor.
- [ ] Mantener Espacio pulsado rompe un solo grupo.
- [ ] Tras romper un grupo, los bloques de encima caen en su columna hasta apoyarse, sin huecos debajo.
- [ ] Cada grupo roto suma 1 a `Grupos` en ambos HUD.
- [ ] Dejar el pozo vacío tras un derrumbe suma 1.000 puntos más.
- [ ] En el nivel 1 el muro tarda 6 s en subir una fila, en el nivel 2 tarda 5,5 s y desde el nivel 10 tarda 1,5 s.
- [ ] Cada fila fijada suma 1 a `Subida` en ambos HUD y el cursor sube una fila con el muro.
- [ ] Al llegar a 10 filas subidas el nivel pasa a 2 en ambos HUD, y a 3 a las 20.
- [ ] Las filas generadas usan 4 colores en los niveles 1–2, 5 en los niveles 3–5 y 6 desde el nivel 6.
- [ ] Cada color de bloque tiene un símbolo distinto dentro.
- [ ] La fila entrante se ve atenuada bajo el pozo y no se puede romper.
- [ ] Con algún bloque en las 2 filas superiores, el marco del pozo late en magenta.
- [ ] Si al fijar una fila ya hay un bloque en la fila superior, el canvas muestra `GAME OVER` y `PUNTAJE: N` y se abre el modal.
- [ ] La puntuación no supera 9.999.999 aunque se sigan rompiendo grupos.
- [ ] Con el juego en pausa o con el modal abierto, ni el teclado ni el ratón mueven el cursor ni rompen bloques.
- [ ] Al reanudar tras una pausa larga, el muro no sube de golpe.

---

## Decisiones tomadas y descartadas

| Decisión | Alternativa descartada | Motivo |
| --- | --- | --- |
| Fila nueva `derrumbe` con `sort_order` `9` | Reutilizar una fila simulada | Ninguna fila simulada (`gloton`, `invasores`, `ranaria`, `duelo-pixel`) es un puzzle de grupos. Decisión de game-jam (autónoma): 9 es el máximo del catálogo (8) + 1; GRIETA usa 10 y DEMOLICIÓN 11. |
| PUZZLE · `yellow`, puntos `n² × 10`, extras `Subida` y `Grupos` | Cambiar categoría, color o fórmula | Indicación del encargo: respetar la sugerencia DERRUMBE del ToDo tal cual. |
| Sin multiplicador por nivel | `n² × 10 × nivel` | Decisión de game-jam (autónoma): respeta la fórmula literal de la sugerencia. El nivel ya premia al sobrevivir más tiempo, porque llegan más bloques por minuto. |
| `CLEAR_BONUS = 1000` al vaciar el pozo | Sin bonus | Decisión de game-jam (autónoma): premia la habilidad de limpiar el pozo y separa el leaderboard sin cambiar la fórmula base. |
| `SCORE_CAP = 9_999_999` en el motor | Sin tope, como SPEC 08 y 09 | La cota teórica (unos 13.440 puntos por segundo desde el nivel 10) supera el máximo guardable en unos 12,5 minutos. Mismo criterio que CAÍDA. |
| Pozo 12×14 de 38 px centrado con paneles laterales | Pozo a pantalla completa / celdas de 30 px | Decisión de game-jam (autónoma): mismo patrón que CAÍDA. Bloques grandes y legibles y espacio para el HUD de canvas. |
| Subida continua (6 s por fila en nivel 1, −0,5 s por nivel, mínimo 1,5 s) | Subida a saltos / velocidad fija | Decisión de game-jam (autónoma): la subida suave se lee como presión constante. El mínimo de 1,5 s deja jugar en niveles altos. |
| Nivel cada 10 filas subidas | Nivel por grupos rotos | Decisión de game-jam (autónoma): la dificultad sube con el tiempo y no castiga romper mucho. |
| 4, 5 y 6 colores según el nivel | Siempre 5 colores | Decisión de game-jam (autónoma): pocos colores al principio forman grupos grandes; más colores después suben la dificultad. |
| Sin vidas (`lives: null`) y fin al desbordar | 3 vidas que vacían filas | Decisión de game-jam (autónoma): el desborde es el derrumbe final y el contrato reserva `dead` para juegos con vidas. |
| Romper con cursor + Espacio/`Z` y con ratón | Solo teclado / intercambio de bloques | Decisión de game-jam (autónoma): el contrato pide teclado y permite ratón sobre el canvas como apoyo. Intercambiar bloques sería TRIADA. |
| Grupos de 1–2 sin penalización, solo sacudida | Penalizar con una subida | Decisión de game-jam (autónoma): un error de cursor ya cuesta tiempo bajo presión. |
| Lógica de derrumbe instantánea con caída animada solo en el dibujo | Estado de caída en la lógica | Evita estados intermedios en los que no se puede romper y simplifica la búsqueda de grupos. |
| Sin roturas en cadena automáticas | Cascadas como TRIADA | Decisión de game-jam (autónoma): el jugador decide cada derrumbe, que es el núcleo del juego. |
| Símbolo propio por color | Solo color | Legibilidad y daltonismo: con 6 colores, magenta y violet o yellow y orange se confunden. |
| Movimiento del cursor con repetición del sistema operativo; romper ignora `e.repeat` | Ignorar la repetición en todo | Mismo criterio que CAÍDA: mover es continuo, romper es una acción discreta. |
| `ready` con patrón fijo `DEMO_PATTERN` | Pozo vacío / patrón al azar | Da contexto sin `Math.random()` en la demo. |
| Glow solo en el cursor, los destellos y el texto de fin | Glow en todos los bloques | Rendimiento: hasta 180 bloques por frame. |
| Un solo control por acción (`mover cursor`, `romper`, `pausa`) | Un control por tecla | `GameScreen` usa `label` como `key` de React (lección de SPEC 08). |

---

## Riesgos identificados

| Riesgo | Mitigación |
| --- | --- |
| StrictMode monta el efecto dos veces y crea dos motores. | `GameScreen` llama a `destroy()` en el cleanup. `destroy()` cancela el rAF y quita todos los listeners, también `mousemove` y `mousedown`. |
| El `dt` acumulado tras una pausa sube el muro varias filas de golpe. | `lastTime = null` al reanudar y `dt` limitado a `MAX_DT = 0.05`. Como mucho se fija una fila por frame. |
| El ratón apunta a la celda equivocada con el muro a media subida o el canvas escalado. | Conversión con `getBoundingClientRect()` y `W / rect.width`, sumando `riseOffset` a la `y`. Hay un criterio específico. |
| La búsqueda de grupos o el derrumbe se vuelven lentos. | Búsqueda en anchura sobre 168 celdas como máximo, solo al romper. Nunca por frame. |
| Colores parecidos (yellow/orange, magenta/violet) confunden al jugador o a personas daltónicas. | Símbolo propio por color y orange y violet solo desde los niveles 3 y 6. |
| Una partida muy larga supera el máximo guardable. | `SCORE_CAP = 9_999_999` en el motor. |
| `sort_order` `9` ya está ocupado al implementar (otra spec se implementó antes). | El paso 1 lo comprueba con `execute_sql` antes de aplicar la migración y usa el máximo + 1. |
| El catálogo cacheado (`cacheLife("days")`) no muestra la fila nueva. | Reiniciar el servidor de desarrollo; en producción, nuevo build/deploy. Se menciona en el paso 9. |

---

## Lo que **no** entra en esta spec

- Sonido y música.
- Sprites o imágenes.
- Subida manual de filas.
- Roturas en cadena, combos y multiplicador por nivel.
- Desplazamiento horizontal de columnas.
- Bloques especiales.
- Contrarreloj y selección de nivel inicial.
- Controles táctiles.
- Anti-trampas.
- Tests.

Cada uno de estos, si llega, va en su propia spec.

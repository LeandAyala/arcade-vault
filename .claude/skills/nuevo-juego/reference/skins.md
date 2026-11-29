# Contrato de skins de los juegos reales

Todo juego de `lib/games/registry.ts` tiene **al menos tres skins**: `clasico` (por defecto), `neon` y `retro`. Las tres se ven bien sobre fondo oscuro, que es el único modo de la app. El agente `skin-designer` (`.claude/agents/skin-designer.md`) audita e implementa este contrato; `/nuevo-juego` y `game-jam` lo exigen en cada spec nueva.

Una skin abarca:

- la **paleta del canvas** que dibuja el motor;
- el **acento del marco CRT y del HUD React** del reproductor.

## 1. Piezas compartidas

### `lib/games/skins.ts`

```ts
export type SkinId = "clasico" | "neon" | "retro";
export const SKIN_IDS: readonly SkinId[] = ["clasico", "neon", "retro"];
export const DEFAULT_SKIN: SkinId = "clasico";
export const SKIN_LABELS: Record<SkinId, string> = { clasico: "CLÁSICO", neon: "NEÓN", retro: "RETRO" };

/** Claves mínimas de toda paleta; cada juego añade las suyas (piezas, ladrillos, frutas…). */
export interface GamePalette {
  bg: string;
  ink: string;
  inkDim: string;
  inkFaint: string;
  /** Color del elemento principal del jugador (punto de la muestra del selector). */
  accent: string;
  /** Multiplicador del `shadowBlur` base del juego: neon > 1, clasico = 1, retro ≤ 0.3. */
  glow: number;
}

export const isSkinId = (v: unknown): v is SkinId => SKIN_IDS.includes(v as SkinId);

/** Ratio de contraste WCAG 2.x entre dos hex `#rrggbb`. */
export function contrastRatio(a: string, b: string): number;
```

`glow` es un número, no un color: las paletas son `GamePalette & Record<string, string | number>` a efectos de tipo; cada juego declara su propio tipo de paleta.

### `lib/games/types.ts`

```ts
export interface EngineOptions {
  onChange: (snapshot: GameSnapshot) => void;
  /** Skin con la que arranca el motor. */
  skin: SkinId;
}

export interface GameEngine {
  // …
  /** Cambia la paleta sin reiniciar la partida ni tocar el snapshot; se ve en el siguiente frame. */
  setSkin(skin: SkinId): void;
}

export interface RealGameDef {
  // …
  /** Paletas del juego. Obligatorio: tsc falla si a un juego le falta una skin. */
  skins: Record<SkinId, GamePalette>;
}
```

### Por juego: `lib/games/<id>/skins.ts`

```ts
import type { GamePalette, SkinId } from "@/lib/games/skins";

export interface <Nombre>Palette extends GamePalette {
  cyan: string; magenta: string; /* …una clave por color que use el motor */
}

export const SKINS = {
  clasico: { /* la PALETTE histórica del juego, idéntica */ },
  neon: { /* … */ },
  retro: { /* … */ },
} satisfies Record<SkinId, <Nombre>Palette>;
```

- Las tres paletas tienen **las mismas claves**.
- `clasico` reproduce la `PALETTE` anterior **hex por hex**: activar CLÁSICO no cambia nada visible.
- Las claves nombran el **rol** cuando el color depende de la skin (`ship`, `bullet`, `hudScore`…) o se mantienen los nombres históricos (`cyan`, `magenta`) si el juego ya los usa; en ese caso, en `neon`/`retro` el valor puede no ser cian ni magenta. Se documenta en un comentario.
- `PALETTE` deja de existir en `constants.ts` (o queda como `export const PALETTE = SKINS.clasico` solo si algún archivo fuera del motor lo necesita).

### En el motor

- `let pal: <Nombre>Palette = SKINS[options.skin];` dentro del closure. **Nunca** un import de paleta usado directamente al dibujar.
- `setSkin(skin) { pal = SKINS[skin]; }` — sin `onChange`, sin reiniciar, sin tocar el estado de la partida. Si el motor cachea colores (gradientes, `Path2D` coloreados, canvas offscreen), los regenera aquí.
- Las funciones auxiliares (`entities.ts`, `fruits.ts`…) reciben la paleta por parámetro.
- `shadowBlur = BASE * pal.glow`; con `glow === 0` no se asigna `shadowColor` (rendimiento).
- Ningún hex literal en `engine.ts` ni en sus auxiliares: todo color sale de `pal` (los `rgba(…)` se construyen con un helper `withAlpha(pal.x, a)`).

## 2. Carácter de cada skin

| Skin | Fondo canvas | Acentos | Glow | Idea |
| --- | --- | --- | --- | --- |
| `clasico` | el actual (`#000000`) | tokens de `app/globals.css` | el actual (`glow: 1`) | La identidad del Vault. |
| `neon` | negro azulado/violeta muy oscuro (`#05030d` – `#0a0618`) | saturados, más fríos y luminosos (cian eléctrico, rosa, violeta, lima) | `glow` 1.6–2.2 en elementos clave | Sala recreativa de noche, tubos de neón. |
| `retro` | negro cálido (`#0c0a06` – `#100c08`) | paleta limitada de 4–6 tonos tipo fósforo ámbar/verde o 8-bit apagado | `glow` 0–0.3 | Monitor de fósforo de los 80: plano, sin brillos. |

- Las tres skins de un mismo juego se reconocen como el mismo juego: misma forma de las entidades; solo cambian colores y glow.
- Cada skin mantiene la semántica: GAME OVER sigue siendo el color de "peligro" de la skin y `¡VICTORIA!` el de "éxito"; ambos distintos entre sí.
- Diseño de paletas con `/frontend-design`.

## 3. Contraste sobre fondo oscuro (obligatorio)

Medido con `contrastRatio` (WCAG 2.x) contra `pal.bg`:

| Elemento | Umbral |
| --- | --- |
| Texto y valores del HUD de canvas, títulos de GAME OVER / victoria, `ink` | ≥ 4.5:1 |
| `inkDim` (etiquetas secundarias) | ≥ 4.5:1 |
| Entidades jugables (jugador, enemigos, proyectiles, piezas, ladrillos, comida) | ≥ 3:1 |
| `inkFaint` (rejillas, decoración) | ≥ 1.4:1 y < 3:1 (debe verse pero no competir) |
| Fondo `bg` | luminancia relativa ≤ la de `#15151f` (sigue siendo modo oscuro) |

Además:

- **Pares que deben distinguirse** (piezas de CAÍDA entre sí, tipos de ladrillo, frutas, jugador vs. enemigos): ratio entre ellos ≥ 1.3:1 **o** diferencia de tono ≥ 30°. En `retro`, con paleta limitada, se cumple con luminancia.
- **Daltonismo:** el jugador y el peligro principal no se distinguen solo por rojo/verde.

### Script de comprobación

El agente lo ejecuta con `node` pasando los hex (no importa TS):

```bash
node -e '
const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4);return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]};
const R=(a,b)=>{const[x,y]=[L(a),L(b)].sort((p,q)=>q-p);return (x+0.05)/(y+0.05)};
const [bg,...cs]=process.argv.slice(1);
for(const kv of cs){const[k,h]=kv.split("=");console.log(k.padEnd(12),h,R(h,bg).toFixed(2))}
console.log("bg lum",L(bg).toFixed(4),"max",L("#15151f").toFixed(4));
' "#000000" ink=#e6e9ff inkDim=#8a8fb5 cyan=#00f5ff
```

## 4. Reproductor

- **Skin global del jugador** (la misma en todos los juegos), guardada en `localStorage` con clave `av-skin`:
  - lectura y escritura dentro de `try/catch`; valor inválido → `DEFAULT_SKIN`;
  - hook `useSkin()` con `useSyncExternalStore` (snapshot del servidor = `DEFAULT_SKIN`, evita desajuste de hidratación) que escucha el evento `storage` y un evento propio para el cambio en la misma pestaña.
- `GameScreen` crea el motor con `skin` y, en un efecto aparte, llama a `engineRef.current?.setSkin(skin)` al cambiar. **La skin no está en las dependencias del efecto que crea el motor**: cambiar de skin nunca reinicia la partida.
- **Selector** bajo el CRT en `RealGamePlayer` (no en la simulación): fila de chips con el estilo `.gp-themer .swatch` (`app/globals.css`), etiqueta `SKIN`, un chip por `SKIN_IDS` con `SKIN_LABELS` y un punto del color `def.skins[id].accent`. Chips `button type="button"` con `aria-pressed`, y `blur` tras el click (como `blurAfter`) para que Espacio siga siendo del juego. Se puede cambiar en `ready`, `playing`, pausa y `dead`; con el modal de FIN abierto también, sin efecto en el input.
- **Marco y HUD React:** clase `skin-<id>` en el contenedor `.av-player`. En `app/globals.css`:
  - `.skin-clasico` no redefine nada (aspecto actual);
  - `.skin-neon` y `.skin-retro` redefinen solo el borde/glow de `.crt`, `.crt-screen` y `.crt-bottom` y el color/`text-shadow` de `.hud-stat .v` (`lives`, `level`, `extra`), usando variables locales (`--skin-accent`, `--skin-glow`…) definidas en la propia clase;
  - los colores del HUD React también cumplen ≥ 4.5:1 sobre `--bg-2`.
- `game-player.tsx` y `game-screen.tsx` siguen sin conocer ningún juego concreto.

## 5. Criterio de aceptación común

```markdown
- [ ] El juego tiene las skins CLÁSICO, NEÓN y RETRO en `lib/games/<id>/skins.ts`; CLÁSICO se ve igual que antes, cambiar de skin en `ready`, `playing` o pausa no reinicia la partida ni cambia los HUD, la skin elegida se recuerda al recargar y todas cumplen los umbrales de contraste de `reference/skins.md`.
```

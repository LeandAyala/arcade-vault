# SPEC 10 — Controles táctiles para los juegos reales

> **Status:** Implementado
> **Depends on:** SPEC 05, SPEC 07, SPEC 08, SPEC 09
> **Date:** 2026-11-29
> **Objective:** Añadir un gamepad táctil en pantalla para móviles, con la asignación de botones declarada por cada juego y conectado al motor con un nuevo método del contrato, para que ASTEROIDES, CAÍDA, BLOQUE BUSTER y SERPENTINA se puedan jugar completos en un móvil.
>
> **Revisión 2026-11-29:** el mando libre por juego (`touch-pad.tsx`) se sustituyó por el Gamepad MK-II de `references/resources/templates/gamepad-assets/` (cruceta + B/A fijos), visible solo en móviles. Esta spec describe el estado final.

---

## Por qué existe esta spec

Hoy los cuatro motores solo escuchan `keydown`/`keyup` en `window` (BLOQUE BUSTER además `mousemove` en el canvas). En un móvil, `components/game-screen.tsx` detecta `(pointer: coarse) and (not (any-pointer: fine))` y muestra `REQUIERE TECLADO`: no se puede empezar ni jugar ninguna partida.

Además, al abrir el servidor de desarrollo desde el móvil por la IP de la LAN (`http://192.168.1.16:3000`), Next.js 16 bloquea los assets de desarrollo de orígenes que no son `localhost`. La página no se hidrata y el canvas no arranca. Sin arreglar esto no se puede verificar la spec en un móvil real.

La entrada táctil no se simula con eventos de teclado sintéticos. Se añade un método explícito al contrato `GameEngine`, para que cada motor declare qué acciones entiende y el tipado obligue a los juegos futuros a soportarlo.

---

## Scope

**In:**

- `next.config.ts`: `allowedDevOrigins: ["192.168.1.16", "192.168.*.*"]` para poder probar `npm run dev` desde el móvil en la red local. Solo afecta al modo desarrollo.
- Contrato en `lib/games/types.ts` (obligatorio para todo juego del registro):
  - `GameEngine.setAction(action, pressed)`: entrada táctil por acción con semántica pulsar/soltar.
  - `RealGameDef.touchControls`: qué acción hace cada botón del gamepad en el juego.
  - No hay método aparte para "soltar todo": el gamepad llama a `setAction(a, false)` por cada acción pulsada.
- Componente nuevo `components/gamepad.tsx`, port a React del Gamepad MK-II (`references/resources/templates/gamepad-assets/gamepad.html`):
  - Cruceta de 4 direcciones con hub central a la izquierda y botones redondos `B` (cian) y `A` (magenta) a la derecha, con el mismo acabado que la plantilla.
  - Bajo `B` y `A`, una leyenda corta con la acción del juego (`DISPARAR`, `ROTAR`…).
  - Un botón sin asignar en el juego se ve apagado (`.off`), lleva `aria-disabled` y no hace nada.
  - Pointer Events. Multitáctil: se pueden mantener varios botones a la vez (p. ej. `◀` + `A`).
  - Autorepetido en los botones con `repeat: true`: reenvía `setAction(a, true)` tras `170` ms y luego cada `50` ms mientras siga pulsado.
  - Al soltar, al sacar el dedo del botón, al cancelarse el puntero, al desmontarse, al perder el foco la ventana y cuando `inputEnabled` pasa a `false`, envía `setAction(a, false)` y cancela sus temporizadores.
  - Estado visual de pulsado (`.on`) y `aria-label` con la acción en cada botón.
  - **Solo en móviles:** se muestra cuando coincide `(hover: none) and (pointer: coarse)`. Un portátil táctil con ratón o trackpad no lo muestra.
- Reproductor (`components/game-screen.tsx` y `components/game-player.tsx`):
  - El gamepad se monta debajo del `.crt` dentro de `.av-player` y recibe `def.touchControls`, el envío a `engineRef` e `inputEnabled`.
  - Pantalla de inicio: tocar en cualquier parte de `.game-start` llama a `engine.start()`. Desaparece `REQUIERE TECLADO`.
  - Texto del prompt: `TOCA PARA EMPEZAR` en móvil; `PULSA ESPACIO PARA EMPEZAR` en el resto (como hoy).
  - La pausa táctil es el botón `PAUSA`/`REANUDAR` del HUD que ya existe. La pausa automática al perder el foco y por `visibilitychange` se mantiene.
- Layout (CSS en `app/globals.css`):
  - Vertical: canvas a todo el ancho arriba y gamepad debajo.
  - Horizontal (`orientation: landscape`): el gamepad se parte en dos placas a los lados del `.crt` (cruceta a la izquierda, `B`/`A` apilados a la derecha) y el CRT se ajusta a la altura visible.
  - Tamaños de la plantilla: teclas de cruceta de `50×50` px (`46×46` px por debajo de 620 px) y botones `A`/`B` de `74` px (`64` px).
  - `touch-action: none`, `user-select: none`, `-webkit-user-select: none`, `-webkit-touch-callout: none` y `-webkit-tap-highlight-color: transparent` en el canvas y en el gamepad. El resto de la página hace scroll normal.
  - Colores de la plantilla, que coinciden con los tokens del Vault (`--cyan`, `--magenta`, `--line`). El LED del hub respeta `prefers-reduced-motion`.
- Asignación del gamepad por juego (implementación de `setAction` en cada motor, junto a su teclado):
  - **ASTEROIDES:** `◀` `left` y `▶` `right` rotar, `▲` `thrust` propulsar (mantener), `A` `fire` disparar (un disparo por pulsación, como Espacio), `B` `thrust` propulsar. `▼` sin uso.
  - **CAÍDA:** `◀` `left` y `▶` `right` mover (repite), `▼` `down` bajar (repite), `▲` `rotate` rotar, `A` `rotate` rotar y `B` `drop` caída instantánea (una vez por pulsación).
  - **BLOQUE BUSTER:** `◀` `left` y `▶` `right` mover (mantener). `▲`, `▼`, `A` y `B` sin uso. Además, arrastrar el dedo sobre el canvas mueve la pala, reutilizando la conversión de coordenadas de `onMouseMove` con `pointermove`/`pointerdown` de tipo `touch`.
  - **SERPENTINA:** `▲` `up`, `▼` `down`, `◀` `left`, `▶` `right` encolan giros con las mismas reglas de la cola de 2 que el teclado. `A` y `B` sin uso.
- Reglas comunes de `setAction` en los motores:
  - Ignora la acción si `inputEnabled` es `false` (devuelve sin hacer nada, también con `pressed: true`).
  - En `ready`, `paused`, `dead` y `gameover` solo procesa `pressed: false` (para no dejar teclas "pegadas").
  - Una acción desconocida se ignora.
  - `setInputEnabled(false)` y el `blur` de la ventana sueltan también el estado táctil.
  - No añade listeners nuevos a `window` (el arrastre de BLOQUE BUSTER va en el canvas y se quita en `destroy()`).
- Documentación: actualizar el contrato en `.claude/skills/nuevo-juego/reference/integration.md` y su copia en `.agents/skills/nuevo-juego/reference/integration.md` (ambas iguales) con `setAction` y `touchControls`.

**Out of scope (para specs futuras):**

- Gestos sobre el canvas en ASTEROIDES, CAÍDA y SERPENTINA (deslizar, tocar para rotar).
- Interruptor manual para mostrar u ocultar el mando y su persistencia en `localStorage`.
- Vibración háptica (`navigator.vibrate`).
- Pantalla completa (Fullscreen API) y bloqueo de orientación.
- Bloquear el scroll de toda la página del reproductor.
- Mando para la simulación de SPEC 01 (juegos del catálogo que no están en el registro).
- Reasignar botones o ajustar su tamaño desde la interfaz.
- Gamepad físico (Gamepad API).
- PWA / instalación en la pantalla de inicio.

---

## Modelo de datos

```ts
// lib/games/types.ts (añadidos)

/** Botones físicos del gamepad: cruceta de 4 direcciones y botones A y B. */
export type GamepadSlot = "up" | "down" | "left" | "right" | "a" | "b";

/** Qué hace un botón del gamepad en un juego. `action` es el nombre que entiende `setAction`. */
export interface GamepadBinding {
  action: string; // "left", "fire", "rotate"
  ariaLabel: string; // "Rotar a la izquierda"
  /** Leyenda bajo A/B ("DISPARAR"). Las flechas no la llevan. Máximo 8 caracteres. */
  label?: string;
  /** Reenvía la pulsación mientras se mantiene (170 ms de retardo, luego cada 50 ms). */
  repeat?: boolean;
}

/** Un botón sin asignar se ve apagado y no hace nada. */
export type TouchControls = Partial<Record<GamepadSlot, GamepadBinding>>;

export interface GameEngine {
  // ...métodos actuales
  /** Entrada táctil: `pressed` true al pulsar (y en cada repetición), false al soltar. */
  setAction(action: string, pressed: boolean): void;
}

export interface RealGameDef {
  // ...campos actuales
  touchControls: TouchControls;
}
```

Acciones por juego (cada motor las declara como unión de tipos en su `constants.ts`):

| Juego | `up` | `down` | `left` / `right` | `a` | `b` |
| --- | --- | --- | --- | --- | --- |
| `asteroides` | `thrust` | — | `left` / `right` | `fire` (DISPARAR) | `thrust` (PROPULSAR) |
| `caida` | `rotate` | `down` (repeat) | `left` / `right` (repeat) | `rotate` (ROTAR) | `drop` (CAÍDA) |
| `bloque-buster` | — | — | `left` / `right` | — | — |
| `serpentina` | `up` | `down` | `left` / `right` | — | — |

Constantes del gamepad en `components/gamepad.tsx`: `REPEAT_DELAY_MS = 170`, `REPEAT_INTERVAL_MS = 50`. Consulta de detección: `MOBILE_QUERY = "(hover: none) and (pointer: coarse)"`.

No hay cambios en la base de datos ni en `public.games`. No hay migración.

---

## Estructura de archivos

| Archivo | Cambio |
| --- | --- |
| `next.config.ts` | `allowedDevOrigins` |
| `lib/games/types.ts` | `GamepadSlot`, `GamepadBinding`, `TouchControls`, `setAction`, `touchControls` |
| `components/gamepad.tsx` | Nuevo: gamepad táctil (Gamepad MK-II) |
| `components/game-screen.tsx` | Inicio táctil y texto del prompt; quita `REQUIERE TECLADO` |
| `components/game-player.tsx` | Monta `Gamepad` en `RealGamePlayer` |
| `app/globals.css` | Clases `.gp*`, `.dp*`, `.ab*`, layout vertical/horizontal, `touch-action` del canvas |
| `lib/games/asteroids/{constants,engine,index}.ts` | Acciones, `setAction`, `touchControls` |
| `lib/games/caida/{constants,engine,index}.ts` | Acciones, `setAction`, `touchControls` |
| `lib/games/bloque-buster/{constants,engine,index}.ts` | Acciones, `setAction`, arrastre con Pointer Events, `touchControls` |
| `lib/games/serpentina/{constants,engine,index}.ts` | Acciones, `setAction`, `touchControls` |
| `.claude/skills/nuevo-juego/reference/integration.md` y `.agents/...` | Contrato táctil |

---

## Plan de implementación

1. Añadir `allowedDevOrigins` en `next.config.ts`. Verificar: reiniciar `npm run dev` y abrir `http://192.168.1.16:3000/biblioteca` en el móvil; la página se hidrata (los filtros responden).
2. Añadir `TouchButton`, `TouchControls`, `GameEngine.setAction` y `RealGameDef.touchControls` en `lib/games/types.ts`, obligatorios. En el mismo paso, añadir a los cuatro motores un `setAction` vacío y a las cuatro definiciones su `touchControls` del modelo de datos, para que el sistema compile. Verificar: `npx tsc --noEmit`.
3. Implementar `setAction` en SERPENTINA: encola giros con la misma función que usa el teclado. Verificar: `npx tsc --noEmit`.
4. Implementar `setAction` en ASTEROIDES: `left`/`right`/`thrust` en el mismo mapa de estado que las flechas; `fire` marca `justPressed` como Espacio. Soltar en `blur` y `setInputEnabled(false)`. Verificar: `npx tsc --noEmit`.
5. Implementar `setAction` en CAÍDA: cada `pressed: true` de `left`/`right`/`down` ejecuta un paso (igual que un `keydown`); `rotate` y `drop` una vez por pulsación. Verificar: `npx tsc --noEmit`.
6. Implementar `setAction` en BLOQUE BUSTER (`keys.left`/`keys.right`) y el arrastre táctil en el canvas con `pointerdown`/`pointermove` de `pointerType === "touch"`, quitados en `destroy()`. Verificar: `npx tsc --noEmit`.
7. Crear `components/gamepad.tsx` portando el HTML de la plantilla: cruceta, `B`/`A` con leyenda, botones apagados, Pointer Events, multitáctil, autorepetido y liberación en soltar/sacar el dedo/cancelar/desmontar/`blur`/`inputEnabled = false`. Verificar: `npx tsc --noEmit`.
8. Montar `Gamepad` en `RealGamePlayer` y adaptar `GameScreen` (inicio táctil, texto del prompt, sin `REQUIERE TECLADO`). Verificar: con DevTools en modo móvil, `/juegos/serpentina/jugar` muestra el gamepad y se juega.
9. Portar el CSS de la plantilla a `app/globals.css` (sin estados `:hover`), con el layout horizontal, `touch-action: none` y bloqueos de selección en canvas y gamepad. Verificar: en el móvil, tocar el canvas o el gamepad no hace scroll ni zoom; el resto de la página sí hace scroll.
10. Actualizar `integration.md` en `.claude/skills/nuevo-juego/reference/` y `.agents/skills/nuevo-juego/reference/` con el contrato táctil.
11. Correr `npm run lint`, `npx tsc --noEmit` y `npm run build`.

---

## Criterios de aceptación

**Comunes:**

- [x] `npx tsc --noEmit`, `npm run lint` y `npm run build` pasan sin errores.
- [x] Quitar `touchControls` de cualquier definición del registro o `setAction` de cualquier motor hace fallar `npx tsc --noEmit`.
- [x] Con `npm run dev`, `http://192.168.1.16:3000/juegos/serpentina/jugar` abierto en el móvil muestra la pantalla de inicio y el gamepad, sin errores en consola.
- [x] El gamepad reproduce la plantilla Gamepad MK-II: cruceta con hub y LED, `B` cian y `A` magenta.
- [x] En un móvil, la pantalla de inicio muestra `TOCA PARA EMPEZAR` y tocarla empieza la partida en los cuatro juegos.
- [x] En un escritorio sin táctil no aparece el gamepad y el prompt sigue siendo `PULSA ESPACIO PARA EMPEZAR`.
- [ ] En un portátil con pantalla táctil y ratón no aparece el gamepad (pendiente de probar en un dispositivo real: la emulación de Playwright lo trata como móvil).
- [x] Ninguno de los textos `REQUIERE TECLADO` aparece en ningún dispositivo.
- [x] En vertical el gamepad aparece debajo del CRT; en horizontal, la cruceta a la izquierda y `B`/`A` a la derecha.
- [x] Los botones sin uso del juego se ven apagados y tocarlos no hace nada.
- [x] Tocar o arrastrar sobre el canvas o el gamepad no hace scroll, zoom, selección de texto ni abre el menú de pulsación larga.
- [x] Mantener dos botones a la vez funciona (p. ej. `◀` + `A`).
- [x] Deslizar el dedo fuera de un botón pulsado lo suelta: la acción deja de aplicarse.
- [x] Pulsar `PAUSA` en el HUD detiene la partida y el mando no tiene efecto hasta `REANUDAR`.
- [x] Mantener un botón pulsado mientras se pausa no deja la acción "pegada" al reanudar.
- [x] Con el modal `FIN DEL JUEGO` abierto, los botones del mando no afectan a la partida.
- [x] Cambiar de pestaña con un botón pulsado pausa la partida y, al volver y reanudar, ninguna acción sigue activa.
- [x] El teclado sigue funcionando igual que antes en los cuatro juegos.

**ASTEROIDES:**

- [x] Mantener `◀`/`▶` rota la nave mientras se mantiene y se detiene al soltar.
- [x] Mantener `▲` o `B` propulsa.
- [x] Cada toque de `A` dispara una vez; mantenerlo no dispara en ráfaga.

**CAÍDA:**

- [x] Un toque de `◀`/`▶` mueve la pieza una columna; mantenerlo la desplaza repetidamente tras ~170 ms.
- [x] Mantener `▼` baja la pieza de forma continua.
- [x] `▲` y `A` rotan una vez por toque y `B` hace hard drop una vez por toque.

**BLOQUE BUSTER:**

- [x] Mantener `◀`/`▶` mueve la pala.
- [x] Arrastrar el dedo sobre el canvas coloca la pala bajo el dedo.
- [x] El ratón sigue moviendo la pala en escritorio.

**SERPENTINA:**

- [x] La cruceta gira la serpiente en las cuatro direcciones.
- [x] Dos toques rápidos (p. ej. `▲` y `◀`) en el mismo tick producen un giro en U sin muerte, igual que con el teclado.
- [x] Tocar la dirección opuesta a la actual se ignora.

---

## Decisiones tomadas y descartadas

| Decisión | Alternativa descartada | Motivo |
| --- | --- | --- |
| Botones virtuales en pantalla | Gestos sobre el canvas / híbrido | Decisión del usuario. Uniforme en los cuatro juegos y fácil de aprender; ASTEROIDES encaja mal con gestos. |
| (Revisión) Gamepad MK-II de la plantilla, con cruceta + `B`/`A` fijos en todos los juegos | Mando propio con botones libres por juego (`touch-pad.tsx`) | Decisión del usuario. Un único mando reconocible; cada juego solo asigna acciones a los 6 botones. |
| (Revisión) Gamepad visible solo con `(hover: none) and (pointer: coarse)` | `(any-pointer: coarse)` | Decisión del usuario: solo en móviles. Un portátil táctil con ratón juega con teclado. |
| (Revisión) Botones sin uso visibles pero apagados | Ocultarlos | Mantiene la forma del gamepad igual en todos los juegos. |
| (Revisión) Leyenda bajo `A`/`B` con la acción del juego | Solo las letras de la plantilla | Sin ella no se sabe qué hace cada botón en cada juego. |
| (Revisión) `A` = acción principal, `B` = secundaria; `B` repite propulsar en ASTEROIDES y `A` repite rotar (como `▲`) en CAÍDA | Dejar `B` sin uso | Permite jugar con la mano derecha sin soltar la cruceta. |
| (Revisión) Sin resaltar botones con el teclado, a diferencia de la plantilla | Copiar el `keydown` de la plantilla | El gamepad solo existe en móviles, donde no hay teclado. Tampoco hay estados `:hover`. |
| Nuevo método `setAction` en el contrato | Despachar `KeyboardEvent` sintéticos en `window` | Decisión del usuario. Explícito y tipado; no depende de un truco frágil sobre `e.code`. |
| `setAction` y `touchControls` obligatorios | Opcionales con `REQUIERE TECLADO` de respaldo | Decisión del usuario. `tsc` obliga a todo juego futuro a ser jugable en móvil. |
| Los cuatro juegos en esta spec | Infraestructura + un juego | Decisión del usuario. El contrato obligatorio exige que todos lo implementen a la vez. |
| ~~Mando visible con `(any-pointer: coarse)`~~ (sustituida en la revisión) | `(pointer: coarse)` / interruptor manual | Decisión inicial del usuario, revisada: ahora solo móviles. |
| El mando hace el autorepetido (170 ms / 50 ms) | Autorepetido dentro de CAÍDA | Decisión del usuario. El motor no duplica lógica: cada repetición equivale a un `keydown` repetido. |
| Arrastre táctil de la pala en BLOQUE BUSTER, además de botones | Solo botones | Decisión del usuario. Es la forma natural de jugar a un rompe-ladrillos; reutiliza la conversión de `onMouseMove`. |
| `DISPARAR` sin repetición | Ráfaga al mantener | Igual que Espacio con teclado: un disparo por pulsación (`justPressed`). |
| Vertical con mando debajo; en horizontal a los lados | Forzar horizontal + pantalla completa | Decisión del usuario. Sin depender de la Fullscreen API, que iOS Safari no soporta en elementos que no son vídeo. |
| `touch-action: none` solo en canvas y mando | Bloquear el scroll de toda la página | Decisión del usuario. En pantallas bajas el HUD sigue siendo accesible con scroll. |
| Pausa táctil con el botón `PAUSA` del HUD existente | Botón de pausa dentro del mando | Ya existe y está siempre visible; evita duplicar controles. |
| Sin vibración háptica | Pulso de 10 ms | Decisión del usuario. No existe en iOS Safari y molesta con repetición rápida. |
| Pointer Events con captura | Touch Events | Una sola API para táctil, lápiz y ratón; `pointercancel` cubre gestos del sistema. |
| `allowedDevOrigins` incluido en esta spec | Commit aparte | Decisión del usuario. Es requisito para verificar la spec en un móvil real. |
| Gamepad sin reglas propias por skin | Paleta del gamepad por skin | Usa los colores de la plantilla; ampliar las skins es tarea del agente `skin-designer`. |
| (Implementación) Soltar al deslizar fuera comprobando las coordenadas en `pointermove` | `setPointerCapture` + `pointerleave` | El táctil captura el puntero de forma implícita **después** de `pointerdown`: `pointerleave` no llega y `releasePointerCapture` en `pointerdown` no tiene efecto en Chrome. |
| (Implementación) BLOQUE BUSTER acepta `left`/`right` también en `dead` (saque) | Solo en `playing` | Igual que sus flechas (`canMove()`): la pala se mueve durante el saque. Soltar se procesa siempre. |
| (Implementación) CAÍDA comparte `doAction` entre teclado y mando (`KEY_ACTION`) | Duplicar el `switch` | Una sola lógica por acción. Rotar y caída ignoran el autorepetido del teclado como antes. |
| (Implementación) `useMediaQuery` exportado desde `gamepad.tsx` y usado también por `GameScreen` | Consulta propia en cada componente | Sustituye a la antigua consulta `NO_KEYBOARD_QUERY`. |
| (Implementación) Contenedor `.player-stage` alrededor del CRT y del gamepad | Mover el gamepad dentro de `Crt` | Permite el grid horizontal (`display: contents` en `.gp`) sin tocar `Crt`, que también usa la simulación. |

---

## Riesgos identificados

| Riesgo | Mitigación |
| --- | --- |
| Una acción queda "pegada" si el `pointerup` no llega (gesto del sistema, notificación, cambio de pestaña). | `pointercancel`, `pointerleave`, `blur` y desmontaje sueltan todo. Los motores sueltan su estado táctil en `blur` y en `setInputEnabled(false)`. |
| Safari iOS hace zoom con doble toque o abre el menú de pulsación larga. | `touch-action: none`, `-webkit-touch-callout: none` y `user-select: none` en canvas y mando. |
| El botón del mando recibe foco y roba Espacio al teclado en dispositivos híbridos. | Los botones usan `pointerdown` con `preventDefault` y no toman foco (`tabIndex={-1}`); el teclado sigue en `window`. |
| En pantallas bajas (horizontal) el CRT y el mando no caben. | En horizontal el mando va a los lados del CRT y el CRT reduce su ancho para mantener 4:3 dentro de la altura visible. |
| Comodín `192.168.*.*` amplía los orígenes de desarrollo permitidos. | Solo afecta a `next dev`, nunca al build de producción, y se limita a la red privada. |
| La repetición cada 50 ms dispara demasiados `onChange`. | Los motores ya emiten solo cuando cambia el snapshot (`sameSnapshot`). |

---

## Lo que **no** entra en esta spec

- Gestos (deslizar, tocar para rotar) en ASTEROIDES, CAÍDA y SERPENTINA.
- Interruptor manual del mando y su persistencia.
- Vibración háptica.
- Pantalla completa y bloqueo de orientación.
- Bloqueo de scroll en toda la página del reproductor.
- Mando en la simulación de SPEC 01.
- Personalización de botones.
- Gamepad físico.
- PWA.

Cada uno de ellos, si llega, va en su propia spec.

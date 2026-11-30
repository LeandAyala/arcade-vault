// Contrato común de los juegos reales del Vault. Cada motor en `lib/games/<id>/` lo implementa
// y se registra en `lib/games/registry.ts`; el reproductor (`components/game-player.tsx`) no
// conoce ningún juego concreto.

import type { GamePalette, SkinId } from "./skins";

export type GamePhase = "ready" | "playing" | "dead" | "gameover";

/** Lo que el motor comunica al HUD React. */
export interface GameSnapshot {
  phase: GamePhase;
  paused: boolean;
  score: number;
  /** `null` si el juego no tiene vidas (el HUD muestra "—"). */
  lives: number | null;
  level: number; // >= 1
  /** Stats propias del juego para el HUD React, por clave de `RealGameDef.hudExtras` (p. ej. `{ lines: 23 }`). */
  extra?: Record<string, number>;
}

/** Casilla extra del HUD React: muestra `snapshot.extra[key]` con la etiqueta `label`. */
export interface GameHudExtra {
  key: string; // "lines"
  label: string; // "Líneas"
}

/** Botones físicos del gamepad táctil (SPEC 10): cruceta de 4 direcciones y botones A y B. */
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

/** Asignación del gamepad de un juego. Un botón sin asignar se ve apagado y no hace nada. */
export type TouchControls = Partial<Record<GamepadSlot, GamepadBinding>>;

export interface EngineOptions {
  /** Se llama solo cuando cambia algún campo del snapshot (nunca 60 veces por segundo). */
  onChange: (snapshot: GameSnapshot) => void;
  /** Skin con la que arranca el motor. */
  skin: SkinId;
}

export interface GameEngine {
  start(): void; // ready → playing
  restart(): void; // cualquier fase → playing con el estado inicial
  pause(): void;
  resume(): void;
  togglePause(): void;
  /** Con `false` el motor ignora el teclado (p. ej. con el modal de FIN abierto). */
  setInputEnabled(enabled: boolean): void;
  getSnapshot(): GameSnapshot;
  /**
   * Entrada táctil por acción: `pressed` true al pulsar (y en cada repetición del mando), false al
   * soltar. Con el input desactivado no hace nada; fuera de `playing` o en pausa solo procesa
   * `false`. Una acción desconocida se ignora.
   */
  setAction(action: string, pressed: boolean): void;
  destroy(): void; // cancela rAF y quita todos los listeners
  /**
   * Cambia la paleta sin reiniciar la partida ni tocar el snapshot; se ve en el siguiente frame.
   * TRANSITORIO: opcional hasta que asteroides, caida y bloque-buster tengan skins; el contrato
   * (`reference/skins.md`) lo exige obligatorio.
   */
  setSkin?(skin: SkinId): void;
}

export type CreateEngine = (canvas: HTMLCanvasElement, options: EngineOptions) => GameEngine;

export interface GameControl {
  keys: string[]; // etiquetas de tecla: "←", "ESPACIO"
  label: string; // acción: "rotar"
}

/** Definición de un juego real: todo lo que el reproductor necesita para montarlo. */
export interface RealGameDef {
  /** Igual a `public.games.id`. */
  id: string;
  create: CreateEngine;
  /** Mundo lógico del motor; el canvas se escala al CRT (4:3) con letterbox si la proporción difiere. */
  world: { width: number; height: number };
  initialSnapshot: GameSnapshot;
  /** Título de la pantalla de inicio. */
  startTitle: string;
  controls: GameControl[];
  /** Texto bajo `EN PAUSA`. */
  pauseHint: string;
  /** Casillas extra del HUD React tras `Nivel`, en este orden. */
  hudExtras?: GameHudExtra[];
  /** Mando táctil del juego (obligatorio: todo juego del registro se juega en móvil). */
  touchControls: TouchControls;
  /**
   * Paletas del juego (CLÁSICO, NEÓN, RETRO). TRANSITORIO: opcional hasta que todos los juegos del
   * registro tengan skins; entonces pasa a obligatorio para que tsc falle si falta una.
   */
  skins?: Record<SkinId, GamePalette>;
}

/** Compara dos snapshots campo a campo (incluidos los valores de `extra`). */
export function sameSnapshot(a: GameSnapshot, b: GameSnapshot): boolean {
  if (
    a.phase !== b.phase ||
    a.paused !== b.paused ||
    a.score !== b.score ||
    a.lives !== b.lives ||
    a.level !== b.level
  ) {
    return false;
  }
  const ea = a.extra ?? {};
  const eb = b.extra ?? {};
  const keys = new Set([...Object.keys(ea), ...Object.keys(eb)]);
  for (const k of keys) if (ea[k] !== eb[k]) return false;
  return true;
}

/** Formato de puntuación compartido por el HUD del canvas y el HUD React. */
export const formatScore = (score: number) => score.toLocaleString("es-ES");

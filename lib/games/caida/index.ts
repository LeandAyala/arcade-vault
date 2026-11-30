import type { RealGameDef } from "../types";
import { H, W } from "./constants";
import { createCaidaGame } from "./engine";
import { SKINS } from "./skins";

export const caidaDef: RealGameDef = {
  id: "caida",
  create: createCaidaGame,
  world: { width: W, height: H },
  initialSnapshot: { phase: "ready", paused: false, score: 0, lives: null, level: 1, extra: { lines: 0 } },
  startTitle: "CAÍDA",
  controls: [
    { keys: ["←", "→"], label: "mover" },
    { keys: ["↑", "X"], label: "rotar" },
    { keys: ["↓"], label: "bajar" },
    { keys: ["ESPACIO"], label: "caída" },
    { keys: ["P"], label: "pausa" },
  ],
  pauseHint: "PULSA REANUDAR, P O ESC PARA CONTINUAR",
  hudExtras: [{ key: "lines", label: "Líneas" }],
  // ▲ rota como la flecha del teclado; A también rota y B hace la caída instantánea.
  touchControls: {
    left: { action: "left", ariaLabel: "Mover a la izquierda", repeat: true },
    right: { action: "right", ariaLabel: "Mover a la derecha", repeat: true },
    down: { action: "down", ariaLabel: "Bajar", repeat: true },
    up: { action: "rotate", ariaLabel: "Rotar la pieza" },
    a: { action: "rotate", ariaLabel: "Rotar la pieza", label: "ROTAR" },
    b: { action: "drop", ariaLabel: "Caída instantánea", label: "CAÍDA" },
  },
  skins: SKINS,
};

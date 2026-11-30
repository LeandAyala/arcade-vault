import type { RealGameDef } from "../types";
import { H, START_LIVES, W } from "./constants";
import { createAsteroidsGame } from "./engine";

export const asteroidsDef: RealGameDef = {
  id: "asteroides",
  create: createAsteroidsGame,
  world: { width: W, height: H },
  initialSnapshot: { phase: "ready", paused: false, score: 0, lives: START_LIVES, level: 1 },
  startTitle: "ASTEROIDES",
  controls: [
    { keys: ["←", "→"], label: "rotar" },
    { keys: ["↑"], label: "propulsar" },
    { keys: ["ESPACIO"], label: "disparar" },
    { keys: ["P"], label: "pausa" },
  ],
  pauseHint: "PULSA REANUDAR, P O ESC PARA CONTINUAR",
  // B repite propulsar para poder disparar y acelerar con la misma mano.
  touchControls: {
    left: { action: "left", ariaLabel: "Rotar a la izquierda" },
    right: { action: "right", ariaLabel: "Rotar a la derecha" },
    up: { action: "thrust", ariaLabel: "Propulsar" },
    a: { action: "fire", ariaLabel: "Disparar", label: "DISPARAR" },
    b: { action: "thrust", ariaLabel: "Propulsar", label: "PROPULSAR" },
  },
};

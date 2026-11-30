// Skins de BLOQUE BUSTER. Claves por rol; `clasico` reproduce hex por hex la PALETTE de SPEC 08.
// Contrato y umbrales de contraste: `.claude/skills/nuevo-juego/reference/skins.md`.

import type { GamePalette, SkinId } from "@/lib/games/skins";
import type { BlockColor } from "./levels";

/**
 * Las claves de ladrillo (`gray`, `red`, `yellow`…) son los nombres de color del template
 * (`levels.ts`), no el color real: en cada skin pueden valer otra cosa.
 */
export interface BloqueBusterPalette extends GamePalette, Record<BlockColor, string> {
  /** Pala, estela y halo de la pelota y de las vidas. */
  paddle: string;
  /** Valores del HUD del canvas: PUNTOS y NIVEL. */
  score: string;
  level: string;
  /** Título GAME OVER. */
  danger: string;
  /** Título ¡VICTORIA! */
  success: string;
}

export const SKINS = {
  // La identidad del Vault: tokens de `app/globals.css` + naranja de `cover-bricks` y violeta de `cover-tetro`.
  clasico: {
    bg: "#000000",
    ink: "#e6e9ff",
    inkDim: "#8a8fb5",
    inkFaint: "#4a4f70",
    accent: "#00f5ff",
    glow: 1,
    paddle: "#00f5ff",
    score: "#00f5ff",
    level: "#f5ff00",
    danger: "#ff006e",
    success: "#00ff88",
    gray: "#8a8fb5",
    red: "#ffae00",
    yellow: "#f5ff00",
    cyan: "#00f5ff",
    magenta: "#aa00ff",
    hotpink: "#ff006e",
    green: "#00ff88",
  },
  // Sala recreativa de noche: pala de tubo rosa fucsia sobre negro violáceo, ladrillos de neón
  // fríos y saturados (cian eléctrico, violeta UV, menta) con naranja sodio; glow alto.
  neon: {
    bg: "#06030f",
    ink: "#f2eeff",
    inkDim: "#9d94d6",
    inkFaint: "#3a2f6b",
    accent: "#ff3df0",
    glow: 1.8,
    paddle: "#ff3df0",
    score: "#00e5ff",
    level: "#fff04a",
    danger: "#ff2a4a",
    success: "#9dff3c",
    gray: "#8f86c9",
    red: "#ff7a1a",
    yellow: "#fff04a",
    cyan: "#00e5ff",
    magenta: "#b84dff",
    hotpink: "#ff2d95",
    green: "#39ff9e",
  },
  // Monitor de los 80: pala y textos en fósforo ámbar, ladrillos en 8-bit apagado (ladrillo,
  // ocre, teal, ciruela, rosa empolvado, oliva, piedra) sobre negro cálido; casi sin brillo.
  retro: {
    bg: "#0e0b06",
    ink: "#fff1c4",
    inkDim: "#b0915c",
    inkFaint: "#43341d",
    accent: "#ffb000",
    glow: 0.2,
    paddle: "#ffb000",
    score: "#fff1c4",
    level: "#ffd84a",
    danger: "#ff4f2a",
    success: "#ffb000",
    gray: "#8c7f66",
    red: "#c8461f",
    yellow: "#f2d14a",
    cyan: "#5fb3a1",
    magenta: "#a86cc1",
    hotpink: "#e0707f",
    green: "#8fbf4a",
  },
} satisfies Record<SkinId, BloqueBusterPalette>;

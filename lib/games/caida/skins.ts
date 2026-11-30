// Skins de CAÍDA. Claves por rol; `clasico` reproduce hex por hex la PALETTE y PIECE_COLORS de SPEC 07.
// Contrato y umbrales de contraste: `.claude/skills/nuevo-juego/reference/skins.md`.

import type { GamePalette, SkinId } from "@/lib/games/skins";

export interface CaidaPalette extends GamePalette {
  /** Color de cada pieza (índices 1–8 de `PIECES`). Se distinguen entre sí por tono o luminancia. */
  pieceI: string;
  pieceO: string;
  pieceT: string;
  pieceS: string;
  pieceZ: string;
  pieceJ: string;
  pieceL: string;
  /** Tuerca: gris metálico de la skin. */
  pieceN: string;
  /** Borde del pozo. */
  well: string;
  /** Valores del HUD del canvas: PUNTOS, LÍNEAS, NIVEL (mismos acentos que `.skin-*` del HUD React). */
  score: string;
  lines: string;
  level: string;
  /** Título GAME OVER. */
  danger: string;
}

export const SKINS = {
  // La identidad del Vault: tokens de `app/globals.css` + naranja y violeta de `.cover-tetro`.
  clasico: {
    bg: "#000000",
    ink: "#e6e9ff",
    inkDim: "#8a8fb5",
    inkFaint: "#4a4f70",
    accent: "#00f5ff",
    glow: 1,
    pieceI: "#00f5ff",
    pieceO: "#f5ff00",
    pieceT: "#aa00ff",
    pieceS: "#00ff88",
    pieceZ: "#ff006e",
    pieceJ: "#e6e9ff",
    pieceL: "#ff7700",
    pieceN: "#8a8fb5",
    well: "#ff006e",
    score: "#00f5ff",
    lines: "#00ff88",
    level: "#f5ff00",
    danger: "#ff006e",
  },
  // Sala recreativa de noche: pozo de tubo rosa sobre negro violáceo y piezas de neón frío
  // (cian, amarillo, violeta UV, lima, rosa, azul eléctrico, naranja sodio); la tuerca es cromo
  // lavanda, separada del resto por luminancia. Glow alto.
  neon: {
    bg: "#070414",
    ink: "#f2eeff",
    inkDim: "#9d94d6",
    inkFaint: "#3a2f6b",
    accent: "#3df0ff",
    glow: 1.8,
    pieceI: "#3df0ff",
    pieceO: "#fff04a",
    pieceT: "#b84dff",
    pieceS: "#9dff3c",
    pieceZ: "#ff2d95",
    pieceJ: "#4d7cff",
    pieceL: "#ff7a1a",
    pieceN: "#bcb6e6",
    well: "#ff2d95",
    score: "#00e5ff",
    lines: "#9dff3c",
    level: "#fff04a",
    danger: "#ff2d95",
  },
  // Monitor de los 80 en 8-bit apagado sobre negro cálido: pozo ámbar, piezas en tonos terrosos
  // (verde agua, oro, lila, oliva, ladrillo, crema, naranja, hierro), plano y casi sin brillo.
  retro: {
    bg: "#0e0b06",
    ink: "#fff1c4",
    inkDim: "#b0915c",
    inkFaint: "#43341d",
    accent: "#ffb000",
    glow: 0.2,
    pieceI: "#7fc4b4",
    pieceO: "#f0c43c",
    pieceT: "#b98ad6",
    pieceS: "#a3c45a",
    pieceZ: "#e0553a",
    pieceJ: "#fff1c4",
    pieceL: "#f08a26",
    pieceN: "#76684f",
    well: "#ffb000",
    score: "#fff1c4",
    lines: "#ffb000",
    level: "#ffd84a",
    danger: "#ff4f2a",
  },
} satisfies Record<SkinId, CaidaPalette>;

/** Clave de la paleta por índice de pieza (1–8; 0 = celda vacía). */
export const PIECE_KEYS = [
  "pieceI", // 0: sin uso
  "pieceI",
  "pieceO",
  "pieceT",
  "pieceS",
  "pieceZ",
  "pieceJ",
  "pieceL",
  "pieceN",
] as const satisfies readonly (keyof CaidaPalette)[];

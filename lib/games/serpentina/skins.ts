// Skins de SERPENTINA. Claves por rol; `clasico` reproduce hex por hex la PALETTE de SPEC 09.
// Contrato y umbrales de contraste: `.claude/skills/nuevo-juego/reference/skins.md`.

import type { GamePalette, SkinId } from "@/lib/games/skins";
import type { FruitKind } from "./constants";

export interface SerpentinaPalette extends GamePalette, Record<FruitKind, string> {
  /** Cabeza y cuerpo (el cuerpo se funde hacia `bg` en la cola). */
  snake: string;
  /** Rabitos y hojas de las frutas. */
  leaf: string;
  /** Valores del HUD del canvas: PUNTOS, NIVEL, LONGITUD. */
  score: string;
  level: string;
  length: string;
  /** Título GAME OVER. */
  danger: string;
  /** Título ¡VICTORIA! */
  success: string;
}

export const SKINS = {
  // La identidad del Vault: tokens de `app/globals.css` + naranja y violeta de SPEC 08.
  clasico: {
    bg: "#000000",
    ink: "#e6e9ff",
    inkDim: "#8a8fb5",
    inkFaint: "#4a4f70",
    accent: "#00ff88",
    glow: 1,
    snake: "#00ff88",
    leaf: "#00ff88",
    score: "#00f5ff",
    level: "#f5ff00",
    length: "#00ff88",
    danger: "#ff006e",
    success: "#00ff88",
    apple: "#ff006e",
    cherry: "#ffae00",
    lemon: "#f5ff00",
    grape: "#aa00ff",
  },
  // Sala recreativa de noche: serpiente de tubo lima ácido sobre negro violáceo, frutas rosa
  // eléctrico / naranja sodio / amarillo / violeta UV, glow alto.
  neon: {
    bg: "#070414",
    ink: "#f2eeff",
    inkDim: "#9d94d6",
    inkFaint: "#3a2f6b",
    accent: "#9dff3c",
    glow: 1.8,
    snake: "#9dff3c",
    leaf: "#5dffb0",
    score: "#00e5ff",
    level: "#fff04a",
    length: "#9dff3c",
    danger: "#ff2d95",
    success: "#9dff3c",
    apple: "#ff2d95",
    cherry: "#ff7a1a",
    lemon: "#fff04a",
    grape: "#b84dff",
  },
  // Monitor de fósforo ámbar de los 80: plano, casi sin brillo. Las frutas se distinguen por
  // luminancia (óxido < rojo fósforo < ámbar < oro < crema) además de por la forma.
  retro: {
    bg: "#0e0b06",
    ink: "#fff1c4",
    inkDim: "#b0915c",
    inkFaint: "#43341d",
    accent: "#ffb000",
    glow: 0.2,
    snake: "#ffb000",
    leaf: "#ffb000",
    score: "#fff1c4",
    level: "#ffd84a",
    length: "#ffb000",
    danger: "#ff4f2a",
    success: "#ffb000",
    apple: "#ff4f2a",
    cherry: "#c0471c",
    lemon: "#ffd84a",
    grape: "#fffbe8",
  },
} satisfies Record<SkinId, SerpentinaPalette>;

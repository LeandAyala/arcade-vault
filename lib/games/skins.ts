// Skins de los juegos reales: paleta del canvas + acento del marco CRT y del HUD React.
// Contrato: `.claude/skills/nuevo-juego/reference/skins.md`.

export type SkinId = "clasico" | "neon" | "retro";

export const SKIN_IDS: readonly SkinId[] = ["clasico", "neon", "retro"];

export const DEFAULT_SKIN: SkinId = "clasico";

export const SKIN_LABELS: Record<SkinId, string> = {
  clasico: "CLÁSICO",
  neon: "NEÓN",
  retro: "RETRO",
};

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

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Ratio de contraste WCAG 2.x entre dos hex `#rrggbb`. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

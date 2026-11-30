// Constantes de BLOQUE BUSTER, portadas de started-games/04-arkanoid/game.js (SPEC 08).

/** Mundo lógico (4:3, igual que el CRT). */
export const W = 800;
export const H = 600;
/** dt máximo por frame en segundos. */
export const MAX_DT = 0.05;

// Pala
export const PADDLE_W = 81;
export const PADDLE_H = 14;
export const PADDLE_Y = 560;
export const PADDLE_SPEED = 400; // px/s
/** Tolerancia bajo la pala para detectar el rebote (literal del template). */
export const PADDLE_CATCH_MARGIN = 8;

// Pelota
export const BALL_SIZE = 16;
export const BASE_BALL_VX = 200; // px/s
export const BASE_BALL_VY = -300; // px/s
export const BASE_BALL_SPEED = Math.hypot(BASE_BALL_VX, BASE_BALL_VY);
/** Ángulo máximo de salida desde la vertical al rebotar en un borde de la pala. */
export const MAX_BOUNCE_ANGLE = Math.PI / 3;
/** La física avanza en subpasos de como mucho este recorrido de la pelota (anti-tunneling). */
export const MAX_STEP = 8;

// Rejilla de bloques
export const BLOCK_COLS = 10;
export const BLOCK_ROWS = 6;
export const BLOCK_W = 64;
export const BLOCK_H = 24;
export const BLOCKS_ORIGIN_X = (W - BLOCK_COLS * BLOCK_W) / 2; // 80
export const BLOCKS_ORIGIN_Y = 80;

// Reglas
export const POINTS_PER_BLOCK = 10;
export const START_LIVES = 3;
/** Espera con la pelota sobre la pala antes de cada saque (s). */
export const SERVE_DELAY = 1;
export const EXPLOSION_DURATION = 0.15; // s

// Colores: la paleta de cada skin vive en `./skins.ts` (SKINS.clasico = la PALETTE de SPEC 08).

// ── Mando táctil (SPEC 10) ──────────────────────────────────────────────────
/** Acciones del mando: mover la pala mientras se mantiene (además del arrastre en el canvas). */
export type BloqueBusterAction = "left" | "right";

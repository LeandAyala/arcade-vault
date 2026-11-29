---
name: project-skins-rollout
description: Estado del despliegue de skins por juego y la desviación transitoria del contrato (skins/setSkin opcionales en types.ts)
metadata:
  type: project
---

2026-11-29: se creó la base compartida (lib/games/skins.ts, useSkin + SkinPicker en game-player.tsx, `.skin-*` en globals.css) y las skins de **serpentina**. asteroides, caida y bloque-buster siguen SIN skins.

Desviación transitoria: en `lib/games/types.ts`, `RealGameDef.skins?` y `GameEngine.setSkin?` son **opcionales** (el contrato skins.md los exige obligatorios). El reproductor oculta el selector y fuerza CLÁSICO si `def.skins` no existe.

**Why:** el usuario pidió solo serpentina; hacerlos obligatorios rompía tsc en los otros 3 motores y obligaba a tocar juegos no pedidos.

**How to apply:** al dar skins a los 3 juegos restantes, quitar los `?` y los comentarios TRANSITORIO de types.ts, el `def.skins ?` de RealGamePlayer y el `?.` de `setSkin` en game-screen.tsx.

Direcciones usadas en serpentina (aún sin feedback del usuario): neon = serpiente lima ácido sobre negro violáceo, glow 1.8; retro = fósforo ámbar monocromo con un rojo de peligro, glow 0.2, frutas separadas por luminancia (márgenes justos ~1.32 en snake/lemon y lemon/grape).

Lección: el color derivado en código (`bodyColor` mezclando con negro) también es paleta; generalizarlo como mezcla `bg → snake` mantiene CLÁSICO idéntico. Ver [[feedback-skins]] cuando haya feedback.

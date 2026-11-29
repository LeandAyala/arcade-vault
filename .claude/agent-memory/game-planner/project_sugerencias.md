---
name: project-sugerencias
description: Historial de rondas de sugerencias del game-planner (rondas 1 y 2 del 2026-11-19, rondas 3 y 4 del 2026-11-27), recomendaciones, colisiones de id y decisiones del usuario
metadata:
  type: project
---

**2026-11-19 (ronda 1).** Estado: reales asteroides (SHOOTER yellow), caida (PUZZLE magenta), bloque-buster (ARCADE cyan), serpentina (ARCADE green). Simuladas en catálogo: gloton, invasores, ranaria, duelo-pixel.
Propuestos: `invasores` (recomendado), `ranaria`, `duelo-pixel`. GLOTÓN se dejó fuera por esfuerzo L (laberinto + IA de 4 fantasmas); candidato de una ronda futura.
Por qué INVASORES primero: reutiliza fila simulada, esfuerzo M, patrones ya probados en asteroides, puntuación clara.
DUELO PIXEL: solo encaja como solitario vs CPU; el `long` del catálogo promete dos jugadores (requiere migración `update`).

**2026-11-19 (ronda 2, paralela).** 4 game-planner (uno por categoría) propusieron 20 ids, todos ya registrados en Pendientes del ToDo. No volver a proponerlos como nuevos:
- SHOOTER: `arena-neon` (top), `oruga`, `cupula`, `orbita`, `incursion`.
- PUZZLE: `triada` (top), `caudal`, `burbujas`, `fusion`, `eco`.
- ARCADE: `ascenso` (top), `torre`, `caverna`, `anillos`, `trazador`.
- VERSUS (1 jugador vs CPU): `estela` (top), `hockey-neon`, `artilleria`, `empujon`, `blindados`.
Colisiones resueltas: la ÓRBITA de ARCADE pasó a ANILLOS (`anillos`); la CAVERNA de SHOOTER pasó a INCURSIÓN (`incursion`). `orbita` = SHOOTER, `caverna` = ARCADE.
Todos requieren fila nueva en `public.games` (`sort_order` 9+, a coordinar) y clase `cover-*` nueva.
Riesgos anotados: ORUGA redundante con INVASORES; CÚPULA mira con teclado; FUSIÓN partidas largas; ECO sin audio.

**2026-11-27 (ronda 3).** Sin cambios de estado desde el 19 (ningún pendiente con spec ni registrado; última spec 09). Re-recomendado `invasores` (fila simulada, SHOOTER solo tiene 1 real, M). Alternativas: `duelo-pixel` (única vía S para cubrir VERSUS, que tiene 0 reales; leaderboard débil) y `estela`. Puntos propuestos: 10/20/40 por fila, platillo 100/150/300, bonus 500×oleada, vida extra a 10 000.

**2026-11-27 (ronda 4, paralela).** 4 game-planner (uno por categoría, sin escribir; consolidó el agente principal) propusieron 20 ids, todos en Pendientes del ToDo. No volver a proponerlos como nuevos:
- SHOOTER: `reflejo` (top), `roce`, `polaridad`, `rescate`, `bumeran`.
- PUZZLE: `derrumbe` (top), `minado`, `marea`, `carga`, `espejos`.
- ARCADE: `alunizaje` (top), `autopista`, `pendulo`, `prisma`, `petaco`.
- VERSUS (1 jugador vs CPU): `territorio` (top), `esgrima`, `volea`, `circuito`, `penales`.
Colisión resuelta: el PUZZLE de espejos y láser se propuso como `reflejo` y pasó a ESPEJOS (`espejos`); `reflejo` = SHOOTER.
Riesgos anotados: RESCATE necesita cámara (choca con mundo lógico fijo); ROCE/POLARIDAD solapan; BUMERÁN parecido a ARENA NEÓN; PETACO física de flippers; CARGA diseño de niveles.

Decisión del usuario sobre las rondas 1–4: pendiente.

**Why:** evitar repetir propuestas e ids (ya hubo colisiones entre planners paralelos) y recordar el razonamiento.
**How to apply:** antes de proponer, comprobar ids contra esta lista y el ToDo; si se lanzan planners en paralelo, reservar ids por categoría. Registrar aquí aceptaciones/descartes con su motivo.

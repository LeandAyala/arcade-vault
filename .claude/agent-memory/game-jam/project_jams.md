---
name: project-jams
description: Historial de game jams (tema, fecha, ids, títulos, sort_order reservados y estado) para no repetir ids ni sort_order
metadata:
  type: project
---

**2026-11-29 · tema "derrumbe".** Tres specs en `Borrador` en `specs/game-jam/<id>/juego-<id>.md`:
- `derrumbe` DERRUMBE · PUZZLE · yellow · sin vidas · `sort_order` 9 · hudExtras Subida/Grupos. Impuesto por el encargo (sugerencia pendiente del game-planner; en el ToDo se le añadió "→ game jam derrumbe").
- `grieta` GRIETA · VERSUS · cyan · 3 vidas · `sort_order` 10 · hudExtras Rivales. Baldosas de dos pisadas, anillo exterior cae cada 10 s, pisotón.
- `demolicion` DEMOLICIÓN · SHOOTER · magenta · 3 vidas · `sort_order` 11 · hudExtras Derrumbes. Estructura colgada de una viga; lo desconectado cae como escombro.
Todas con fila nueva, portada `.cover-<id>` nueva y migración `insert_game_<id>`.

Usuario aún no ha revisado ni aprobado ninguna.

**Why:** los `sort_order` 9–11 quedan reservados mientras estas specs no se implementen; otras jams o `/nuevo-juego` deben empezar en 12.
**How to apply:** al calcular `sort_order`, tomar el máximo entre el catálogo y estas specs no implementadas. Al reanudar, comprobar en `references/game-suggestions-todo.md` y `lib/games/registry.ts` si alguna ya se implementó o se descartó, y actualizar esta nota.

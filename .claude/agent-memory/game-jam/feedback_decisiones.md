---
name: feedback-decisiones
description: Decisiones autónomas recurrentes de game-jam (SCORE_CAP, controles, ready fijo, migración) que conviene repetir salvo corrección del usuario
metadata:
  type: feedback
---

Criterios aplicados en la jam del 2026-11-29 (aún sin validar por el usuario):
- Juegos con rondas o niveles infinitos → `SCORE_CAP = 9_999_999` con la cota calculada.
- Espacio hace la acción de juego en `playing` (romper, pisotón, disparar) pero ignora la pulsación de inicio: acción discreta con `e.repeat` ignorado; disparo mantenido solo con un `keydown` sin `e.repeat` en `playing`.
- Fase `ready` con un patrón fijo en `constants.ts` (strings de la rejilla) para no usar `Math.random()`.
- Paso 1 del plan: comprobar con `execute_sql` que el `sort_order` reservado sigue libre antes de `db push`.
- Nombres de migración sin `<timestamp>` literal: "migración `insert_game_<id>` (timestamp de la CLI)" y `*_insert_game_<id>.sql` en la estructura, para pasar la regla de no dejar `<…>`.
- Revisar el ritmo: en DEMOLICIÓN el primer cálculo (12 filas, 18 px/s) dejaba solo 7 s; comprobar siempre el tiempo hasta la condición de derrota en el peor nivel.

**Why:** coherencia entre jams y evitar errores ya detectados en la autorrevisión.
**How to apply:** usar por defecto en la próxima jam; si el usuario corrige alguno, actualizar esta nota con su motivo.

---
name: project-mobile-known-issues
description: Problemas del móvil detectados al implementar la SPEC 10 (gamepad) y limitaciones de la emulación con Playwright
metadata:
  type: project
---

Estado al 2026-11-29, tras implementar la SPEC 10 (gamepad Gamepad MK-II en los 4 juegos):

- **Desbordamiento horizontal de 6 px (PENDIENTE):** a 390 px `scrollWidth` es 396 en todas las páginas (también `/biblioteca`). Culpable: `aside.av-mobile-panel` de `components/nav.tsx` y sus enlaces. Viene de antes de la SPEC 10. Es el primer candidato a corregir.
- **Overlay de dev de Next:** `nextjs-portal` (la "N" abajo a la izquierda) tapa `▼` del gamepad en vertical. Solo existe en `next dev`; ocultarlo con `addStyleTag` antes de medir o pulsar.
- **Captura implícita del táctil:** el navegador captura el puntero en el botón **después** de `pointerdown`, así que `pointerleave` no llega y `releasePointerCapture` en `pointerdown` no sirve. `gamepad.tsx` suelta al sacar el dedo comprobando coordenadas en `pointermove`. No volver a `pointerleave` solo.
- **Emulación:** Playwright con `hasTouch: true` sin `isMobile` hace que `(hover: none) and (pointer: coarse)` coincida, así que un "portátil táctil" emulado muestra el gamepad. Verificar en dispositivo real que un portátil táctil con ratón no lo muestra (criterio sin marcar en la SPEC 10).
- **Falso negativo en pruebas:** con `scrollIntoViewIfNeeded` del gamepad, los toques CDP fallaron. Desplazar con `window.scrollTo(0, document.body.scrollHeight)` antes de pulsar.
- **Ancho de A/B:** con 64 px, `DISPARAR` (8 caracteres) cabe justo en `--pixel` 7 px. No alargar leyendas.

**Why:** son hallazgos de la sesión de implementación que no están en el código ni en la spec.
**How to apply:** empezar cualquier auditoría por el desbordamiento de `av-mobile-panel`; aplicar los trucos de prueba anteriores para no perseguir falsos fallos. Ver [[gamepad-assignments]] cuando el usuario cambie asignaciones.

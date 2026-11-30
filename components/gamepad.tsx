"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent, type ReactNode } from "react";
import type { GamepadBinding, GamepadSlot, TouchControls } from "@/lib/games/types";

// Gamepad táctil del reproductor (SPEC 10), portado de
// references/resources/templates/gamepad-assets/gamepad.html (Gamepad MK-II).
// Cada juego asigna sus acciones a los 6 botones en `RealGameDef.touchControls` y el gamepad las
// traduce a `GameEngine.setAction(action, pressed)`.

/** Retardo antes del autorepetido y su intervalo, como el teclado. */
export const REPEAT_DELAY_MS = 170;
export const REPEAT_INTERVAL_MS = 50;

/** Dispositivo móvil: puntero principal táctil y sin hover (excluye portátiles táctiles con ratón). */
export const MOBILE_QUERY = "(hover: none) and (pointer: coarse)";

/** Estado de una media query sincronizado con React (`false` en el servidor). */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (callback) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", callback);
      return () => mql.removeEventListener("change", callback);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

type SendAction = (action: string, pressed: boolean) => void;

interface GamepadProps {
  controls: TouchControls;
  /** Normalmente `(a, p) => engineRef.current?.setAction(a, p)`. */
  onAction: SendAction;
  /** `false` con el modal de FIN abierto: suelta todo y deja de enviar. */
  enabled: boolean;
}

const ARROWS: Record<"up" | "down" | "left" | "right", string> = {
  up: "M12 4 L20 16 L4 16 Z",
  right: "M8 4 L20 12 L8 20 Z",
  down: "M4 8 L20 8 L12 20 Z",
  left: "M16 4 L16 20 L4 12 Z",
};

/** Gamepad táctil: cruceta a la izquierda, B y A a la derecha. Solo se pinta en móviles. */
export function Gamepad({ controls, onAction, enabled }: GamepadProps) {
  const isMobile = useMediaQuery(MOBILE_QUERY);
  if (!isMobile) return null;

  const key = (slot: GamepadSlot, className: string, children: ReactNode) => (
    <GamepadKey
      key={slot}
      slot={slot}
      binding={controls[slot]}
      className={className}
      onAction={onAction}
      enabled={enabled}
    >
      {children}
    </GamepadKey>
  );

  return (
    <div className="gp" role="group" aria-label="Gamepad" onContextMenu={(e) => e.preventDefault()}>
      <div className="gp-body">
        <div className="gp-col gp-col-left">
          <div className="gp-dpad" role="group" aria-label="Cruceta">
            {(["up", "right", "down", "left"] as const).map((dir) =>
              key(
                dir,
                `dp dp-${dir}`,
                <svg className="dp-arrow" viewBox="0 0 24 24" aria-hidden="true">
                  <path d={ARROWS[dir]} fill="currentColor" />
                </svg>,
              ),
            )}
            <div className="dp-hub" aria-hidden="true">
              <span className="dp-hub-gem"></span>
            </div>
          </div>
        </div>
        <div className="gp-col gp-col-right">
          <div className="gp-actions">
            {(["b", "a"] as const).map((slot) => (
              <div key={slot} className="ab-cell">
                {key(
                  slot,
                  `ab ${slot}`,
                  <>
                    <span className="ab-ring" aria-hidden="true"></span>
                    <span className="ab-letter" aria-hidden="true">
                      {slot.toUpperCase()}
                    </span>
                  </>,
                )}
                <span className="ab-label" aria-hidden="true">
                  {controls[slot]?.label ?? " "}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface GamepadKeyProps {
  slot: GamepadSlot;
  binding: GamepadBinding | undefined;
  className: string;
  onAction: SendAction;
  enabled: boolean;
  children: ReactNode;
}

/**
 * Un botón del gamepad. Lleva su propio estado de pulsación, así varios dedos mantienen varios
 * botones a la vez. Se suelta al levantar el dedo, al sacarlo del botón, al cancelarse el puntero,
 * al perder el foco la ventana, al desactivarse y al desmontarse. Sin asignación: apagado e inerte.
 */
function GamepadKey({ slot, binding, className, onAction, enabled, children }: GamepadKeyProps) {
  const [pressed, setPressed] = useState(false);
  const pointerRef = useRef<number | null>(null);
  const timersRef = useRef<{ delay?: number; interval?: number }>({});
  const onActionRef = useRef(onAction);
  const action = binding?.action;

  useEffect(() => {
    onActionRef.current = onAction;
  }, [onAction]);

  const clearTimers = () => {
    window.clearTimeout(timersRef.current.delay);
    window.clearInterval(timersRef.current.interval);
    timersRef.current = {};
  };

  /** Suelta el botón si estaba pulsado (idempotente). */
  const release = () => {
    if (pointerRef.current === null) return;
    pointerRef.current = null;
    clearTimers();
    setPressed(false);
    if (action) onActionRef.current(action, false);
  };
  // Los efectos de abajo usan siempre la última versión de `release`.
  const releaseRef = useRef(release);
  useEffect(() => {
    releaseRef.current = release;
  });

  // Desactivado (modal abierto), pérdida de foco de la ventana y desmontaje: soltar.
  useEffect(() => {
    if (!enabled) releaseRef.current();
  }, [enabled]);

  useEffect(() => {
    const onBlur = () => releaseRef.current();
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("blur", onBlur);
      releaseRef.current();
    };
  }, []);

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    e.preventDefault(); // sin foco, sin selección ni ratón emulado
    if (!action || !enabled || pointerRef.current !== null) return;
    pointerRef.current = e.pointerId;
    setPressed(true);
    onActionRef.current(action, true);
    if (binding?.repeat) {
      timersRef.current.delay = window.setTimeout(() => {
        timersRef.current.interval = window.setInterval(() => onActionRef.current(action, true), REPEAT_INTERVAL_MS);
      }, REPEAT_DELAY_MS);
    }
  };

  const onPointerEnd = (e: PointerEvent<HTMLButtonElement>) => {
    if (pointerRef.current === e.pointerId) release();
  };

  // El táctil captura el puntero en el botón de forma implícita (los `pointermove` siguen llegando
  // aquí y `pointerleave` no): sacar el dedo del botón se detecta por coordenadas.
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (pointerRef.current !== e.pointerId) return;
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) release();
  };

  return (
    <button
      type="button"
      tabIndex={-1}
      className={`${className}${pressed ? " on" : ""}${binding ? "" : " off"}`}
      aria-label={binding?.ariaLabel ?? `${slot.toUpperCase()} sin uso`}
      aria-disabled={binding ? undefined : true}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onPointerLeave={onPointerEnd}
    >
      {children}
    </button>
  );
}

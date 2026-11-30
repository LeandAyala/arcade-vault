"use client";

import { Fragment, useEffect, useRef, type RefObject } from "react";
import { MOBILE_QUERY, useMediaQuery } from "@/components/gamepad";
import type { SkinId } from "@/lib/games/skins";
import type { GameEngine, GamePhase, GameSnapshot, RealGameDef } from "@/lib/games/types";

interface GameScreenProps {
  def: RealGameDef;
  /** El padre controla el motor (pausa, FIN, reinicio) a través de esta ref. */
  engineRef: RefObject<GameEngine | null>;
  onChange: (snapshot: GameSnapshot) => void;
  phase: GamePhase;
  /** `false` con el modal de FIN abierto: el teclado es del modal. */
  inputEnabled: boolean;
  /** Skin activa: se aplica con `setSkin`, nunca recreando el motor. */
  skin: SkinId;
}

/** Ajusta la resolución del canvas al devicePixelRatio; el mundo lógico no cambia. */
function fitCanvas(canvas: HTMLCanvasElement, world: RealGameDef["world"]) {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const width = Math.round(world.width * dpr);
  const height = Math.round(world.height * dpr);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
}

/**
 * Canvas de un juego real dentro del `.crt-screen` (4:3) más su pantalla de inicio. Un mundo con
 * otra proporción se ve con letterbox (`object-fit: contain`).
 */
export function GameScreen({ def, engineRef, onChange, phase, inputEnabled, skin }: GameScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onChangeRef = useRef(onChange);
  const skinRef = useRef(skin);
  // En móvil se juega con el gamepad; fuera de él, con teclado (un click también empieza).
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const prompt = isMobile ? "TOCA PARA EMPEZAR" : "PULSA ESPACIO PARA EMPEZAR";
  const { create, world } = def;

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Un motor por montaje. El cleanup lo destruye (también en el doble montaje de StrictMode).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    fitCanvas(canvas, world);
    // La skin se lee de la ref: no es dependencia de este efecto (cambiarla no reinicia la partida).
    const engine = create(canvas, { onChange: (s) => onChangeRef.current(s), skin: skinRef.current });
    engineRef.current = engine;

    // El zoom del navegador cambia el devicePixelRatio y dispara `resize`.
    const onResize = () => fitCanvas(canvas, world);
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      engine.destroy();
      if (engineRef.current === engine) engineRef.current = null;
    };
  }, [engineRef, create, world]);

  // Cambiar de skin solo cambia la paleta del motor vivo (ni reinicio ni onChange).
  useEffect(() => {
    skinRef.current = skin;
    engineRef.current?.setSkin?.(skin);
  }, [engineRef, skin]);

  useEffect(() => {
    engineRef.current?.setInputEnabled(inputEnabled);
  }, [engineRef, inputEnabled]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="game-canvas"
        width={world.width}
        height={world.height}
        aria-label={`Partida de ${def.startTitle}`}
        role="img"
      />
      {phase === "ready" && (
        // Click o toque en cualquier parte de la pantalla de inicio = empezar.
        <div className="crt-content game-start" onClick={() => engineRef.current?.start()}>
          <div>
            <div className="game-start-title">{def.startTitle}</div>
            <ul className="game-keys" aria-label="Controles">
              {def.controls.map((c) => (
                <li key={c.label}>
                  {c.keys.map((k) => (
                    <Fragment key={k}>
                      <kbd>{k}</kbd>{" "}
                    </Fragment>
                  ))}
                  {c.label}
                </li>
              ))}
            </ul>
            <button type="button" className="game-prompt">
              {prompt}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

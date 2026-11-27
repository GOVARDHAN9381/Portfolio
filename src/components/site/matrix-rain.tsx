"use client";

import { useEffect, useRef, useState } from "react";
import { currentMode, EVENT_MODE, THREE_PALETTE, type ViewModeId } from "@/lib/view-mode";
import { useReducedMotion } from "@/hooks/use-cinema";

/* ════════════════════════════════════════════════════════════════════
   MATRIX RAIN — full-screen katakana downpour in the current neon.
   Toggled by the `matrix` terminal command or the KONAMI code
   (event `ngt:matrix`). ESC also exits. Respects reduced motion.
   ════════════════════════════════════════════════════════════════════ */

const GLYPHS =
  "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン" +
  "0123456789ABCDEFXYZ#$+=*";

export const EVENT_MATRIX = "ngt:matrix";

export function toggleMatrix(force?: boolean) {
  window.dispatchEvent(new CustomEvent(EVENT_MATRIX, { detail: { on: force } }));
}

export default function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);
  const reduced = useReducedMotion();

  /* listen for toggle events + ESC */
  useEffect(() => {
    const onToggle = (e: Event) => {
      const want = (e as CustomEvent<{ on?: boolean }>).detail?.on;
      setActive((cur) => (typeof want === "boolean" ? want : !cur));
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(false);
    };
    window.addEventListener(EVENT_MATRIX, onToggle);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(EVENT_MATRIX, onToggle);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  /* the rain loop — mounted only while active and motion allowed */
  const running = active && !reduced;
  useEffect(() => {
    if (!running) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let mode: ViewModeId = currentMode();
    const onMode = (e: Event) => {
      const m = (e as CustomEvent<{ mode: ViewModeId }>).detail?.mode;
      if (m) mode = m;
    };
    window.addEventListener(EVENT_MODE, onMode);

    let w = 0;
    let h = 0;
    const FS = 15; // glyph size
    let cols = 0;
    let drops: number[] = [];
    let speeds: number[] = [];

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
      cols = Math.ceil(w / FS);
      /* drops start scattered across the whole screen — instant downpour */
      drops = Array.from({ length: cols }, () => Math.random() * (h / FS));
      speeds = Array.from({ length: cols }, () => 0.45 + Math.random() * 0.85);
      ctx.fillStyle = "#020204";
      ctx.fillRect(0, 0, w, h);
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let visible = !document.hidden;
    const onVis = () => {
      visible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVis);

    let acc = 0;
    let last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) {
        last = now;
        return;
      }
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      acc += dt;
      if (acc < 0.036) return; // ~28fps rain cadence
      acc = 0;

      const pal = THREE_PALETTE[mode];
      /* fading trail */
      ctx.fillStyle = "rgba(2, 2, 4, 0.085)";
      ctx.fillRect(0, 0, w, h);
      ctx.font = `${FS}px ui-monospace, monospace`;

      for (let i = 0; i < cols; i++) {
        const y = drops[i] * FS;
        const glyph = GLYPHS[(Math.random() * GLYPHS.length) | 0];
        /* bright head */
        ctx.fillStyle = `rgba(${pal.haloWhite},0.95)`;
        ctx.fillText(glyph, i * FS, y);
        /* neon body trailing behind the head */
        ctx.fillStyle = `rgba(${pal.haloSoft},0.85)`;
        ctx.fillText(
          GLYPHS[(Math.random() * GLYPHS.length) | 0],
          i * FS,
          y - FS
        );
        ctx.fillStyle = `rgba(${pal.haloSoft},0.4)`;
        ctx.fillText(
          GLYPHS[(Math.random() * GLYPHS.length) | 0],
          i * FS,
          y - FS * 3
        );
        drops[i] += speeds[i];
        if (y > h && Math.random() > 0.972) drops[i] = Math.random() * -8;
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener(EVENT_MODE, onMode);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [running]);

  return (
    <div
      aria-hidden="true"
      className={`matrix-wrap pointer-events-none fixed inset-0 z-[86] ${
        running ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      {running && <canvas ref={canvasRef} className="h-full w-full" />}
      {active && (
        <span className="matrix-label font-mono fixed bottom-6 left-1/2 z-[87] -translate-x-1/2 px-3 py-1.5 text-[9px] tracking-[0.3em]">
          {reduced
            ? "MATRIX UNAVAILABLE · REDUCED MOTION"
            : "MATRIX MODE · ESC TO EXIT"}
        </span>
      )}
    </div>
  );
}

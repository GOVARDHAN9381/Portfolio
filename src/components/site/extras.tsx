"use client";

import { useEffect, useRef, useState } from "react";
import { toggleMatrix } from "@/components/site/matrix-rain";

/* ════════════════════════════════════════════════════════════════════
   KONAMI OVERDRIVE — ↑ ↑ ↓ ↓ ← → ← → B A anywhere on the page:
   the matrix rains down, the scanlines flicker and the frame jitters
   for a few seconds. Pure easter egg, zero interference with normal
   use (arrow keys are never default actions we need).
   ════════════════════════════════════════════════════════════════════ */

const SEQ = [
  "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
  "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a",
];

export default function Extras() {
  const [flash, setFlash] = useState(false);
  const progress = useRef<string[]>([]);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const overdrive = () => {
      if (reduced) return;
      toggleMatrix(true);
      setFlash(true);
      document.body.classList.add("overdrive");
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        setFlash(false);
        document.body.classList.remove("overdrive");
        toggleMatrix(false);
      }, 6000);
    };

    const onKey = (e: KeyboardEvent) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const want = SEQ[progress.current.length];
      if (k === want) {
        progress.current.push(k);
        if (progress.current.length === SEQ.length) {
          progress.current = [];
          overdrive();
        }
      } else {
        /* allow a fresh start beginning with the first key */
        progress.current = k === SEQ[0] ? [k] : [];
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (timer.current) window.clearTimeout(timer.current);
      document.body.classList.remove("overdrive");
    };
  }, []);

  if (!flash) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-1/2 top-24 z-[94] -translate-x-1/2"
    >
      <span className="matrix-label font-mono px-4 py-2 text-[10px] tracking-[0.34em]">
        OVERDRIVE UNLOCKED
      </span>
    </div>
  );
}

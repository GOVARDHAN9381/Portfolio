"use client";

import { useEffect, useRef } from "react";
import { setupGsap } from "@/lib/gsap-setup";
import { useReducedMotion } from "@/hooks/use-cinema";

/* ════════════════════════════════════════════════════════════════════
   GLITCH TRANSITION DIRECTOR — as the viewport crosses a section
   boundary, fire a short pixel-dissolve: cyan-white flash, scanline
   burst sweeping down the screen and a brief blur crossfade on the
   page content. Throttled so fast scrolling can't strobe it.
   Skipped entirely under prefers-reduced-motion.
   ════════════════════════════════════════════════════════════════════ */
export default function GlitchTransitionDirector({
  sectionIds = ["about", "services", "skills", "process", "projects", "contact"],
}: {
  sectionIds?: string[];
}) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const overlay = overlayRef.current;
    if (!overlay) return;

    const { ScrollTrigger } = setupGsap();
    let lastPlay = 0;
    let blurTimer = 0;

    const play = () => {
      const now = performance.now();
      if (now - lastPlay < 650) return; // strobe guard
      lastPlay = now;

      overlay.classList.remove("glitch-x-active");
      void overlay.offsetWidth; // force restart of the CSS animation
      overlay.classList.add("glitch-x-active");

      document.documentElement.classList.add("x-blast");
      window.clearTimeout(blurTimer);
      blurTimer = window.setTimeout(
        () => document.documentElement.classList.remove("x-blast"),
        360
      );
    };

    const sts: ScrollTrigger[] = [];
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (!el) continue;
      sts.push(
        ScrollTrigger.create({
          trigger: el,
          start: "top 62%",
          end: "bottom 38%",
          onEnter: play,
          onEnterBack: play,
        })
      );
    }

    return () => {
      sts.forEach((s) => s.kill());
      window.clearTimeout(blurTimer);
      document.documentElement.classList.remove("x-blast");
    };
  }, [reduced, sectionIds]);

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="glitch-x pointer-events-none fixed inset-0 z-[68] opacity-0"
    />
  );
}

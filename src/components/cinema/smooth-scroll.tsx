"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { setupGsap, lenisRef } from "@/lib/gsap-setup";
import { useReducedMotion } from "@/hooks/use-cinema";

/* ════════════════════════════════════════════════════════════════════
   LENIS SMOOTH SCROLL, driven by the GSAP ticker (the canonical
   pairing): one rAF loop powers both, ScrollTrigger stays in sync.
   Disabled entirely under prefers-reduced-motion.
   ════════════════════════════════════════════════════════════════════ */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();

  useEffect(() => {
    const { gsap, ScrollTrigger } = setupGsap();
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000); // gsap ticker = seconds
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // recalc triggers once fonts/layout settle so start/end are exact
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh).catch(() => {});
    const t = window.setTimeout(refresh, 800);

    return () => {
      window.removeEventListener("load", refresh);
      window.clearTimeout(t);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduced]);

  return <>{children}</>;
}

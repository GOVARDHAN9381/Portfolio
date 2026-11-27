"use client";

import { useEffect, useRef } from "react";
import { setupGsap } from "@/lib/gsap-setup";
import { useReducedMotion } from "@/hooks/use-cinema";

/* ════════════════════════════════════════════════════════════════════
   REVEAL — fade-up on scroll enter (GSAP ScrollTrigger, once).
   Pass `delay` for stagger (index * 0.08 in grids). Progressive:
   content is visible in SSR/hydration; GSAP hides it only when the
   trigger is created, so a JS failure never blanks the page.
   ════════════════════════════════════════════════════════════════════ */
export default function Reveal({
  children,
  className = "",
  delay = 0,
  y = 42,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const { gsap } = setupGsap();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          delay,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        }
      );
    }, el);
    return () => ctx.revert();
  }, [reduced, delay, y]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

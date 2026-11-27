"use client";

import { useEffect, useRef } from "react";
import { setupGsap } from "@/lib/gsap-setup";
import { useReducedMotion } from "@/hooks/use-cinema";

/* ════════════════════════════════════════════════════════════════════
   GLITCH TITLE — huge condensed display type that slams in when it
   enters the viewport: RGB-split shadows (cyan / magenta pseudo
   layers), quick horizontal jitter, blur-to-sharp reveal.

   Progressive enhancement: visible by default in SSR; JS hides it at
   hydration and the ScrollTrigger reveal restores it. Reduced motion
   → title simply stays visible, no glitch.
   ════════════════════════════════════════════════════════════════════ */
export default function GlitchTitle({
  text,
  as: Tag = "h2",
  className = "",
  immediate = false,
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "span";
  className?: string;
  /** slam in on mount instead of on scroll (hero) */
  immediate?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;

    const { ScrollTrigger } = setupGsap();

    const slam = () => {
      el.style.opacity = "";
      el.classList.add("glitch-slam");
    };

    if (immediate) {
      el.style.opacity = "0";
      const t = window.setTimeout(slam, 350); // let fonts land first
      return () => {
        window.clearTimeout(t);
        el.style.opacity = "";
      };
    }

    el.style.opacity = "0";
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 88%",
      once: true,
      onEnter: slam,
    });
    return () => {
      st.kill();
      el.style.opacity = "";
      el.classList.remove("glitch-slam");
    };
  }, [reduced, immediate, text]);

  return (
    <Tag
      ref={ref as React.Ref<HTMLElement>}
      data-text={text}
      className={`glitch-title ${className}`}
    >
      {text}
    </Tag>
  );
}

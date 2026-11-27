"use client";

import { useEffect, useRef } from "react";
import SceneVideo from "@/components/cinema/scene-video";
import GlitchTitle from "@/components/cinema/glitch-title";
import Reveal from "@/components/cinema/reveal";
import { setupGsap } from "@/lib/gsap-setup";
import { processSteps } from "@/config/portfolio";
import { useReducedMotion } from "@/hooks/use-cinema";

/* ════════════════════════════════════════════════════════════════════
   SCENE 04 · PROCESS — 4 numbered steps that reveal one by one as
   you scroll; the vertical rail fills itself with scroll progress.
   ════════════════════════════════════════════════════════════════════ */
export default function Process() {
  const railRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const rail = railRef.current;
    const list = listRef.current;
    if (!rail || !list) return;

    const { gsap, ScrollTrigger } = setupGsap();
    const ctx = gsap.context(() => {
      if (!reduced) {
        // rail fills with scroll
        gsap.fromTo(
          rail,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: list,
              start: "top 62%",
              end: "bottom 55%",
              scrub: 0.4,
            },
          }
        );
        // steps light up one by one
        gsap.utils.toArray<HTMLElement>(".process-step").forEach((step) => {
          gsap.fromTo(
            step,
            { opacity: 0.14, filter: "blur(3px)" },
            {
              opacity: 1,
              filter: "blur(0px)",
              duration: 0.55,
              ease: "power2.out",
              scrollTrigger: { trigger: step, start: "top 74%", once: true },
            }
          );
        });
      }
    }, list);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section id="process" className="relative overflow-hidden py-24 sm:py-32">
      <SceneVideo src="/videos/process.mp4" poster="/posters/process.svg" speed={0.9} />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <Reveal className="mb-5 flex items-center gap-3 font-mono text-[10px] tracking-[0.32em] text-cyan-300/85">
          <span className="inline-block h-px w-9 bg-cyan-300/60" />
          SCENE 04 — WORKING PROTOCOL
        </Reveal>

        <GlitchTitle
          text="THE PROTOCOL"
          className="text-[clamp(3rem,9vw,7.5rem)] uppercase leading-[0.95] text-foreground"
        />

        <ol ref={listRef} className="relative mt-14 ml-4 space-y-14 sm:ml-6">
          {/* rail track + scroll-filled rail */}
          <span aria-hidden="true" className="absolute bottom-10 left-[7px] top-10 w-px bg-white/10" />
          <span
            aria-hidden="true"
            ref={railRef}
            className="process-rail absolute bottom-10 left-[7px] top-10 w-px origin-top"
          />

          {processSteps.map((s) => (
            <li key={s.index} className="process-step relative pl-10 sm:pl-14">
              {/* node */}
              <span
                aria-hidden="true"
                className="process-node absolute left-0 top-3 flex h-[15px] w-[15px] items-center justify-center rounded-full border border-cyan-300/60 bg-[#04070d]"
              >
                <span className="h-[5px] w-[5px] rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.9)]" />
              </span>

              <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                <span className="font-display text-[clamp(3.4rem,7vw,5.6rem)] leading-none text-outline-cyan">
                  {s.index}
                </span>
                <h3 className="font-display text-2xl uppercase tracking-wide text-foreground sm:text-3xl">
                  {s.title}
                </h3>
              </div>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-foreground/65">
                {s.desc}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

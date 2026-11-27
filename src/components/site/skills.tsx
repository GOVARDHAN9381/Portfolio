"use client";

import { useEffect, useRef } from "react";
import SceneVideo from "@/components/cinema/scene-video";
import GlitchTitle from "@/components/cinema/glitch-title";
import Reveal from "@/components/cinema/reveal";
import { setupGsap } from "@/lib/gsap-setup";
import { skillGroups, marqueeTech } from "@/config/portfolio";
import { useReducedMotion } from "@/hooks/use-cinema";

/* animated level bar: fill scaleX + % count-up, GSAP once per bar */
function LevelBar({ name, level, delay }: { name: string; level: number; delay: number }) {
  const fillRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const fill = fillRef.current;
    const pct = pctRef.current;
    if (!fill || !pct) return;
    if (reduced) {
      fill.style.transform = `scaleX(${level / 100})`;
      pct.textContent = `${level}%`;
      return;
    }
    const { gsap } = setupGsap();
    const obj = { n: 0 };
    const ctx = gsap.context(() => {
      gsap.fromTo(
        fill,
        { scaleX: 0 },
        {
          scaleX: level / 100,
          duration: 1.05,
          delay,
          ease: "power3.out",
          scrollTrigger: { trigger: fill, start: "top 92%", once: true },
        }
      );
      gsap.to(obj, {
        n: level,
        duration: 1.05,
        delay,
        ease: "power3.out",
        scrollTrigger: { trigger: fill, start: "top 92%", once: true },
        onUpdate: () => {
          pct.textContent = `${Math.round(obj.n)}%`;
        },
      });
    }, fill);
    return () => ctx.revert();
  }, [reduced, level, delay]);

  return (
    <div className="group">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[13px] font-medium text-foreground/85 transition-colors group-hover:text-cyan-200">
          {name}
        </span>
        <span ref={pctRef} className="font-mono text-[9px] tracking-[0.2em] text-muted-foreground">
          0%
        </span>
      </div>
      <div className="h-[4px] w-full overflow-hidden bg-white/[0.07]">
        <div
          ref={fillRef}
          className="level-fill h-full w-full origin-left"
        />
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════
   SCENE 03 · SKILLS — the arsenal, animated bars over a fast scene.
   ════════════════════════════════════════════════════════════════════ */
export default function Skills() {
  return (
    <section id="skills" className="relative overflow-hidden py-24 sm:py-32">
      <SceneVideo src="/videos/skills.mp4" poster="/posters/skills.svg" speed={1.9} />

      {/* fast tech marquees — the "fast-moving scene" energy */}
      <div className="relative z-10 mb-14 border-y border-cyan-300/10 bg-black/35 py-4 backdrop-blur-[2px]">
        <div className="flex w-max animate-marquee-left items-center gap-12 whitespace-nowrap">
          {[...marqueeTech, ...marqueeTech].map((t, i) => (
            <span
              key={`${t}-${i}`}
              aria-hidden={i >= marqueeTech.length}
              className={`font-display text-2xl tracking-wide sm:text-3xl ${
                i % 3 === 0 ? "text-outline-cyan" : "text-foreground/12"
              }`}
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <Reveal className="mb-5 flex items-center gap-3 font-mono text-[10px] tracking-[0.32em] text-cyan-300/85">
          <span className="inline-block h-px w-9 bg-cyan-300/60" />
          SCENE 03 — PROFICIENCY MATRIX
        </Reveal>

        <GlitchTitle
          text="THE ARSENAL"
          className="text-[clamp(3rem,9vw,7.5rem)] uppercase leading-[0.95] text-foreground"
        />

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {skillGroups.map((g, gi) => (
            <Reveal key={g.group} delay={gi * 0.09} className="h-full">
              <div className="glass-card h-full p-6">
                <div className="mb-6 flex items-center justify-between">
                  <h3 className="font-mono text-[10px] tracking-[0.24em] text-cyan-300">
                    {g.group}
                  </h3>
                  <span className="font-mono text-[9px] text-muted-foreground">
                    MOD-{String(gi + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="flex flex-col gap-5">
                  {g.items.map((s, si) => (
                    <LevelBar key={s.name} name={s.name} level={s.level} delay={si * 0.07} />
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      {/* bottom marquee, reversed */}
      <div className="relative z-10 mt-14 border-y border-cyan-300/10 bg-black/35 py-4 backdrop-blur-[2px]">
        <div className="flex w-max animate-marquee-right items-center gap-12 whitespace-nowrap">
          {[...marqueeTech, ...marqueeTech].map((t, i) => (
            <span
              key={`${t}-${i}`}
              aria-hidden={i >= marqueeTech.length}
              className={`font-display text-2xl tracking-wide sm:text-3xl ${
                i % 3 === 1 ? "text-outline-cyan" : "text-foreground/12"
              }`}
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import { Layers, Brain, ShieldCheck, CloudCog } from "lucide-react";
import SceneVideo from "@/components/cinema/scene-video";
import GlitchTitle from "@/components/cinema/glitch-title";
import Reveal from "@/components/cinema/reveal";
import { services } from "@/config/portfolio";

const ICONS = {
  layers: Layers,
  brain: Brain,
  shield: ShieldCheck,
  cloud: CloudCog,
} as const;

/* ════════════════════════════════════════════════════════════════════
   SCENE 02 · SERVICES — what I deploy, as 4 glass cards.
   ════════════════════════════════════════════════════════════════════ */
export default function Services() {
  return (
    <section id="services" className="relative overflow-hidden py-24 sm:py-32">
      <SceneVideo src="/videos/services.mp4" poster="/posters/services.svg" speed={1.15} />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <Reveal className="mb-5 flex items-center gap-3 font-mono text-[10px] tracking-[0.32em] text-cyan-300/85">
          <span className="inline-block h-px w-9 bg-cyan-300/60" />
          SCENE 02 — SERVICE BAY
        </Reveal>

        <GlitchTitle
          text="WHAT I DEPLOY"
          className="text-[clamp(3rem,9vw,7.5rem)] uppercase leading-[0.95] text-foreground"
        />

        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {services.map((s, i) => {
            const Icon = ICONS[s.icon as keyof typeof ICONS] ?? Layers;
            return (
              <Reveal key={s.index} delay={i * 0.08} className="h-full">
                <article className="glass-card group relative flex h-full flex-col p-6">
                  <div className="mb-5 flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center border border-cyan-300/25 bg-cyan-300/5 text-cyan-300 transition-all duration-300 group-hover:border-cyan-300/60 group-hover:shadow-[0_0_18px_rgba(34,211,238,0.35)]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-display text-3xl text-foreground/15 transition-colors duration-300 group-hover:text-cyan-300/40">
                      {s.index}
                    </span>
                  </div>

                  <h3 className="font-display text-xl uppercase tracking-wide text-foreground">
                    {s.title}
                  </h3>
                  <p className="mt-3 flex-1 text-[13px] leading-relaxed text-foreground/65">
                    {s.desc}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {s.stack.map((t) => (
                      <span key={t} className="chip font-mono text-[8.5px] tracking-[0.14em]">
                        {t}
                      </span>
                    ))}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import SceneVideo from "@/components/cinema/scene-video";
import GlitchTitle from "@/components/cinema/glitch-title";
import Reveal from "@/components/cinema/reveal";
import { setupGsap } from "@/lib/gsap-setup";
import { about, identity } from "@/config/portfolio";
import { useReducedMotion } from "@/hooks/use-cinema";

/* count-up number driven by GSAP once the stat enters the viewport */
function Stat({ value, suffix, label, delay }: { value: number; suffix: string; label: string; delay: number }) {
  const numRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = numRef.current;
    if (!el) return;
    if (reduced) {
      el.textContent = `${value}${suffix}`;
      return;
    }
    const { gsap } = setupGsap();
    const obj = { n: 0 };
    const ctx = gsap.context(() => {
      gsap.to(obj, {
        n: value,
        duration: 1.4,
        delay,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
        onUpdate: () => {
          el.textContent = `${Math.round(obj.n)}${suffix}`;
        },
      });
    }, el);
    return () => ctx.revert();
  }, [reduced, value, suffix, delay]);

  return (
    <div className="stat-cell group px-5 py-4">
      <div className="font-display text-4xl tracking-wide text-foreground sm:text-5xl">
        <span ref={numRef}>0{suffix}</span>
      </div>
      <div className="mt-1 font-mono text-[9px] tracking-[0.28em] text-muted-foreground transition-colors group-hover:text-cyan-200">
        {label}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════
   SCENE 01 · ABOUT — close-up: bio + portrait + 3 key stats.
   ════════════════════════════════════════════════════════════════════ */
export default function About() {
  return (
    <section id="about" className="relative overflow-hidden py-24 sm:py-32">
      <SceneVideo src="/videos/about.mp4" poster="/posters/about.svg" speed={0.8} />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        {/* scene label */}
        <Reveal className="mb-5 flex items-center gap-3 font-mono text-[10px] tracking-[0.32em] text-cyan-300/85">
          <span className="inline-block h-px w-9 bg-cyan-300/60" />
          SCENE 01 — CLOSE-UP · {about.education}
        </Reveal>

        <GlitchTitle
          text="THE OPERATOR"
          className="text-[clamp(3rem,9vw,7.5rem)] uppercase leading-[0.95] text-foreground"
        />

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          {/* bio */}
          <div>
            {about.paragraphs.map((p, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <p className="mb-5 max-w-2xl text-[15px] leading-relaxed text-foreground/78 sm:text-base">
                  {p}
                </p>
              </Reveal>
            ))}

            <Reveal delay={0.18}>
              <div className="mt-8 flex items-center gap-4">
                <span aria-hidden="true" className="h-8 w-1 rounded-full bg-cyan-300 shadow-[0_0_14px_rgba(34,211,238,0.7)]" />
                <p className="font-display text-xl tracking-wide text-cyan-200 sm:text-2xl">
                  “{about.quote}”
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.24}>
              <div className="mt-8 flex flex-wrap gap-2.5">
                {about.roles.map((r) => (
                  <span key={r} className="chip font-mono text-[9px] tracking-[0.18em]">
                    {r}
                  </span>
                ))}
              </div>
            </Reveal>
          </div>

          {/* portrait close-up */}
          <Reveal delay={0.12} className="relative">
            <div className="portrait-frame relative mx-auto w-full max-w-sm">
              <Image
                src={about.photos.main}
                alt={`Portrait of ${identity.fullName}`}
                width={640}
                height={800}
                className="h-auto w-full object-cover grayscale-[35%] contrast-[1.05]"
                priority={false}
              />
              <span aria-hidden="true" className="absolute left-2 top-2 font-mono text-[8px] tracking-[0.3em] text-cyan-100/80">
                ID · {about.batch}
              </span>
              <span aria-hidden="true" className="absolute bottom-2 right-2 font-mono text-[8px] tracking-[0.3em] text-cyan-100/70">
                SUBJECT CONFIRMED
              </span>
            </div>
          </Reveal>
        </div>

        {/* key stats — first 3 of the real stat set */}
        <Reveal delay={0.1} className="mt-14">
          <div className="grid divide-y divide-cyan-300/10 border border-cyan-300/15 bg-black/45 backdrop-blur-sm sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {about.stats.slice(0, 3).map((s, i) => (
              <Stat key={s.label} value={s.value} suffix={s.suffix} label={s.label} delay={i * 0.15} />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

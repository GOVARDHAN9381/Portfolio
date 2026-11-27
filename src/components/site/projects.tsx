"use client";

import { ExternalLink, Github } from "lucide-react";
import GlitchTitle from "@/components/cinema/glitch-title";
import Reveal from "@/components/cinema/reveal";
import { projects } from "@/config/portfolio";

/* ════════════════════════════════════════════════════════════════════
   SCENE 05 · PROJECTS — the evidence: hover-glow cards carrying every
   existing project, live + repo links untouched.
   ════════════════════════════════════════════════════════════════════ */
export default function Projects() {
  return (
    <section id="projects" className="relative overflow-hidden py-24 sm:py-32">
      {/* no video in the spec for this scene — static evidence backdrop */}
      <div aria-hidden="true" className="tech-grid-cyan absolute inset-0" />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_35%,rgba(34,211,238,0.07),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <Reveal className="mb-5 flex items-center gap-3 font-mono text-[10px] tracking-[0.32em] text-cyan-300/85">
          <span className="inline-block h-px w-9 bg-cyan-300/60" />
          SCENE 05 — EVIDENCE LOCKER · {projects.length} CASES
        </Reveal>

        <GlitchTitle
          text="THE EVIDENCE"
          className="text-[clamp(3rem,9vw,7.5rem)] uppercase leading-[0.95] text-foreground"
        />

        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p, i) => (
            <Reveal key={p.index} delay={(i % 3) * 0.08} className="h-full">
              <article className="glass-card project-card group relative flex h-full flex-col p-6">
                <div className="mb-4 flex items-center justify-between font-mono text-[9px] tracking-[0.24em]">
                  <span className="text-cyan-300/85">CASE {p.index}</span>
                  <span className="text-muted-foreground">{p.year}</span>
                </div>

                <h3 className="font-display text-2xl uppercase tracking-wide text-foreground transition-colors group-hover:text-cyan-100">
                  {p.title}
                </h3>
                <p className="mt-1 font-mono text-[9px] tracking-[0.22em] text-cyan-300/70">
                  {p.category}
                </p>

                <p className="mt-4 flex-1 text-[13px] leading-relaxed text-foreground/65">
                  {p.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {p.stack.map((t) => (
                    <span key={t} className="chip font-mono text-[8.5px] tracking-[0.14em]">
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-6 flex gap-4 border-t border-white/8 pt-4">
                  <a
                    href={p.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-cyan-200 transition-all hover:text-cyan-100 hover:drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    LIVE
                  </a>
                  <a
                    href={p.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-muted-foreground transition-all hover:text-cyan-200"
                  >
                    <Github className="h-3.5 w-3.5" aria-hidden="true" />
                    REPO
                  </a>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

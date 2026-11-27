"use client";

import { useEffect, useRef } from "react";
import SceneVideo from "@/components/cinema/scene-video";
import GlitchTitle from "@/components/cinema/glitch-title";
import { setupGsap, lenisRef } from "@/lib/gsap-setup";
import { identity } from "@/config/portfolio";
import { useReducedMotion } from "@/hooks/use-cinema";

/* ════════════════════════════════════════════════════════════════════
   SCENE 00 · HERO — the name, huge, over full-screen footage.
   ════════════════════════════════════════════════════════════════════ */
export default function Hero() {
  const metaRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const { gsap } = setupGsap();
    if (reduced) return;

    /* meta rows fade up shortly after the name slams in */
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-hero-meta]",
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          delay: 0.9,
          stagger: 0.12,
          ease: "power3.out",
        }
      );
    }, metaRef);
    return () => ctx.revert();
  }, [reduced]);

  const scrollDown = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (lenisRef.current) lenisRef.current.scrollTo("#about", { offset: -56, duration: 1.4 });
    else document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="top" className="relative flex min-h-svh flex-col justify-center overflow-hidden">
      <SceneVideo src="/videos/hero.mp4" poster="/posters/hero.svg" eager speed={1} />

      <div ref={metaRef} className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-16 pt-28 sm:px-8">
        {/* top meta row */}
        <div data-hero-meta className="mb-6 flex flex-wrap items-center gap-3 font-mono text-[10px] tracking-[0.3em] text-cyan-200/80">
          <span className="border border-cyan-300/30 bg-cyan-300/5 px-3 py-1">
            {identity.role}
          </span>
          <span className="flex items-center gap-2 text-muted-foreground">
            <span className="relative flex h-1.5 w-1.5">
              <span className="ping-dot absolute inline-flex h-full w-full rounded-full bg-cyan-300" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-200" />
            </span>
            {identity.availability}
          </span>
        </div>

        {/* THE NAME — huge, overlapping the footage (single h1, two visual lines) */}
        <h1
          aria-label="Narapareddy Govardhan Reddy"
          className="select-none font-display uppercase leading-[0.92] tracking-[0.01em]"
        >
          <span aria-hidden="true" className="block">
            <GlitchTitle
              as="span"
              text="NARAPAREDDY"
              immediate
              className="name-line block text-[clamp(3.2rem,12.5vw,11.5rem)] text-foreground"
            />
            <GlitchTitle
              as="span"
              text="GOVARDHAN REDDY"
              immediate
              className="name-line name-line-accent block text-[clamp(2.5rem,9.6vw,8.9rem)]"
            />
          </span>
        </h1>

        {/* tagline */}
        <p data-hero-meta className="mt-7 max-w-2xl text-sm leading-relaxed text-foreground/70 sm:text-base">
          {identity.tagline}
        </p>

        {/* location strip */}
        <div data-hero-meta className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[10px] tracking-[0.24em] text-muted-foreground">
          <span>{identity.location}</span>
          <span aria-hidden="true" className="h-px w-10 bg-cyan-300/40" />
          <span>{identity.coords.lat} / {identity.coords.long}</span>
        </div>
      </div>

      {/* scroll cue */}
      <a
        href="#about"
        onClick={scrollDown}
        className="cue-fade absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 font-mono text-[9px] tracking-[0.34em] text-cyan-200/70 transition-colors hover:text-cyan-100"
      >
        SCROLL TO ENTER
        <span aria-hidden="true" className="scroll-cue-line" />
      </a>
    </section>
  );
}

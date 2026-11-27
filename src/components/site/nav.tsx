"use client";

import { useEffect, useState } from "react";
import { setupGsap, scrollToSection, lenisRef } from "@/lib/gsap-setup";
import { identity } from "@/config/portfolio";
import { MODES, applyMode, useViewMode } from "@/lib/view-mode";
import { toggleSound, EVENT_SOUND } from "@/lib/ambient-audio";
import { EVENT_TERM } from "@/components/site/terminal";

const LINKS = [
  { id: "about", label: "ABOUT" },
  { id: "services", label: "SERVICES" },
  { id: "skills", label: "SKILLS" },
  { id: "process", label: "PROCESS" },
  { id: "contact", label: "CONTACT" },
] as const;

/* ── control cluster: view-mode dots + sound + terminal ──
   Rendered in the desktop bar and in the mobile link row. */
function NavControls() {
  const mode = useViewMode();
  const [snd, setSnd] = useState(false);

  useEffect(() => {
    const h = (e: Event) =>
      setSnd(Boolean((e as CustomEvent<{ on: boolean }>).detail?.on));
    window.addEventListener(EVENT_SOUND, h);
    return () => window.removeEventListener(EVENT_SOUND, h);
  }, []);

  const ctlBtn =
    "border border-cyan-300/25 px-2 py-1 font-mono text-[8px] tracking-[0.18em] text-cyan-300/80 transition-colors hover:border-cyan-300/60 hover:text-cyan-100";

  return (
    <>
      <div
        className="flex items-center gap-2"
        role="group"
        aria-label="View mode"
      >
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            title={`${m.label} view`}
            aria-label={`${m.label} view mode`}
            aria-pressed={mode === m.id}
            onClick={() => applyMode(m.id)}
            className={`mode-dot ${mode === m.id ? "mode-dot-active" : ""}`}
            style={{
              background: m.hex,
              boxShadow: mode === m.id ? `0 0 9px ${m.hex}` : "none",
            }}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={() => setSnd(toggleSound())}
        aria-pressed={snd}
        className={ctlBtn}
      >
        SND {snd ? "ON" : "OFF"}
      </button>
      <button
        type="button"
        onClick={() => window.dispatchEvent(new CustomEvent(EVENT_TERM))}
        className={ctlBtn}
        aria-label="Open the NGR-OS terminal"
      >
        &gt;_ TERM
      </button>
    </>
  );
}

/* ════════════════════════════════════════════════════════════════════
   SLIM STICKY NAV — glass bar on top of the footage, active section
   highlighted by ScrollTrigger, glowing HIRE ME wired to a WhatsApp
   deep link (opens a chat straight to my phone).
   ════════════════════════════════════════════════════════════════════ */
export default function Nav() {
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    const { ScrollTrigger } = setupGsap();
    const sts = LINKS.map(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return null;
      return ScrollTrigger.create({
        trigger: el,
        start: "top 45%",
        end: "bottom 45%",
        onToggle: (self) => {
          if (self.isActive) setActive(id);
          else setActive((cur) => (cur === id ? "" : cur));
        },
      });
    }).filter(Boolean) as ScrollTrigger[];
    return () => sts.forEach((s) => s.kill());
  }, []);

  const go = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string | null
  ) => {
    e.preventDefault();
    if (id === null) {
      if (lenisRef.current) lenisRef.current.scrollTo(0, { duration: 1.2 });
      else window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    scrollToSection(id);
  };

  const linkCls = (id: string) =>
    `nav-link font-mono text-[10px] tracking-[0.22em] ${
      active === id ? "nav-link-active" : ""
    }`;

  return (
    <header className="fixed inset-x-0 top-0 z-[75]">
      <nav className="nav-shell flex h-14 items-center justify-between gap-3 px-4 sm:px-7">
        <a
          href="#top"
          onClick={(e) => go(e, null)}
          className="font-display text-[22px] tracking-[0.14em] text-foreground transition-colors hover:text-cyan-200"
          aria-label="Back to top"
        >
          NGR<span className="text-cyan-300">.</span>
        </a>

        {/* desktop links */}
        <ul className="hidden items-center gap-7 md:flex">
          {LINKS.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                onClick={(e) => go(e, l.id)}
                className={linkCls(l.id)}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        {/* mobile controls — always visible next to the brand */}
        <div className="flex items-center gap-2 md:hidden">
          <NavControls />
        </div>

        {/* desktop controls + CTA */}
        <div className="hidden items-center gap-3 md:flex">
          <NavControls />
          <a
            href={identity.whatsapp}
            target="_blank"
            rel="noreferrer"
            className="hire-btn font-mono text-[10px] tracking-[0.22em]"
          >
            HIRE ME
          </a>
        </div>
      </nav>

      {/* mobile compact link row */}
      <div className="nav-shell flex items-center gap-4 overflow-x-auto px-4 py-2 md:hidden [&::-webkit-scrollbar]:hidden">
        <ul className="flex gap-5">
          {LINKS.map((l) => (
            <li key={l.id} className="shrink-0">
              <a
                href={`#${l.id}`}
                onClick={(e) => go(e, l.id)}
                className={linkCls(l.id)}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}

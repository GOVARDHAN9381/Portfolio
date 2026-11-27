"use client";

import { useEffect, useState } from "react";
import { setupGsap, scrollToSection, lenisRef } from "@/lib/gsap-setup";
import { identity } from "@/config/portfolio";

const LINKS = [
  { id: "about", label: "ABOUT" },
  { id: "services", label: "SERVICES" },
  { id: "skills", label: "SKILLS" },
  { id: "process", label: "PROCESS" },
  { id: "contact", label: "CONTACT" },
] as const;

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

        <a
          href={identity.whatsapp}
          target="_blank"
          rel="noreferrer"
          className="hire-btn font-mono text-[10px] tracking-[0.22em]"
        >
          HIRE ME
        </a>
      </nav>

      {/* mobile compact link row */}
      <ul className="nav-shell flex gap-6 overflow-x-auto px-4 py-2 md:hidden [&::-webkit-scrollbar]:hidden">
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
    </header>
  );
}

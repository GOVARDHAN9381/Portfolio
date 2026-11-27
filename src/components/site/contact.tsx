"use client";

import { useRef, useState } from "react";
import { Check, Mail, MessageCircle } from "lucide-react";
import SceneVideo from "@/components/cinema/scene-video";
import GlitchTitle from "@/components/cinema/glitch-title";
import Reveal from "@/components/cinema/reveal";
import { identity, socials } from "@/config/portfolio";
import { lenisRef } from "@/lib/gsap-setup";

/* ════════════════════════════════════════════════════════════════════
   SCENE 06 · CONTACT — big CTA over footage; WhatsApp deep link and
   the "email copied" clipboard fallback both preserved from before.
   ════════════════════════════════════════════════════════════════════ */
export default function Contact() {
  /* click feedback: even if the device has no mail app (or we sit in a
     sandboxed preview iframe where mailto is blocked), the address is
     copied to the clipboard and the button proves the tap landed. */
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | null>(null);

  const handleEmail = () => {
    navigator.clipboard?.writeText(identity.email).catch(() => {});
    setCopied(true);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2600);
  };

  const backToTop = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (lenisRef.current) lenisRef.current.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <section id="contact" className="relative flex flex-col overflow-hidden pb-8 pt-24 sm:pt-32">
      <SceneVideo src="/videos/contact.mp4" poster="/posters/contact.svg" speed={0.7} />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <Reveal className="mb-5 flex items-center gap-3 font-mono text-[10px] tracking-[0.32em] text-cyan-300/85">
          <span className="inline-block h-px w-9 bg-cyan-300/60" />
          SCENE 06 — FINAL TRANSMISSION · {identity.location}
        </Reveal>

        <GlitchTitle
          text="OPEN A CHANNEL"
          className="text-[clamp(2.8rem,8.5vw,7rem)] uppercase leading-[0.95] text-foreground"
        />

        {/* giant CTA line */}
        <Reveal delay={0.1}>
          <p className="mt-6 font-display text-[clamp(2rem,6vw,4.6rem)] uppercase leading-[1.02]">
            <span className="text-foreground">LET&apos;S BUILD</span>{" "}
            <span className="gradient-text-cyan">SOMETHING</span>{" "}
            <span className="text-outline-cyan-bright">LEGENDARY</span>
          </p>
        </Reveal>

        {/* CTAs */}
        <Reveal delay={0.16}>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href={identity.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="btn-primary group inline-flex items-center gap-3 px-8 py-4 font-mono text-[11px] tracking-[0.22em]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              MESSAGE ON WHATSAPP
            </a>
            <a
              href={`mailto:${identity.email}?subject=${encodeURIComponent(
                "Portfolio contact — let's build something"
              )}&body=${encodeURIComponent("Hi Govardhan,\n\n")}`}
              target="_blank"
              rel="noreferrer"
              onClick={handleEmail}
              className="btn-ghost inline-flex items-center gap-3 px-8 py-4 font-mono text-[11px] tracking-[0.22em]"
            >
              {copied ? (
                <Check className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              ) : (
                <Mail className="h-4 w-4" aria-hidden="true" />
              )}
              {copied ? "EMAIL COPIED ✓" : "SEND EMAIL"}
            </a>
            <span className="font-mono text-[10px] tracking-[0.22em] text-muted-foreground">
              RESPONSE TIME · <span className="text-cyan-300">&lt; 24 HRS</span>
            </span>
          </div>
        </Reveal>

        {/* socials */}
        <Reveal delay={0.2}>
          <ul className="mt-12 flex flex-wrap gap-x-10 gap-y-4" aria-label="Social links">
            {socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-muted-foreground transition-colors hover:text-cyan-200"
                >
                  <span className="h-1 w-1 rounded-full bg-cyan-300/60 transition-all group-hover:w-4 group-hover:shadow-[0_0_8px_rgba(34,211,238,0.9)]" />
                  {s.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </Reveal>

        {/* direct channels */}
        <Reveal delay={0.24}>
          <div className="mt-10 grid gap-px overflow-hidden border border-white/8 bg-white/8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { k: "WHATSAPP", v: identity.phone, href: identity.whatsapp },
              { k: "EMAIL", v: identity.email, href: `mailto:${identity.email}` },
              { k: "PHONE", v: identity.phone, href: identity.phoneHref },
              { k: "BASE", v: identity.location, href: undefined },
            ].map((row) => (
              <div key={row.k} className="group bg-[#04060c]/90 p-5 transition-colors hover:bg-cyan-300/5">
                <div className="font-mono text-[9px] tracking-[0.24em] text-muted-foreground">{row.k}</div>
                {row.href ? (
                  <a
                    href={row.href}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block break-all text-sm text-foreground/90 transition-colors hover:text-cyan-200"
                  >
                    {row.v}
                  </a>
                ) : (
                  <div className="mt-2 text-sm text-foreground/90">{row.v}</div>
                )}
              </div>
            ))}
          </div>
        </Reveal>
      </div>

      {/* footer */}
      <footer className="relative z-10 mt-auto pt-20">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-cyan-300/10 py-7 font-mono text-[9px] tracking-[0.18em] text-muted-foreground sm:flex-row">
          <span>
            © 2025 {identity.firstName} {identity.lastName} — ALL SIGNALS RESERVED
          </span>
          <span className="flex items-center gap-2">
            DESIGNED & BUILT WITH
            <span className="text-cyan-300">TOO MUCH COFFEE</span>
          </span>
          <a href="#top" onClick={backToTop} className="transition-colors hover:text-cyan-200">
            BACK TO TOP ↑
          </a>
        </div>
      </footer>
    </section>
  );
}

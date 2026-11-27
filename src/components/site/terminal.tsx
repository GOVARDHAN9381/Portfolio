"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
  identity,
  socials,
  projects,
  skillGroups,
  services,
  journey,
} from "@/config/portfolio";
import { scrollToSection, lenisRef } from "@/lib/gsap-setup";
import {
  MODES,
  applyMode,
  currentMode,
  type ViewModeId,
} from "@/lib/view-mode";
import { toggleSound, EVENT_SOUND } from "@/lib/ambient-audio";
import { toggleMatrix } from "@/components/site/matrix-rain";

/* ════════════════════════════════════════════════════════════════════
   NGR-OS — the portfolio terminal. Quake-style drop-down console
   (backtick ` / Ctrl+K / nav >_ button) that actually runs the site:
   navigate, launch projects, switch view modes, rain the matrix,
   spin the drone, copy the email, open WhatsApp — plus easter eggs.
   ════════════════════════════════════════════════════════════════════ */

export const EVENT_TERM = "ngt:terminal";

type Seg = { t: string; c?: string };
type Line = Seg[];

const C = {
  neon: "text-cyan-300",
  bright: "text-cyan-100",
  dim: "text-muted-foreground",
  ink: "text-foreground",
  warn: "text-[#ffb454]",
  err: "text-[#ff5470]",
  ok: "text-cyan-200",
} as const;

const COMMANDS = [
  "help", "whoami", "about", "journey", "services", "skills", "projects",
  "open", "contact", "email", "hire", "socials", "cd", "ls", "theme",
  "matrix", "sound", "konami", "sudo", "coffee", "date", "echo", "clear", "exit",
] as const;

const SECTIONS = [
  "top", "about", "services", "skills", "process", "projects", "contact",
] as const;

function bar(level: number, width = 10): string {
  const filled = Math.round((level / 100) * width);
  return "█".repeat(filled) + "░".repeat(width - filled);
}

export default function Terminal() {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState("");
  const [soundOn, setSoundOn] = useState(false);
  const historyRef = useRef<string[]>([]);
  const histIdxRef = useRef<number | null>(null);
  const tabRef = useRef<string[] | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const bootedRef = useRef(false);

  /* ── output helpers ── */
  const push = useCallback((segs: Seg[]) => {
    setLines((cur) => {
      const next = [...cur, segs];
      return next.length > 500 ? next.slice(next.length - 500) : next;
    });
  }, []);

  const pushText = useCallback(
    (text: string, cls?: string) => push([{ t: text, c: cls }]),
    [push]
  );

  const pushBlank = useCallback(() => push([{ t: "" }]), [push]);

  /* ── boot banner (first open only) ── */
  const boot = useCallback(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;
    setLines([
      [{ t: "  NGR-OS v3.0.1 — PORTFOLIO KERNEL", c: C.neon }],
      [{ t: "  ─────────────────────────────────────", c: C.dim }],
      [{ t: "  guest session · " }, { t: identity.location, c: C.dim }],
      [{ t: '  type "help" for commands · "exit" to close', c: C.dim }],
      [
        { t: "  psst: try ", c: C.dim },
        { t: "sudo hire-me", c: C.ok },
        { t: " — or the konami code.", c: C.dim },
      ],
    ]);
  }, []);

  /* ── command implementations ── */
  const run = useCallback(
    (raw: string) => {
      const cmdline = raw.trim();
      push([
        { t: "guest@ngr:~$ ", c: C.neon },
        { t: cmdline, c: C.ink },
      ]);
      if (!cmdline) return;
      const [name, ...args] = cmdline.toLowerCase().split(/\s+/);
      const arg = args.join(" ");

      switch (name) {
        case "help": {
          pushText("  AVAILABLE COMMANDS", C.neon);
          const rows: Array<[string, string]> = [
            ["help", "this list"],
            ["whoami", "identity card"],
            ["about", "bio + live stats"],
            ["journey", "the 6-phase timeline"],
            ["services", "what I ship"],
            ["skills", "arsenal with level bars"],
            ["projects", "evidence — all 6 builds"],
            ["open <id|name>", "launch a project (open 001)"],
            ["contact", "direct channels"],
            ["email", "copy my address to clipboard"],
            ["hire", "open WhatsApp straight to me"],
            ["socials", "github / linkedin / leetcode"],
            ["cd <section>", "dive to a scene (cd projects)"],
            ["ls", "list scenes"],
            ["theme [mode]", "acid · cyber · synth · solar"],
            ["matrix", "toggle the rain"],
            ["sound", "toggle the ambient drone"],
            ["clear / exit", "housekeeping"],
          ];
          rows.forEach(([cmd, desc]) =>
            push([
              { t: "   " + cmd.padEnd(16, " "), c: C.bright },
              { t: desc, c: C.dim },
            ])
          );
          break;
        }

        case "whoami": {
          pushText(`  ${identity.fullName}`, C.neon);
          pushText(`  ${identity.role}`, C.ok);
          pushText(`  base: ${identity.location}`, C.dim);
          pushText(`  status: ${identity.availability}`, C.dim);
          pushText(`  education: ${about_short()}`, C.dim);
          break;
        }

        case "about": {
          identity.tagline
            .match(/.{1,74}(\s|$)/g)
            ?.forEach((chunk) => pushText("  " + chunk.trim(), C.ink));
          pushBlank();
          pushText("  STATS", C.neon);
          [
            ["14+", "projects built"],
            ["11", "live deployments"],
            ["8", "tech domains"],
            ["2028", "class of"],
          ].forEach(([v, k]) =>
            push([
              { t: "   " + v.padEnd(6, " "), c: C.bright },
              { t: k, c: C.dim },
            ])
          );
          break;
        }

        case "journey": {
          journey.forEach((j) => {
            push([
              { t: `  ${j.phase} ${j.year.padEnd(9, " ")} `, c: C.neon },
              { t: j.title, c: C.bright },
            ]);
            pushText(`     ${j.desc}`, C.dim);
          });
          break;
        }

        case "services": {
          services.forEach((s) => {
            push([
              { t: `  ${s.index} `, c: C.neon },
              { t: s.title, c: C.bright },
            ]);
            pushText(`     ${s.desc}`, C.dim);
            pushText(`     stack: ${s.stack.join(" · ")}`, C.dim);
          });
          break;
        }

        case "skills": {
          skillGroups.forEach((g) => {
            pushText(`  ${g.group}`, C.neon);
            g.items.forEach((s) =>
              push([
                { t: "   " + s.name.padEnd(26, " "), c: C.ink },
                { t: `[${bar(s.level)}] `, c: C.ok },
                { t: `${s.level}%`, c: C.dim },
              ])
            );
            pushBlank();
          });
          break;
        }

        case "projects": {
          projects.forEach((p) => {
            push([
              { t: `  ${p.index}  `, c: C.neon },
              { t: p.title.padEnd(18, " "), c: C.bright },
              { t: `${p.category} · ${p.year}`, c: C.dim },
            ]);
            pushText(`      run "open ${p.index}" → ${p.liveUrl}`, C.dim);
          });
          break;
        }

        case "open": {
          const q = arg.replace(/^0+/, "") || arg;
          const p = projects.find(
            (x) =>
              x.index === arg ||
              x.index.replace(/^0+/, "") === q ||
              x.title.toLowerCase().includes(arg) ||
              x.title.toLowerCase().replace(/[^a-z]/g, "").startsWith(arg.replace(/[^a-z]/g, ""))
          );
          if (!arg) {
            pushText('  usage: open <001..006 | name>', C.warn);
          } else if (!p) {
            pushText(`  no project matches "${arg}" — run "projects"`, C.err);
          } else {
            pushText(`  launching ${p.title} …`, C.ok);
            pushText(`  ${p.liveUrl}`, C.bright);
            try {
              window.open(p.liveUrl, "_blank", "noopener");
            } catch {
              /* popup blocked — URL is printed above */
            }
          }
          break;
        }

        case "contact": {
          pushText("  DIRECT CHANNELS", C.neon);
          pushText(`  whatsapp  ${identity.phone}`, C.ink);
          pushText(`  email     ${identity.email}`, C.ink);
          pushText(`  phone     ${identity.phone}`, C.ink);
          pushText(`  base      ${identity.location}`, C.dim);
          pushText('  tip: "hire" opens WhatsApp · "email" copies the address', C.dim);
          break;
        }

        case "email": {
          try {
            navigator.clipboard?.writeText(identity.email).catch(() => {});
            pushText(`  copied → ${identity.email}`, C.ok);
          } catch {
            pushText(`  ${identity.email}`, C.bright);
          }
          break;
        }

        case "hire":
        case "sudo": {
          if (name === "sudo" && arg !== "hire-me" && arg !== "hire me") {
            pushText("  sudo: only 'hire-me' is worth the privilege", C.warn);
            break;
          }
          if (name === "sudo") pushText("  [sudo] password for guest: ********", C.dim);
          pushText("  opening WhatsApp channel …", C.ok);
          try {
            window.open(identity.whatsapp, "_blank", "noopener");
          } catch {
            /* blocked — the contact scene has the link */
          }
          break;
        }

        case "socials": {
          socials.forEach((s) =>
            push([
              { t: "  " + s.label.padEnd(10, " "), c: C.neon },
              { t: s.href, c: C.bright },
            ])
          );
          break;
        }

        case "ls": {
          push([
            { t: "  " + SECTIONS.join("  "), c: C.bright },
          ]);
          pushText('  cd <section> to dive', C.dim);
          break;
        }

        case "cd":
        case "goto": {
          const sec = arg || "top";
          if (sec === "top") {
            if (lenisRef.current) lenisRef.current.scrollTo(0, { duration: 1.2 });
            else window.scrollTo({ top: 0, behavior: "smooth" });
            pushText("  resurfacing → #top", C.ok);
          } else if ((SECTIONS as readonly string[]).includes(sec)) {
            scrollToSection(sec);
            pushText(`  diving → #${sec}`, C.ok);
          } else {
            pushText(`  cd: no such scene "${sec}" — run "ls"`, C.err);
          }
          break;
        }

        case "theme": {
          if (!arg) {
            const cur = currentMode();
            MODES.forEach((m) =>
              push([
                { t: "  " + (m.id === cur ? "▸ " : "  "), c: C.neon },
                { t: m.label.padEnd(7, " "), c: m.id === cur ? C.bright : C.dim },
                { t: m.hex, c: C.dim },
              ])
            );
            pushText("  usage: theme <acid|cyber|synthwave|solar>", C.dim);
          } else {
            const m = MODES.find(
              (x) => x.id === arg || (arg === "synth" && x.id === "synthwave")
            );
            if (!m) {
              pushText(`  theme: unknown mode "${arg}"`, C.err);
            } else {
              applyMode(m.id as ViewModeId);
              pushText(`  view mode → ${m.label} ${m.hex}`, C.ok);
            }
          }
          break;
        }

        case "matrix": {
          toggleMatrix();
          pushText("  wake up… the rain is toggling", C.ok);
          break;
        }

        case "sound": {
          const on = toggleSound();
          pushText(on ? "  ambient drone ONLINE — 55Hz twin saws, breathing filter" : "  drone OFF", on ? C.ok : C.dim);
          break;
        }

        case "konami": {
          pushText("  ↑ ↑ ↓ ↓ ← → ← → B A — type it anywhere on the page", C.warn);
          pushText("  something overdrives.", C.dim);
          break;
        }

        case "coffee": {
          [
            "      ( (",
            "       ) )",
            "    ┌───────┐",
            "    │       #",
            "    │  NGR  │",
            "    └───────┘",
            "  brewing compile fuel…",
          ].forEach((l) => pushText(l, C.neon));
          break;
        }

        case "date": {
          pushText("  " + new Date().toString(), C.dim);
          break;
        }

        case "echo": {
          pushText("  " + args.join(" "), C.ink);
          break;
        }

        case "clear": {
          setLines([]);
          break;
        }

        case "exit": {
          setOpen(false);
          break;
        }

        default: {
          const guess = COMMANDS.find((c) => c.startsWith(name));
          pushText(`  command not found: ${name}`, C.err);
          if (guess) pushText(`  did you mean "${guess}"?`, C.warn);
          else pushText('  run "help"', C.dim);
        }
      }
    },
    [push, pushBlank, pushText]
  );

  /* ── input key handling ── */
  const onKey = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (e.key === "Enter") {
      const raw = input;
      if (raw.trim()) historyRef.current.push(raw);
      histIdxRef.current = null;
      tabRef.current = null;
      setInput("");
      run(raw);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      const h = historyRef.current;
      if (!h.length) return;
      if (histIdxRef.current === null) histIdxRef.current = h.length - 1;
      else histIdxRef.current = Math.max(0, histIdxRef.current - 1);
      setInput(h[histIdxRef.current]);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const h = historyRef.current;
      if (histIdxRef.current === null) return;
      histIdxRef.current = Math.min(h.length, histIdxRef.current + 1);
      setInput(
        histIdxRef.current === h.length ? "" : h[histIdxRef.current]
      );
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const token = input.trim().toLowerCase();
      if (!token) return;
      let matches = tabRef.current;
      if (!matches || !matches.length) {
        matches = COMMANDS.filter((c) => c.startsWith(token));
        if (!matches.length) return;
      }
      const nxt = matches[0];
      tabRef.current = [...matches.slice(1), nxt];
      setInput(nxt + " ");
      pushText(`  ${matches.join("  ")}`, C.dim);
    }
  };

  /* ── open/close plumbing ── */
  useEffect(() => {
    const onToggle = () => {
      setOpen((cur) => {
        const nxt = !cur;
        if (nxt) boot();
        return nxt;
      });
    };
    window.addEventListener(EVENT_TERM, onToggle);
    return () => window.removeEventListener(EVENT_TERM, onToggle);
  }, [boot]);

  /* hotkeys: backquote + ctrl+k */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement;
      const typingInField =
        el instanceof HTMLInputElement && el !== inputRef.current;
      if ((e.key === "`" || e.code === "Backquote") && !typingInField) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent(EVENT_TERM));
      } else if (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent(EVENT_TERM));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* focus management + autoscroll + sound sync */
  useEffect(() => {
    if (open) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 260);
      return () => window.clearTimeout(t);
    }
    inputRef.current?.blur();
  }, [open]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, open]);

  useEffect(() => {
    const h = (e: Event) => setSoundOn(Boolean((e as CustomEvent<{ on: boolean }>).detail?.on));
    window.addEventListener(EVENT_SOUND, h);
    return () => window.removeEventListener(EVENT_SOUND, h);
  }, []);

  const QUICK = ["help", "projects", "skills", "theme", "matrix", "sound", "hire"];

  return (
    <div
      className={`term-drop fixed inset-x-0 top-0 z-[96] ${open ? "term-open" : ""}`}
      aria-hidden={!open}
    >
      <div
        role="dialog"
        aria-label="NGR-OS portfolio terminal"
        className="term-shell px-4 pb-3 pt-2 sm:px-6"
        onClick={() => inputRef.current?.focus()}
      >
        {/* title bar */}
        <div className="flex items-center justify-between border-b border-cyan-300/15 pb-2 font-mono text-[9px] tracking-[0.3em] text-muted-foreground">
          <span>
            NGR://TERMINAL — <span className="text-cyan-300">guest@portfolio</span>
          </span>
          <span className="flex items-center gap-4">
            <span className="hidden sm:inline">
              ` or CTRL+K · ESC CLOSES
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
              }}
              className="text-cyan-300 transition-colors hover:text-cyan-100"
              aria-label="Close terminal"
            >
              ✕
            </button>
          </span>
        </div>

        {/* output */}
        <div
          ref={scrollRef}
          className="term-scroll mt-2 h-[42svh] overflow-y-auto pr-1 sm:h-[46svh]"
        >
          {lines.map((segs, i) => (
            <div key={i} className="term-line text-[11px] leading-[1.55] sm:text-[12px]">
              {segs.map((s, j) => (
                <span key={j} className={s.c}>
                  {s.t}
                </span>
              ))}
            </div>
          ))}
        </div>

        {/* input row */}
        <div className="mt-2 flex items-center border border-cyan-300/20 bg-black/40 px-3 py-2">
          <span className="mr-2 shrink-0 font-mono text-[11px] text-cyan-300 sm:text-[12px]">
            guest@ngr:~$
          </span>
          <div className="relative flex-1">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKey}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              aria-label="Terminal command input"
              className="w-full bg-transparent font-mono text-[11px] text-foreground outline-none sm:text-[12px]"
            />
            {input === "" && open && <span aria-hidden="true" className="term-caret" />}
          </div>
        </div>

        {/* quick chips — tap-friendly on mobile */}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {QUICK.map((q) => (
            <button
              key={q}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                run(q);
              }}
              className="term-chip px-2.5 py-1 font-mono text-[9px] tracking-[0.18em]"
            >
              {q.toUpperCase()}
              {q === "sound" && soundOn ? " ON" : ""}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* tiny helper — education line for whoami */
function about_short(): string {
  return "B.E. CSE · SAVEETHA SCHOOL OF ENGINEERING · CLASS OF 2028";
}

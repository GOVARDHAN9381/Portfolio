"use client";

import { useEffect, useState } from "react";

/* ════════════════════════════════════════════════════════════════════
   VIEW MODE ENGINE — four full-site color worlds. Everything (DOM,
   Tailwind cyan-* ramp, canvases, the three.js descent) reads the
   palette through `--neon-rgb` CSS vars or the `ngt:mode` event, so
   one switch repaints the whole universe.
   ════════════════════════════════════════════════════════════════════ */

export const MODES = [
  { id: "acid", label: "ACID", hex: "#00ff9d" },
  { id: "cyber", label: "CYBER", hex: "#22d3ee" },
  { id: "synthwave", label: "SYNTH", hex: "#ff2d92" },
  { id: "solar", label: "SOLAR", hex: "#ffb000" },
] as const;

export type ViewModeId = (typeof MODES)[number]["id"];
export const MODE_IDS = MODES.map((m) => m.id) as ViewModeId[];
export const EVENT_MODE = "ngt:mode";

/* palette used by canvas + three.js layers (CSS vars handle the DOM) */
export type ModePalette = {
  neon: string; // primary neon
  soft: string; // light tint of the neon
  white: string; // near-white rim
  deep: string; // darker shade
  haloSoft: string; // "r,g,b" for canvas rgba() — neon-tinted glow
  haloWhite: string; // "r,g,b" — white-tinted glow
  coreSoft: string; // "r,g,b" — bright star core
};

export const THREE_PALETTE: Record<ViewModeId, ModePalette> = {
  acid: {
    neon: "#00ff9d", soft: "#7dffc8", white: "#eafff4", deep: "#00c878",
    haloSoft: "125,255,200", haloWhite: "234,255,244", coreSoft: "190,255,228",
  },
  cyber: {
    neon: "#22d3ee", soft: "#7fe4fa", white: "#eafcff", deep: "#0db8d6",
    haloSoft: "165,243,252", haloWhite: "224,251,254", coreSoft: "207,250,254",
  },
  synthwave: {
    neon: "#ff2d92", soft: "#ff9cc9", white: "#fff0f7", deep: "#e61678",
    haloSoft: "255,150,205", haloWhite: "255,224,240", coreSoft: "255,196,224",
  },
  solar: {
    neon: "#ffb000", soft: "#ffdd75", white: "#fff8e6", deep: "#e69c00",
    haloSoft: "255,210,130", haloWhite: "255,240,214", coreSoft: "255,225,160",
  },
};

export function isViewModeId(v: string): v is ViewModeId {
  return (MODE_IDS as string[]).includes(v);
}

export function currentMode(): ViewModeId {
  if (typeof document === "undefined") return "acid";
  const m = document.documentElement.dataset.mode;
  return isViewModeId(m ?? "") ? (m as ViewModeId) : "acid";
}

export function applyMode(id: ViewModeId, persist = true) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.mode = id;
  if (persist) {
    try {
      localStorage.setItem("ngr-view-mode", id);
    } catch {
      /* private mode — ignore */
    }
  }
  window.dispatchEvent(
    new CustomEvent(EVENT_MODE, { detail: { mode: id } })
  );
}

/* restore the persisted mode (no dispatch — first paint) */
export function initMode() {
  if (typeof document === "undefined") return;
  try {
    const saved = localStorage.getItem("ngr-view-mode");
    if (isViewModeId(saved ?? "")) {
      document.documentElement.dataset.mode = saved as ViewModeId;
    }
  } catch {
    /* ignore */
  }
}

/* React hook — returns the active mode id, re-renders on switch */
export function useViewMode(): ViewModeId {
  const [mode, setMode] = useState<ViewModeId>(() => currentMode());
  useEffect(() => {
    const h = (e: Event) => {
      const m = (e as CustomEvent<{ mode: ViewModeId }>).detail?.mode;
      if (m) setMode(m);
    };
    window.addEventListener(EVENT_MODE, h);
    return () => window.removeEventListener(EVENT_MODE, h);
  }, []);
  return mode;
}

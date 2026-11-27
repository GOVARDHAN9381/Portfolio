"use client";

import { useIsMobile } from "@/hooks/use-cinema";

/* ════════════════════════════════════════════════════════════════════
   CURVED MONITOR / COCKPIT FRAME — the whole site plays inside this
   bezel: layered dark rings + a thin glowing screen edge + curved
   sheen + corner brackets. Purely decorative, drops on mobile.
   ════════════════════════════════════════════════════════════════════ */
export default function MonitorFrame() {
  const mobile = useIsMobile();
  if (mobile) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[65] hidden lg:block"
    >
      {/* physical bezel — layered rings squeeze the picture inward */}
      <div className="monitor-bezel absolute inset-[10px] rounded-[38px]" />

      {/* glowing inner screen edge */}
      <div className="absolute inset-[22px] rounded-[26px] border border-cyan-300/25 shadow-[inset_0_0_70px_rgb(var(--neon-rgb)/0.07),0_0_28px_rgb(var(--neon-rgb)/0.12)]" />

      {/* curved-glass sheen */}
      <div className="monitor-sheen absolute inset-[22px] rounded-[26px]" />

      {/* corner brackets */}
      <span className="absolute left-[38px] top-[38px] h-6 w-6 border-l-2 border-t-2 border-cyan-300/60" />
      <span className="absolute right-[38px] top-[38px] h-6 w-6 border-r-2 border-t-2 border-cyan-300/60" />
      <span className="absolute bottom-[38px] left-[38px] h-6 w-6 border-b-2 border-l-2 border-cyan-300/60" />
      <span className="absolute bottom-[38px] right-[38px] h-6 w-6 border-b-2 border-r-2 border-cyan-300/60" />

      {/* cockpit chrome — tiny status readouts living on the bezel */}
      <span className="absolute bottom-[15px] left-[110px] font-mono text-[8px] tracking-[0.3em] text-cyan-200/45">
        GRD-OS · CINEMA MODE
      </span>
      <span className="absolute bottom-[15px] right-[110px] flex items-center gap-2 font-mono text-[8px] tracking-[0.3em] text-cyan-200/45">
        <span className="rec-dot inline-block h-1.5 w-1.5 rounded-full bg-cyan-300/80" />
        REC
      </span>
    </div>
  );
}

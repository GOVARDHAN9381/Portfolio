"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/use-cinema";

/* ════════════════════════════════════════════════════════════════════
   NEON GRID — animated perspective-grid fallback used by every scene
   until the real footage lands in /public/videos/. One lightweight
   2D canvas per scene; rAF pauses when the scene is offscreen or the
   tab is hidden; renders a single static frame under reduced motion.
   ════════════════════════════════════════════════════════════════════ */
export default function NeonGrid({
  className = "",
  speed = 1,
}: {
  className?: string;
  speed?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let inView = true;
    let visible = !document.hidden;

    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);

      // deep-space wash
      const wash = ctx.createLinearGradient(0, 0, 0, h);
      wash.addColorStop(0, "rgba(3,6,14,0.9)");
      wash.addColorStop(0.55, "rgba(4,10,20,0.78)");
      wash.addColorStop(1, "rgba(2,4,10,0.92)");
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, w, h);

      const horizon = h * 0.52;
      const cx = w * 0.5;

      // horizon glow
      const glow = ctx.createLinearGradient(0, horizon - 30, 0, horizon + 30);
      glow.addColorStop(0, "rgba(34,211,238,0)");
      glow.addColorStop(0.5, "rgba(34,211,238,0.22)");
      glow.addColorStop(1, "rgba(34,211,238,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, horizon - 30, w, 60);
      ctx.strokeStyle = "rgba(103,232,249,0.5)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, horizon);
      ctx.lineTo(w, horizon);
      ctx.stroke();

      // vertical rays converging on the vanishing point
      const rays = 22;
      for (let i = -rays; i <= rays; i++) {
        const spread = (i / rays) * (w * 0.85);
        ctx.strokeStyle = `rgba(34,211,238,${0.05 + (Math.abs(i) % 3 === 0 ? 0.06 : 0)})`;
        ctx.beginPath();
        ctx.moveTo(cx + spread * 0.06, horizon);
        ctx.lineTo(cx + spread, h);
        ctx.stroke();
      }

      // horizontal lines rushing toward the viewer
      const rows = 14;
      const time = (t / 1000) * 0.36 * speed;
      for (let i = 0; i < rows; i++) {
        const f = (time + i / rows) % 1;
        const y = horizon + (h - horizon) * Math.pow(f, 2.6);
        const a = Math.pow(f, 1.4) * 0.3;
        ctx.strokeStyle = `rgba(34,211,238,${a.toFixed(3)})`;
        ctx.lineWidth = f > 0.92 ? 1.6 : 1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // sparse rising motes
      ctx.fillStyle = "rgba(165,243,252,0.5)";
      for (let i = 0; i < 26; i++) {
        const seed = i * 137.51;
        const x = ((Math.sin(seed) * 0.5 + 0.5) * w + Math.sin(t / 4000 + i) * 18) % w;
        const y = (h - (((time * (40 + (i % 5) * 26) + seed * 13) % (h * 1.1)))) % h;
        const r = 0.7 + (i % 3) * 0.5;
        ctx.globalAlpha = 0.16 + 0.14 * Math.sin(t / 700 + i);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const reducedMotion = reduced;
    if (reducedMotion) {
      draw(0); // single static frame
      return () => ro.disconnect();
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!inView || !visible) return;
      draw(now);
    };
    raf = requestAnimationFrame(loop);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
      },
      { rootMargin: "100px" }
    );
    io.observe(canvas);
    const onVis = () => {
      visible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [reduced, speed]);

  return <canvas ref={ref} aria-hidden="true" className={`h-full w-full ${className}`} />;
}

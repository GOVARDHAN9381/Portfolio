"use client";

import { useEffect, useRef } from "react";
import { setupGsap } from "@/lib/gsap-setup";

/* thin cyan scroll-progress bar pinned to the very top of the screen */
export default function ProgressBar() {
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const { gsap } = setupGsap();
    const el = fillRef.current;
    if (!el) return;
    const tween = gsap.fromTo(
      el,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: 0.3, invalidateOnRefresh: true },
      }
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[2px] bg-cyan-300/10"
    >
      <div ref={fillRef} className="progress-fill h-full w-full origin-left" />
    </div>
  );
}

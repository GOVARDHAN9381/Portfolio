"use client";

import { useEffect, useRef, useState } from "react";
import { setupGsap } from "@/lib/gsap-setup";
import { useReducedMotion, useIsMobile } from "@/hooks/use-cinema";
import NeonGrid from "./neon-grid";

/* ════════════════════════════════════════════════════════════════════
   SCENE VIDEO — the background film of a section.

   Desktop (fine pointer, motion allowed):
     ScrollTrigger drives video.currentTime from the section's scroll
     progress — scrolling literally plays the film. Videos below the
     fold are lazy: preload="none" + an IntersectionObserver that only
     starts buffering within ~600px.

   Mobile / touch / prefers-reduced-motion:
     scrub is swapped for a muted autoplaying loop.

   Missing footage (no /public/videos/*.mp4 yet):
     onError swaps in the animated NeonGrid canvas so every scene
     works right now — drop the real clips in later, zero code change.

   Place as the FIRST child of a <section>.
   ════════════════════════════════════════════════════════════════════ */
export default function SceneVideo({
  src,
  poster,
  eager = false,
  speed = 1,
}: {
  src: string;
  poster?: string;
  /** true = above the fold → buffer immediately (preload=auto) */
  eager?: boolean;
  /** scrub pace multiplier for the fallback grid drift */
  speed?: number;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const reduced = useReducedMotion();
  const mobile = useIsMobile();

  useEffect(() => {
    const video = videoRef.current;
    if (!video || failed) return;

    // React does not render the muted attribute — set it imperatively
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    if (reduced || mobile) {
      // autoplay loop fallback — no scrub
      video.loop = true;
      if (!eager) {
        const io = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              video.load();
              video.play().catch(() => {});
              io.disconnect();
            }
          },
          { rootMargin: "300px" }
        );
        io.observe(video);
        return () => io.disconnect();
      }
      video.play().catch(() => {});
      return;
    }

    /* ── desktop scrub mode ─────────────────────────────────────── */
    const { ScrollTrigger } = setupGsap();
    video.loop = false;

    let st: ScrollTrigger | undefined;
    let io: IntersectionObserver | undefined;
    let duration = 0;
    let raf = 0;
    let pendingProgress = -1;

    const applyTime = () => {
      raf = 0;
      if (!duration || pendingProgress < 0) return;
      try {
        video.currentTime = Math.max(
          0,
          Math.min(duration - 0.05, duration * pendingProgress)
        );
      } catch {
        /* seek before data — safe to ignore */
      }
    };

    const onMeta = () => {
      duration = Number.isFinite(video.duration) ? video.duration : 0;
      if (!duration) return;
      const section = video.closest("section");
      if (!section) return;
      st = ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          pendingProgress = self.progress;
          if (!raf) raf = requestAnimationFrame(applyTime);
        },
      });
    };

    video.addEventListener("loadedmetadata", onMeta, { once: true });

    if (eager) {
      video.load();
    } else {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            video.load(); // starts metadata + buffering for scrubbing
            io?.disconnect();
          }
        },
        { rootMargin: "600px 0px" }
      );
      io.observe(video);
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      video.removeEventListener("loadedmetadata", onMeta);
      st?.kill();
      io?.disconnect();
      video.pause();
    };
  }, [reduced, mobile, failed, eager, src]);

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      {failed ? (
        <NeonGrid speed={speed} className="absolute inset-0" />
      ) : (
        <video
          ref={videoRef}
          className="scene-video absolute inset-0"
          src={src}
          poster={poster}
          preload={eager ? "auto" : "none"}
          muted
          playsInline
          disableRemotePlayback
          onError={() => setFailed(true)}
        />
      )}
      {/* legibility shade + faint cyan cast */}
      <div className="scene-shade absolute inset-0" />
    </div>
  );
}

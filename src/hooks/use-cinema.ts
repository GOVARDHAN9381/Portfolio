"use client";

import { useEffect, useState } from "react";

function useMediaQuery(query: string, initial = false) {
  const [matches, setMatches] = useState(initial);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return matches;
}

/** user asked the OS for less motion — glitch + scrub effects must yield */
export const useReducedMotion = () =>
  useMediaQuery("(prefers-reduced-motion: reduce)");

/** phones / tablets / touch devices — drop the monitor frame,
    stack content and swap scroll-scrubbed video for autoplay loops */
export const useIsMobile = () =>
  useMediaQuery("(max-width: 767px), (pointer: coarse)");

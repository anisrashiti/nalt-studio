"use client";

import type Lenis from "lenis";
import { useEffect } from "react";
import { loadGsap, whenIdle } from "@/lib/motion";

/** Desktop only: a fine pointer that can hover, and motion allowed. */
const QUERY =
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/**
 * Lenis smooth scroll. Never loaded on touch devices or under reduced
 * motion; those keep native scrolling.
 */
export function SmoothScroll() {
  useEffect(() => {
    const media = window.matchMedia(QUERY);
    let lenis: Lenis | null = null;
    let cancelled = false;
    let stop = () => {};

    const start = async () => {
      if (lenis || !media.matches) return;
      const [{ default: LenisClass }, { gsap, ScrollTrigger }] = await Promise.all([
        import("lenis"),
        loadGsap(),
      ]);
      if (cancelled || lenis || !media.matches) return;

      const instance = new LenisClass({ anchors: true, autoRaf: false });
      const tick = (time: number) => instance.raf(time * 1000);
      instance.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      lenis = instance;
      stop = () => {
        gsap.ticker.remove(tick);
        instance.destroy();
        lenis = null;
        stop = () => {};
      };
    };

    const sync = () => {
      if (media.matches) void start();
      else stop();
    };

    const cancelIdle = whenIdle(sync);
    media.addEventListener("change", sync);

    return () => {
      cancelled = true;
      cancelIdle();
      media.removeEventListener("change", sync);
      stop();
    };
  }, []);

  return null;
}

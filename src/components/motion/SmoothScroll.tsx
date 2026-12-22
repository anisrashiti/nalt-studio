"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, motionAllowed, ScrollTrigger } from "./gsap";

/** Eased wheel scrolling with a mouse. Touch keeps the phone's own scrolling. */
export function SmoothScroll() {
  useEffect(() => {
    if (!motionAllowed() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const lenis = new Lenis({ anchors: true, lerp: 0.11 });
    const frame = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(frame);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(frame);
      lenis.destroy();
    };
  }, []);
  return null;
}

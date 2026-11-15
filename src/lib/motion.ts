/** Motion is only ever added inside this media query. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

let gsapModule: Promise<typeof import("./gsap")> | undefined;

/** Loads GSAP (with ScrollTrigger and SplitText) on demand, once. */
export function loadGsap() {
  gsapModule ??= import("./gsap");
  return gsapModule;
}

/** Runs `fn` when the browser is idle; returns a cancel function. */
export function whenIdle(fn: () => void, timeout = 1500) {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(fn, { timeout });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(fn, 200);
  return () => window.clearTimeout(id);
}

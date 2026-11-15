"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const ChevronCanvas = dynamic(() => import("./ChevronCanvas"), { ssr: false });

/** Desktop, fine pointer, motion allowed. Everything else keeps the static image. */
const QUERY =
  "(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Loads the 3D chevron only after the page has loaded and the browser is
 * idle, so first paint and LCP never wait on it.
 */
export function HeroChevron() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(QUERY);
    let idleId: number | undefined;
    let timeoutId: number | undefined;

    const cancel = () => {
      if (idleId !== undefined) window.cancelIdleCallback?.(idleId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      idleId = timeoutId = undefined;
    };

    const schedule = () => {
      cancel();
      if (!media.matches) {
        setEnabled(false);
        return;
      }
      const start = () => {
        if (media.matches && hasWebGL()) setEnabled(true);
      };
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(start, { timeout: 2500 });
      } else {
        timeoutId = window.setTimeout(start, 800);
      }
    };

    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    media.addEventListener("change", schedule);

    return () => {
      cancel();
      window.removeEventListener("load", schedule);
      media.removeEventListener("change", schedule);
    };
  }, []);

  return enabled ? <ChevronCanvas /> : null;
}

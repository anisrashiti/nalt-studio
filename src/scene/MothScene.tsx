"use client";

import { useEffect, useRef } from "react";
import { gsap, motionAllowed } from "@/components/motion/gsap";
import type { Stage } from "./stage";
import { createState, createTimeline } from "./timeline";

const MODEL = "/models/moth.glb";
const CELLS = { large: [6, 10], small: [5, 9] } as const;

/** This many slow frames out of the last hundred ask for fewer characters. */
const SLOW = { frame: 1 / 40, limit: 60 };

/** Resolves once the page has painted and the browser has nothing urgent to do. */
const afterPaint = () =>
  new Promise<void>((resolve) => {
    const idle = () =>
      "requestIdleCallback" in window ? requestIdleCallback(() => resolve(), { timeout: 1500 }) : setTimeout(resolve, 200);
    if (document.readyState === "complete") idle();
    else addEventListener("load", idle, { once: true });
  });

/** False without WebGL, and when the browser would draw it without a graphics card. */
const webglIsFast = () =>
  Boolean(document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true }));

/**
 * The fixed canvas behind the page. It loads after the text has painted, draws
 * only while the moth is on screen, and leaves the page complete if it fails.
 */
export function MothScene() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !motionAllowed()) return;

    const root = document.documentElement;
    const state = createState();
    let stage: Stage | undefined;
    let gone = false;
    let request = 0;
    let last = 0;
    let detail = 1;
    let slow = 0;

    const fit = (to: Stage) => {
      const { clientWidth: width, clientHeight: height } = canvas;
      const [w, h] = width < 768 ? CELLS.small : CELLS.large;
      to.setSize({
        width,
        height,
        pixelRatio: Math.min(devicePixelRatio, 2),
        cell: [w / detail, h / detail],
      });
    };

    const resize = () => {
      if (!stage) return;
      fit(stage);
      // Resizing empties the canvas, so fill it again before the browser paints.
      if (state.shot.visible > 0) stage.render(state, 0);
    };

    const frame = (now: number) => {
      const seen = state.shot.visible > 0 && !document.hidden;
      canvas.style.visibility = seen ? "" : "hidden";
      request = seen ? requestAnimationFrame(frame) : 0;
      if (!seen) {
        last = 0;
        return;
      }
      const delta = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      slow = slow * 0.99 + (delta > SLOW.frame ? 1 : 0);
      if (slow > SLOW.limit && detail > 0.7) {
        detail -= 0.15;
        slow = 0;
        resize();
      }
      stage?.render(state, delta);
    };

    const wake = () => {
      if (stage && !request && !document.hidden && state.shot.visible > 0) {
        stage.reset();
        request = requestAnimationFrame(frame);
      }
    };

    const timeline = createTimeline(state, wake);
    const fail = () => {
      root.dataset.still = "";
      // The text goes back to its plain layout, so its fades start over.
      gsap.matchMediaRefresh();
    };

    (async () => {
      try {
        if (!webglIsFast()) return fail();
        await afterPaint();
        const { createStage } = await import("./stage");
        if (gone) return;
        const style = getComputedStyle(root);
        const token = (name: string) => style.getPropertyValue(name).trim();
        const fontFamily = token("--font-jetbrains-mono");
        await document.fonts.load(`500 12px ${fontFamily}`);
        const created = await createStage({
          canvas,
          model: MODEL,
          fontFamily,
          colours: {
            background: token("--color-background"),
            ink: token("--color-text"),
            signal: token("--color-signal"),
          },
        });
        if (gone) return created.dispose();
        fit(created);
        await created.prepare(state);
        if (gone) return created.dispose();
        stage = created;
        resize();
        wake();
        canvas.style.opacity = "1";
      } catch (error) {
        console.warn("The moth could not load, showing the still image.", error);
        fail();
      }
    })();

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", wake);
    canvas.addEventListener("webglcontextlost", fail);

    return () => {
      gone = true;
      cancelAnimationFrame(request);
      observer.disconnect();
      document.removeEventListener("visibilitychange", wake);
      canvas.removeEventListener("webglcontextlost", fail);
      timeline.dispose();
      stage?.dispose();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="moth-canvas pointer-events-none fixed inset-0 h-lvh w-full opacity-0 transition-opacity duration-[1400ms] ease-out"
    />
  );
}

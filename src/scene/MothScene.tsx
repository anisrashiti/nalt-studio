"use client";

import { useEffect, useRef } from "react";
import { gsap, motionAllowed } from "@/components/motion/gsap";
import type { Look, Page, Player } from "./player";
import { createState, createTimeline } from "./timeline";
import { webglIsFast } from "./webgl";
import { createWorkerPlayer } from "./workerPlayer";

const MODEL = "/models/moth.glb";

/** Resolves once the page has painted and the browser has nothing urgent to do. */
const afterPaint = () =>
  new Promise<void>((resolve) => {
    const idle = () =>
      "requestIdleCallback" in window ? requestIdleCallback(() => resolve(), { timeout: 1500 }) : setTimeout(resolve, 200);
    if (document.readyState === "complete") idle();
    else addEventListener("load", idle, { once: true });
  });

function readLook(): Look {
  const style = getComputedStyle(document.documentElement);
  const token = (name: string) => style.getPropertyValue(name).trim();
  return {
    model: new URL(MODEL, location.href).href,
    fontFamily: token("--font-jetbrains-mono"),
    colours: {
      background: token("--color-background"),
      ink: token("--color-text"),
      signal: token("--color-signal"),
    },
  };
}

/** For browsers without WebGL in workers. Null when it would be too slow here too. */
async function createPagePlayer(canvas: HTMLCanvasElement, look: Look, page: () => Page, onLost: () => void) {
  if (!webglIsFast(document.createElement("canvas"))) return null;
  const { createPlayer } = await import("./player");
  await document.fonts.load(`500 12px ${look.fontFamily}`);
  return createPlayer(canvas, look, page(), onLost);
}

/**
 * The fixed canvas behind the page. It loads after the text has painted, and
 * leaves the page complete if it fails.
 */
export function MothScene() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = ref.current;
    if (!frame || !motionAllowed()) return;

    const state = createState();
    let timeline: ReturnType<typeof createTimeline> | undefined;
    let player: Player | undefined;
    let gone = false;

    // Made here, because a canvas can be handed to a worker only once.
    const canvas = document.createElement("canvas");
    canvas.className = "block h-full w-full";
    frame.append(canvas);

    const page = (): Page => ({
      state,
      width: frame.clientWidth,
      height: frame.clientHeight,
      pixelRatio: Math.min(devicePixelRatio, 2),
      hidden: document.hidden,
    });

    const update = () => {
      frame.style.visibility = state.shot.visible > 0 ? "" : "hidden";
      player?.update(page());
    };

    const fail = () => {
      document.documentElement.dataset.still = "";
      // The text goes back to its plain layout, so its fades start over.
      gsap.matchMediaRefresh();
    };

    (async () => {
      try {
        await afterPaint();
        if (gone) return;
        timeline = createTimeline(state, frame, update);
        const look = readLook();
        const created =
          (await createWorkerPlayer(canvas, look, page, fail)) ?? (await createPagePlayer(canvas, look, page, fail));
        if (gone) return created?.dispose();
        if (!created) return fail();
        player = created;
        update();
        frame.style.opacity = "1";
      } catch (error) {
        console.warn("The moth could not load, showing the still image.", error);
        fail();
      }
    })();

    const observer = new ResizeObserver(update);
    observer.observe(frame);
    document.addEventListener("visibilitychange", update);

    return () => {
      gone = true;
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      timeline?.dispose();
      player?.dispose();
      canvas.remove();
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="moth-canvas pointer-events-none fixed inset-0 h-lvh w-full opacity-0 transition-opacity duration-[1400ms] ease-out"
    />
  );
}

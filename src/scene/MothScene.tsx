"use client";

import { useEffect, useRef } from "react";
import { gsap, motionAllowed } from "@/components/motion/gsap";
import { fetchModel } from "./model";
import type { Look, Page, Player } from "./player";
import { createState, createTimeline } from "./timeline";
import { webglIsFast } from "./webgl";
import { createWorkerPlayer } from "./workerPlayer";

/** How long the scene waits for the still picture, in milliseconds. */
const PATIENCE = 3000;

/** Resolves once the still picture of the opening is painted, so the scene never competes with it. */
const afterStill = () =>
  new Promise<void>((resolve) => {
    // A tab in the background paints nothing, so the limit always runs.
    setTimeout(resolve, PATIENCE);
    const picture = document.querySelector<HTMLImageElement>(".moth-opening img");
    const painted = () => requestAnimationFrame(() => setTimeout(resolve));
    if (!picture || picture.complete) return painted();
    picture.addEventListener("load", painted, { once: true });
    picture.addEventListener("error", painted, { once: true });
  });

function readLook(): Look {
  const style = getComputedStyle(document.documentElement);
  const token = (name: string) => style.getPropertyValue(name).trim();
  return {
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
  return createPlayer(canvas, look, fetchModel(), page(), onLost);
}

/**
 * The fixed canvas behind the page. It loads behind the still picture of the
 * opening, which goes once the canvas shows the same, and stays if it fails.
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

    const { dataset } = document.documentElement;
    const fail = () => {
      delete dataset.live;
      dataset.still = "";
      // The text goes back to its plain layout, so its fades start over.
      gsap.matchMediaRefresh();
    };

    (async () => {
      try {
        await afterStill();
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
        dataset.live = "";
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
      delete dataset.live;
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
      className="moth-canvas pointer-events-none fixed inset-0 h-lvh w-full opacity-0 transition-opacity duration-300 ease-out"
    />
  );
}

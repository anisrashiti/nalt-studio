"use client";

import { useEffect, useRef } from "react";
import type { Shot } from "@/scene/state";
import { createState } from "@/scene/timeline";

const BASE: Shot = { ...createState().shot, panX: 0, panY: 0 };

/** Temporary page: one still frame, set from the address bar. */
export function Lab() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let gone = false;
    (async () => {
      const query = new URLSearchParams(location.search);
      const shot = { ...BASE };
      for (const key of Object.keys(shot) as (keyof Shot)[]) if (query.has(key)) shot[key] = Number(query.get(key));
      const { createStage } = await import("@/scene/stage");
      const style = getComputedStyle(document.documentElement);
      const fontFamily = style.getPropertyValue("--font-jetbrains-mono") || "monospace";
      await document.fonts.load(`500 12px ${fontFamily}`);
      const stage = await createStage({
        canvas: ref.current!, model: "/models/moth.glb", fontFamily,
        colours: { background: "#0b0a09", ink: "#efece5", signal: "#ff4d00" },
      });
      if (gone) return stage.dispose();
      stage.setSize({
        width: innerWidth, height: innerHeight, pixelRatio: devicePixelRatio,
        cell: [Number(query.get("cw") ?? 7), Number(query.get("ch") ?? 11)],
      });
      stage.render({ shot, aspect: 0, target: null, quiet: [] }, 0);
      document.documentElement.dataset.ready = "";
    })();
    return () => { gone = true; };
  }, []);
  return <canvas ref={ref} style={{ position: "fixed", inset: 0, width: "100%", height: "100%" }} />;
}

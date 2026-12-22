"use client";

import { useEffect, useRef } from "react";
import type { Shot } from "@/scene/state";

const BASE: Shot = {
  camX: 0, camY: 3.4, camZ: 0.01, lookX: 0, lookY: 0, lookZ: 0, fov: 35, panX: 0, panY: 0,
  mothX: 0, mothY: 0, mothZ: 0, pitch: 0, yaw: 0, roll: 0, fold: 0, beat: 0, light: 1, place: 1,
};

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
      stage.render({ shot, visible: 1, land: 0, target: null, quiet: [] }, 0.016,
        { time: 30, wings: Number(query.get("clock") ?? 0), lift: Number(query.get("lift") ?? 0), twitch: 0 });
      document.documentElement.dataset.ready = "";
    })();
    return () => { gone = true; };
  }, []);
  return <canvas ref={ref} style={{ position: "fixed", inset: 0, width: "100%", height: "100%" }} />;
}

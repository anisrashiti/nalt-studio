"use client";

import { useEffect } from "react";
import { gsap, inTurn, motionAllowed, ScrollTrigger } from "./gsap";

/** How far into the screen, in pixels, a row is fully lit. The same as at the top edge, see LeaveAtTop. */
const FADE = 66;

/**
 * Fades each [data-arrive] in as it enters at the foot of the screen, the mirror
 * of LeaveAtTop. It is never on the element that leaves, so the two cannot
 * fight. The place is read from the screen itself on every scroll, because a
 * phone changes the height of the screen when it shows or hides its bars.
 */
export function ArriveAtFoot() {
  useEffect(() => {
    if (!motionAllowed()) return;
    return inTurn(() => {
      const rows = gsap.utils.toArray<HTMLElement>("[data-arrive]");
      const light = () => {
        const inside = rows.map((row) => innerHeight - row.getBoundingClientRect().top);
        rows.forEach((row, i) => (row.style.opacity = String(gsap.utils.clamp(0, 1, inside[i] / FADE))));
      };
      light();
      const trigger = ScrollTrigger.create({ start: 0, end: "max", onUpdate: light, onRefresh: light });
      window.addEventListener("resize", light);
      return () => {
        window.removeEventListener("resize", light);
        trigger.kill();
        for (const row of rows) row.style.opacity = "";
      };
    });
  }, []);
  return null;
}

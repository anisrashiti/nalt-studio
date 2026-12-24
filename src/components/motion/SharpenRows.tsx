"use client";

import { useEffect, useRef } from "react";
import { gsap, inTurn, motionAllowed } from "./gsap";

/** Drives --sharp from 0 to 1 on each [data-sharpen] as it scrolls in. */
export function SharpenRows({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current || !motionAllowed()) return;
    return inTurn(() => {
      const context = gsap.context(() => {
        for (const name of gsap.utils.toArray<HTMLElement>("[data-sharpen]")) {
          gsap.fromTo(
            name,
            { "--sharp": 0 },
            { "--sharp": 1, ease: "none", scrollTrigger: { trigger: name, start: "top 98%", end: "top 58%", scrub: true } },
          );
        }
      }, ref);
      return () => context.revert();
    });
  }, []);

  return <div ref={ref}>{children}</div>;
}

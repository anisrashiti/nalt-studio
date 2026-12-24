"use client";

import { useEffect, useRef } from "react";
import { gsap, inTurn, motionAllowed } from "./gsap";

/** Fades its text in once, the first time it is on screen. Plain text without a script. */
export function FadeIn({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!motionAllowed()) return;
    return inTurn(() => {
      const tween = gsap.from(ref.current, {
        opacity: 0,
        duration: 1.4,
        ease: "power1.out",
        scrollTrigger: { trigger: ref.current, start: "top 75%", once: true },
      });
      return () => {
        tween.scrollTrigger?.kill();
        tween.revert();
      };
    });
  }, []);

  return <span ref={ref}>{children}</span>;
}

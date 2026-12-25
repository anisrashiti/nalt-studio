"use client";

import { useEffect, useRef } from "react";
import { gsap, inTurn, motionAllowed } from "./gsap";

/**
 * Fades everything marked [data-fade] in once and together, the first time the
 * first of them is on screen. Plain text without a script.
 */
export function FadeIn({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!motionAllowed()) return;
    return inTurn(() => {
      const parts = gsap.utils.toArray<HTMLElement>("[data-fade]", ref.current);
      const tween = gsap.from(parts, {
        opacity: 0,
        duration: 1.4,
        ease: "power1.out",
        scrollTrigger: { trigger: parts[0], start: "top 75%", once: true },
      });
      return () => {
        tween.scrollTrigger?.kill();
        tween.revert();
      };
    });
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { gsap, inTurn, motionAllowed } from "./gsap";

/**
 * Fades everything marked [data-fade] in once and together, the first time the
 * first of them is on screen, or at once when the keyboard gets there sooner.
 * Plain text without a script.
 */
export function FadeIn({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const group = ref.current;
    if (!group || !motionAllowed()) return;
    return inTurn(() => {
      const parts = gsap.utils.toArray<HTMLElement>("[data-fade]", group);
      const tween = gsap.from(parts, {
        opacity: 0,
        duration: 1.4,
        ease: "power1.out",
        scrollTrigger: { trigger: parts[0], start: "top 75%", once: true },
      });
      const show = () => tween.progress(1);
      group.addEventListener("focusin", show, { once: true });
      return () => {
        group.removeEventListener("focusin", show);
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

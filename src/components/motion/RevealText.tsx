"use client";

import { SplitText } from "gsap/SplitText";
import { useEffect, useRef } from "react";
import { gsap, inTurn, motionAllowed } from "./gsap";

gsap.registerPlugin(SplitText);

/**
 * Lights its paragraphs line by line while `section` scrolls. The text is
 * ordinary HTML, fully visible without a script or with less motion.
 */
export function RevealText({ section, className, children }: { section: string; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !motionAllowed()) return;
    return inTurn(() => {
      const context = gsap.context(() => {
        SplitText.create(element.children, {
          type: "lines",
          aria: "none",
          autoSplit: true,
          onSplit: ({ lines }) =>
            gsap.fromTo(
              lines,
              { opacity: 0 },
              {
                opacity: 1,
                ease: "none",
                duration: 1,
                stagger: 0.7,
                scrollTrigger: { trigger: section, start: "top 65%", end: "bottom 155%", scrub: true },
              },
            ),
        });
      });
      return () => context.revert();
    });
  }, [section]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

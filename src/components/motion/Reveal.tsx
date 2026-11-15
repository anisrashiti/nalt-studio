"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import { loadGsap, MOTION_OK, whenIdle } from "@/lib/motion";

type RevealProps = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  id?: string;
  /** Split into lines and stagger them (for paragraphs). */
  lines?: boolean;
  delay?: number;
};

/** The reveal starts when the element's top passes 88% of the viewport. */
const START = 0.88;

/**
 * Fades and rises its content in once, when it enters the viewport.
 *
 * Content is visible in the server HTML. GSAP is loaded after first paint,
 * and only then, and only when motion is allowed, is the hidden start state
 * applied. Anything already on screen by that point is left alone, so
 * nothing ever flashes. Opacity is used on its own (never visibility), so
 * links and buttons inside stay reachable by Tab.
 */
export function Reveal({
  as: Tag = "div",
  children,
  className,
  id,
  lines = false,
  delay = 0,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia(MOTION_OK).matches) return;

    let cancelled = false;
    let revert: (() => void) | undefined;

    const cancelIdle = whenIdle(async () => {
      const { gsap, SplitText } = await loadGsap();
      // Give each Reveal its own task so start-up never forms one long task.
      await new Promise((resolve) => window.setTimeout(resolve));
      if (cancelled) return;
      if (el.getBoundingClientRect().top < window.innerHeight * START) return;

      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const scrollTrigger = {
          trigger: el,
          start: `top ${START * 100}%`,
          once: true,
        };

        if (!lines) {
          gsap.from(el, {
            opacity: 0,
            y: 24,
            duration: 0.9,
            delay,
            ease: "power3.out",
            scrollTrigger,
          });
          return;
        }

        let played = false;
        const split = SplitText.create(el, {
          type: "lines",
          aria: "none",
          autoSplit: true,
          onSplit: (self) => {
            // Re-splits (font load, resize) after the reveal must not replay it.
            if (played) return;
            return gsap.from(self.lines, {
              opacity: 0,
              y: 20,
              duration: 0.9,
              delay,
              stagger: 0.09,
              ease: "power3.out",
              scrollTrigger,
              onComplete: () => {
                played = true;
              },
            });
          },
        });
        return () => split.revert();
      });
      revert = () => mm.revert();
    });

    return () => {
      cancelled = true;
      cancelIdle();
      revert?.();
    };
  }, [lines, delay]);

  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
}

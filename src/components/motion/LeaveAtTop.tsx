"use client";

import { useEffect } from "react";
import { gsap, motionAllowed } from "./gsap";

/**
 * Fades every [data-leave] element out just before it would slide under the
 * menu, so both stay readable without a bar behind the menu. For text in a
 * sticky stage, data-leave names the section whose end releases it.
 */
export function LeaveAtTop() {
  useEffect(() => {
    if (!motionAllowed()) return;
    const context = gsap.context(() => {
      for (const element of gsap.utils.toArray<HTMLElement>("[data-leave]")) {
        const section = element.dataset.leave?.startsWith("#") && element.dataset.leave;
        const at = (y: number) =>
          section ? `bottom ${element.offsetParent!.clientHeight - element.offsetTop + y}px` : `top ${y}px`;
        gsap.fromTo(
          element,
          { opacity: 1 },
          {
            opacity: 0,
            ease: "none",
            immediateRender: false,
            scrollTrigger: { trigger: section || element, start: () => at(150), end: () => at(76), scrub: true },
          },
        );
      }
    });
    return () => context.revert();
  }, []);
  return null;
}

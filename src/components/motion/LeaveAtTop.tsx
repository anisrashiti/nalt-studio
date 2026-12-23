"use client";

import { useEffect } from "react";
import { gsap, motionAllowed } from "./gsap";

/**
 * Fades text out as it leaves, so it never slides under the menu and both stay
 * readable without a bar behind the menu.
 *
 * [data-leave] fades just before it reaches the menu. For text in a sticky
 * stage, its value names the section whose end releases it. "early" is for the
 * opening, which clears the way for the moth to take off. [data-leave-below-lg]
 * limits it to screens with the logo and Menu across the top.
 *
 * [data-release] is for upright screens, where the moth flies above the text.
 * It fades as soon as its sticky hold ends, so it does not cross the moth.
 */
export function LeaveAtTop() {
  useEffect(() => {
    if (!motionAllowed()) return;
    const fade = (element: HTMLElement, trigger: Element | string, start: () => string, end: () => string) =>
      gsap.fromTo(
        element,
        { opacity: 1 },
        { opacity: 0, ease: "none", immediateRender: false, scrollTrigger: { trigger, start, end, scrub: true } },
      );

    const media = gsap.matchMedia();
    const screens = { beside: "(orientation: landscape)", stacked: "(orientation: portrait)", small: "(width < 64rem)" };
    media.add(screens, ({ conditions }) => {
      // With the still picture there is no moth to make room for, so nothing sticks.
      const still = "still" in document.documentElement.dataset;
      const stacked = conditions!.stacked && !still;
      for (const element of gsap.utils.toArray<HTMLElement>("[data-leave]")) {
        if (element.dataset.leave === "early" && !still) {
          // Counted from the top of the page: on low screens the text starts high up.
          fade(element, "#top", () => `${innerHeight * 0.04}px top`, () => `${innerHeight * 0.22}px top`);
          continue;
        }
        if ("leaveBelowLg" in element.dataset && !conditions!.small) continue;
        if (stacked && element.closest("[data-release]")) continue;
        const section = element.dataset.leave?.startsWith("#") && element.dataset.leave;
        const at = (y: number) =>
          section ? `bottom ${element.offsetParent!.clientHeight - element.offsetTop + y}px` : `top ${y}px`;
        fade(element, section || element, () => at(150), () => at(76));
      }
      if (!stacked) return;
      for (const element of gsap.utils.toArray<HTMLElement>("[data-release]")) {
        const parent = element.parentElement!;
        // Where the bottom of its parent is when the hold ends.
        const rest = () =>
          (Number.parseFloat(getComputedStyle(element).top) || 0) +
          element.offsetHeight +
          Number.parseFloat(getComputedStyle(parent).paddingBottom);
        fade(element, parent, () => `bottom ${rest()}px`, () => `bottom ${rest() - innerHeight * 0.16}px`);
      }
    });
    return () => media.revert();
  }, []);
  return null;
}

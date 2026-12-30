"use client";

import { useEffect } from "react";
import { gsap, inTurn, motionAllowed } from "./gsap";

/**
 * Fades text out as it leaves, so it never slides under the menu and both stay
 * readable without a bar behind the menu.
 *
 * [data-leave] fades just before it reaches the menu. For text in a sticky
 * stage, its value names the section whose end releases it. "early" is for the
 * opening, which clears the way for the moth to take off. "edge" is for Work,
 * which runs out to the corners of large screens and so has to clear the A too.
 * The title of a section, [data-title], starts to fade just above the place
 * where a link to the section leaves it, so there it is still fully lit.
 *
 * [data-aside] is for the corner L and T, which step aside for the same rows.
 *
 * Both also run for visitors who asked for less motion: nothing moves, and
 * without them the rows would cross the letters.
 *
 * [data-release] is for upright screens, where the moth flies above the text.
 * It fades as soon as its sticky hold ends, so it does not cross the moth.
 */
export function LeaveAtTop() {
  useEffect(() => {
    const moving = motionAllowed();
    return inTurn(() => {
      const fade = (
        element: HTMLElement,
        trigger: Element | string,
        start: () => string,
        end: () => string,
        [from, to] = [1, 0],
      ) =>
        gsap.fromTo(
          element,
          { opacity: from },
          { opacity: to, ease: "none", immediateRender: false, scrollTrigger: { trigger, start, end, scrub: true } },
        );

      const land = () => {
        const root = getComputedStyle(document.documentElement);
        return Number.parseFloat(root.getPropertyValue("--spacing-land")) * Number.parseFloat(root.fontSize);
      };

      const media = gsap.matchMedia();
      const screens = { beside: "(orientation: landscape)", stacked: "(orientation: portrait)", large: "(width >= 64rem)" };
      media.add(screens, ({ conditions }) => {
        // With the still picture there is no moth to make room for, so nothing sticks.
        const still = "still" in document.documentElement.dataset;
        const stacked = conditions!.stacked && !still;
        const large = conditions!.large;
        for (const element of gsap.utils.toArray<HTMLElement>("[data-leave]")) {
          const edge = large && element.dataset.leave === "edge";
          if (!moving && !edge) continue;
          if (element.dataset.leave === "early" && !still) {
            // Counted from the top of the page: on low screens the text starts high up.
            fade(element, "#top", () => `${innerHeight * 0.04}px top`, () => `${innerHeight * 0.22}px top`);
            continue;
          }
          if (stacked && element.closest("[data-release]")) continue;
          const section = element.dataset.leave?.startsWith("#") && element.dataset.leave;
          const at = (y: number) =>
            section ? `bottom ${(element.offsetParent?.clientHeight ?? 0) - element.offsetTop + y}px` : `top ${y}px`;
          // A phone held sideways has no 150 pixels to spare, but the text never just disappears.
          const gone = edge ? 84 : 76;
          const from = () => ("title" in element.dataset ? land() - 4 : Math.min(150, innerHeight / 4));
          fade(element, section || element, () => at(Math.max(gone + 20, from())), () => at(gone));
        }
        if (large) {
          // Gone before the title reaches them, back once the last line is above them.
          for (const letter of gsap.utils.toArray<HTMLElement>("[data-aside]")) {
            fade(letter, "#work h2", () => "top bottom+=40px", () => "top bottom-=16px");
            fade(letter, "[data-edge-list]", () => "bottom bottom-=62px", () => "bottom bottom-=82px", [0, 1]);
          }
        }
        if (!moving || !stacked) return;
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
    });
  }, []);
  return null;
}

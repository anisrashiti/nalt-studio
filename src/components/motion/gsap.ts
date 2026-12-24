import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
// Phones resize the page when the address bar hides. That is not a new layout.
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger };

/** False when the visitor asked for less motion, see the script in layout.tsx. */
export const motionAllowed = () => "motion" in document.documentElement.dataset;

/**
 * Starts one effect in a turn of its own and gives back its clean-up. Started
 * together, the effects of the page would hold up a phone for too long.
 */
export function inTurn(start: () => () => void) {
  let stop: (() => void) | undefined;
  const timer = setTimeout(() => (stop = start()));
  return () => {
    clearTimeout(timer);
    stop?.();
  };
}

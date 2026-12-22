import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
// Phones resize the page when the address bar hides. That is not a new layout.
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger };

/** False when the visitor asked for less motion, see the script in layout.tsx. */
export const motionAllowed = () => "motion" in document.documentElement.dataset;

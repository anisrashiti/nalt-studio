import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

/*
 * GSAP and its plugins. Never import this file statically from a component:
 * use loadGsap() from "@/lib/motion" so it stays out of the first-load bundle.
 */
gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

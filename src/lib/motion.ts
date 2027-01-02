import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

/** Everything that moves by itself runs only here. globals.css uses the same query
 *  for sticky heights, so everyone else gets a normal, finished page. */
// Phones get a lower limit, so that a browser bar sliding away never crosses it half-way down the page.
export const MOTION = "(prefers-reduced-motion: no-preference) and (min-height: 540px), (prefers-reduced-motion: no-preference) and (max-width: 599px) and (min-height: 440px)";
export const WIDE = "(min-width: 1000px)";
export const FINE = "(hover: hover) and (pointer: fine)";

export { gsap, ScrollTrigger, SplitText, useGSAP };

"use client";

import { useEffect, useRef } from "react";
import { gsap, MOTION, ScrollTrigger } from "@/lib/motion";
import { MARK_PATH } from "@/lib/mark";

/** Loads the 3D balls after the page is readable. No WebGL, or less motion
 *  requested: the flat gold dot in the wordmark simply stays. */
export function BallPit() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      let stop = () => {};
      let dead = false;
      import("@/lib/pit").then(({ Pit }) => {
        if (dead || !canvas.current) return;
        let pit: InstanceType<typeof Pit>;
        try {
          pit = new Pit(canvas.current, MARK_PATH);
        } catch {
          return;
        }
        const hop = (e: Event) => {
          const { el, power } = (e as CustomEvent).detail;
          pit.hop(el, power);
        };
        const again = () => pit.remeasure();
        window.addEventListener("pit-hop", hop);
        ScrollTrigger.addEventListener("refresh", again);
        gsap.ticker.add(pit.frame);
        document.documentElement.classList.add("pit-on");
        stop = () => {
          window.removeEventListener("pit-hop", hop);
          ScrollTrigger.removeEventListener("refresh", again);
          document.documentElement.classList.remove("pit-on");
          pit.dispose();
        };
      }).catch(() => {});
      return () => { dead = true; stop(); };
    });
    return () => mm.revert();
  }, []);

  return <div className="pit" aria-hidden="true"><canvas ref={canvas} /></div>;
}

"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/motion";

/** Parallax, and the page inside the sample website scrolls along.
 *   anything inside with data-drift moves by that many % of its height while the box crosses the screen. */
export function Drift({ children, className }: { children: React.ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      for (const el of gsap.utils.toArray<HTMLElement>("[data-drift]", box.current!)) {
        const v = Number(el.dataset.drift);
        gsap.fromTo(el, { yPercent: v }, { yPercent: -v, ease: "none", scrollTrigger: { trigger: box.current, start: "top bottom", end: "bottom top", scrub: true } });
      }
      const page = box.current!.querySelector<HTMLElement>("[data-page]");
      if (page) gsap.to(page, { y: () => page.parentElement!.clientHeight - page.offsetHeight, ease: "none", scrollTrigger: { trigger: box.current, start: "top 15%", end: "bottom top", scrub: true, invalidateOnRefresh: true } });
    });
  }, { scope: box });
  return <div ref={box} className={className}>{children}</div>;
}

"use client";

import { useRef } from "react";
import { gsap, MOTION, SplitText, useGSAP } from "@/lib/motion";

/** A heading whose lines come up from behind their own baseline, once. */
export function Rise({ as: Tag = "h2", children, className, id }: { as?: "h1" | "h2" | "p"; children: React.ReactNode; className?: string; id?: string }) {
  const el = useRef<HTMLHeadingElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      const s = SplitText.create(el.current!, {
        type: "lines", mask: "lines", linesClass: "line", autoSplit: true,
        onSplit: (self) => gsap.from(self.lines, { yPercent: 105, duration: 1.15, ease: "expo.out", stagger: 0.09, scrollTrigger: { trigger: el.current, start: "top 84%", once: true } }),
      });
      return () => s.revert();
    });
  }, { scope: el });
  return <Tag ref={el} id={id} className={className}>{children}</Tag>;
}

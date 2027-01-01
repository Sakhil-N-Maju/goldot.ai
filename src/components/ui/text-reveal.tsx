"use client";

// Magic UI "Text Reveal" (magicui.design), MIT licence. Restyled, in the flow of the page, and read out once by screen readers.
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";

export function TextReveal({ children, className = "", id }: { children: string; className?: string; id?: string }) {
  const target = useRef<HTMLHeadingElement>(null);
  const still = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target, offset: ["start 0.85", "end 0.5"] });
  const words = children.split(" ");
  return (
    <h2 ref={target} id={id} className={className}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {words.map((w, i) => <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} still={still}>{w}</Word>)}
      </span>
    </h2>
  );
}

function Word({ children, progress, range, still }: { children: string; progress: MotionValue<number>; range: [number, number]; still: boolean }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return <><motion.span style={{ opacity: still ? 1 : opacity }}>{children}</motion.span>{" "}</>;
}

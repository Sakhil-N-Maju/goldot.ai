"use client";

// The "container scroll" idea from 21st.dev (first made by Aceternity UI), written for this site and toned down:
// the picture leans back a little and settles flat as you start to scroll.
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

export function ContainerScroll({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollY } = useScroll();
  const rotateX = useTransform(scrollY, [0, 420], [still ? 0 : 5, 0]);
  const scale = useTransform(scrollY, [0, 420], [still ? 1 : 0.975, 1]);
  return (
    <div ref={box} className={className} style={{ perspective: "1800px" }}>
      <motion.div className="overflow-clip rounded-[1.25rem]" style={{ rotateX, scale, transformOrigin: "50% 0%" }}>
        {children}
      </motion.div>
    </div>
  );
}

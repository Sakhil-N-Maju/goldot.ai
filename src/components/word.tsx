"use client";

import { gsap } from "@/lib/motion";
import { WORD as w } from "@/lib/wordmark";

const dot = w.glyphs.findIndex((g) => g.ch === ".");
const slot = w.glyphs[dot];
const R = 215;

/** The name as solid letters. The full stop is an empty slot where the big gold ball
 *  comes to live. Touch a letter and it hops, and throws whatever is lying on it. */
export function Word({ className = "" }: { className?: string }) {
  const hop = (el: SVGPathElement, power = 1) => {
    if (gsap.isTweening(el) || !matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    gsap.timeline()
      .to(el, { scaleY: 0.86, scaleX: 1.05, duration: 0.08, ease: "power2.out" })
      .add(() => { window.dispatchEvent(new CustomEvent("pit-hop", { detail: { el, power } })); })
      .to(el, { y: -w.cap * 0.2, scaleY: 1.06, scaleX: 0.98, duration: 0.16, ease: "power2.out" })
      .to(el, { y: 0, scaleY: 1, scaleX: 1, duration: 0.7, ease: "bounce.out" });
  };
  return (
    <svg className={`word ${className}`} viewBox={`0 0 ${w.w} ${w.h}`} data-pit data-cap={w.cap} aria-hidden="true">
      {w.glyphs.map((l, i) => i !== dot && (
        <path key={i} d={l.d} fill="currentColor" data-glyph={`${l.x} ${l.y} ${l.w} ${l.h}`} onPointerEnter={(e) => e.pointerType === "mouse" && hop(e.currentTarget)} onClick={(e) => hop(e.currentTarget, 1.4)} />
      ))}
      <circle data-slot cx={slot.x + slot.w / 2} cy={w.cap - R} r={R} fill="#FEBD14" />
    </svg>
  );
}

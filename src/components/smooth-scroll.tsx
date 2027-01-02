"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/motion";

/** Lenis drives the scroll, GSAP's ticker drives Lenis, so both share one clock. */
export function SmoothScroll() {
  const path = usePathname();
  const scroller = useRef<Lenis | null>(null), first = useRef(true), back = useRef(false);

  // A new page: stop any glide, go to the top (or to the part that was asked for) and measure again.
  // Going back keeps the place the browser remembers.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const lenis = scroller.current, keep = back.current;
    back.current = false;
    const settle = () => {
      lenis?.resize();
      ScrollTrigger.refresh();
      const part = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
      const y = part ? part.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(part).scrollMarginTop) : keep ? scrollY : 0;
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo(0, y);
    };
    const id = requestAnimationFrame(settle);
    return () => cancelAnimationFrame(id);
  }, [path]);
  useEffect(() => {
    const f = () => { back.current = true; };
    window.addEventListener("popstate", f);
    return () => window.removeEventListener("popstate", f);
  }, []);

  useEffect(() => {
    let live = true;
    document.fonts.ready.then(() => live && ScrollTrigger.refresh());
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => { live = false; };
    const lenis = new Lenis({ lerp: 0.1, anchors: { duration: 1.4 }, stopInertiaOnNavigate: true });
    scroller.current = lenis;
    const tick = (t: number) => lenis.raf(t * 1000);
    const hold = (e: Event) => ((e as CustomEvent<boolean>).detail ? lenis.stop() : lenis.start());
    lenis.on("scroll", ScrollTrigger.update);
    const go = (e: Event) => {
      const y = (e as CustomEvent<number>).detail;
      lenis.scrollTo(y, { duration: Math.min(1.8, 0.6 + Math.abs(y - scrollY) / 900) });
    };
    window.addEventListener("hold-scroll", hold);
    window.addEventListener("go-to", go);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      live = false;
      window.removeEventListener("hold-scroll", hold);
      window.removeEventListener("go-to", go);
      gsap.ticker.remove(tick);
      lenis.destroy();
      scroller.current = null;
    };
  }, []);
  return null;
}

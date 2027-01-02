"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";

// the little business card is outside the phone's crop of the picture
const Part = ({ name }: { name: string }) => (
  <picture>
    {name !== "card" && <source media="(max-width: 699px)" srcSet={asset(`img/parts/p-${name}.webp`)} />}
    <img className={`p-${name}`} src={asset(`img/parts/d-${name}.webp`)} alt="" decoding="async" />
  </picture>
);

/**
 * The moving pieces of the hero picture, laid exactly over it: messages ride into the machine, paperwork comes out
 * and lands on the CRM board. It only runs while it is on screen. Positions and timing are in app/hero-parts.css.
 */
export function HeroParts() {
  const box = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting));
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={box} className="hero-parts" data-on={on} aria-hidden="true">
      {["btn", "machine", "new", "quote", "lid", "card"].map((n) => <Part key={n} name={n} />)}
      {[0, 1, 2].map((i) => <i key={i} className={`lamp lamp-${i}`} />)}
      <div className="lane lane-in"><Part name="say1" /><Part name="say2" /></div>
      <div className="lane lane-out"><Part name="doc1" /><Part name="doc2" /></div>
    </div>
  );
}

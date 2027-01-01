"use client";

import { useRef } from "react";
import { pic } from "@/lib/asset";
import { gsap, MOTION, useGSAP } from "@/lib/motion";
import { ABOUT, PROJECT, STORY } from "@/lib/site";
import { TextReveal } from "./ui/text-reveal";

/** Who we are and what you can hold us to. The picture drifts a little; the numbers count up once. */
export function About() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      gsap.fromTo(".about-pic img", { yPercent: -4.5 }, { yPercent: 4.5, ease: "none", scrollTrigger: { trigger: ".about-pic", start: "top bottom", end: "bottom top", scrub: true } });
      for (const el of gsap.utils.toArray<HTMLElement>("[data-n]")) {
        const to = Number(el.dataset.n), now = { v: 0 };
        gsap.to(now, { v: to, duration: 1.4, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%", once: true }, onUpdate: () => { el.textContent = String(Math.round(now.v)); } });
      }
      return () => { for (const el of gsap.utils.toArray<HTMLElement>("[data-n]", root.current!)) el.textContent = el.dataset.n!; };
    });
  }, { scope: root });

  return (
    <section ref={root} className="wrap about-us" aria-labelledby="about-title">
      <div className="about-pic"><img src={pic(ABOUT.img)} srcSet={`${pic(ABOUT.img, 800)} 800w, ${pic(ABOUT.img)} 1200w`} sizes="(min-width: 760px) 40vw, 92vw" width={1200} height={1560} alt={ABOUT.alt} loading="lazy" decoding="async" /></div>
      <div className="about-text">
        <div>
          <TextReveal id="about-title" className="story">{STORY}</TextReveal>
          <p className="about-body">{ABOUT.body}</p>
        </div>
        <div className="grid gap-[clamp(1.75rem,3vw,3rem)]">
          <dl className="numbers">
            {ABOUT.numbers.map((x) => <div key={x.label[0]}><dt>{x.label.map((l) => <span key={l}>{l}</span>)}</dt><dd><span data-n={x.n}>{x.n}</span>{x.unit}</dd></div>)}
          </dl>
          <p className="trusted">Trusted by <a className="link" href={PROJECT.href} target="_blank" rel="noopener">{PROJECT.client}</a> in Kalady, Kerala</p>
        </div>
      </div>
    </section>
  );
}

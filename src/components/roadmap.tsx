"use client";

import { useRef } from "react";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/motion";
import { STEPS } from "@/lib/site";
import { SCENES } from "./scenes";

type P = [number, number];

/** A smooth curve through the points. */
function curve(p: P[]) {
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(i - 1, 0)], b = p[i], c = p[i + 1], e = p[Math.min(i + 2, p.length - 1)];
    d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map((n) => n.toFixed(1)).join(" ")}`;
  }
  return d;
}

/** From one stop, along the gap between two rows with a loop in the middle, to the stop on the other side. */
function leg(a: P, b: P, y: number, W: number, r: number): P[] {
  const way = Math.sign(b[0] - a[0]), x = (a[0] + b[0]) / 2, w = W * way, wave = r * 0.3, drift = r * 0.7;
  const loop = Array.from({ length: 9 }, (_, k): P => { const t = ((90 - way * 45 * k) * Math.PI) / 180; return [x + r * Math.cos(t) + way * drift * (k / 8 - 0.5), y + r * Math.sin(t)]; });
  return [a, [a[0], a[1] + (y - a[1]) * 0.55], [a[0] + w * 0.025, y - (y - a[1]) * 0.1], [a[0] + w * 0.11, y + wave], [a[0] + w * 0.23, y + r * 0.25], ...loop, [b[0] - w * 0.23, y + r * 0.25], [b[0] - w * 0.11, y - wave], [b[0] - w * 0.025, y + (b[1] - y) * 0.1], [b[0], y + (b[1] - y) * 0.45], b];
}

/** Where the last letter of the heading ends: right edge and baseline. The road starts there. */
function tail(h: HTMLElement) {
  const t = h.lastChild as Text, r = document.createRange();
  r.setStart(t, t.length - 1);
  r.setEnd(t, t.length);
  const b = r.getBoundingClientRect(), size = parseFloat(getComputedStyle(h).fontSize);
  return { x: b.right - size * 0.11, y: b.top + b.height / 2 + size * 0.364, size }; // Inter's stem and baseline
}

/** Two stops to a screen, left then right. The road is drawn to fit the screen it is on, and a gold ball follows your scroll. */
export function Roadmap() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const map = root.current!.querySelector<HTMLElement>(".map")!, svg = map.querySelector("svg")!, ball = svg.querySelector<SVGGElement>("[data-ball]")!, title = root.current!.querySelector("h2")!;
    const lit = [...svg.querySelectorAll<SVGPathElement>("[data-lit]")], dim = [...svg.querySelectorAll<SVGPathElement>("[data-dim]")];
    const stops = gsap.utils.toArray<HTMLElement>(".stop", map), pins = stops.map((s) => s.querySelector<HTMLElement>(".pin")!);
    let gap = 24, len: number[] = [], upto: number[] = [], ys: number[] = [], shown: number[] = [], moving = false;
    const now = { d: 0 };
    const dots = (n: number) => `0.01 ${gap - 0.01} `.repeat(Math.max(0, n));

    const draw = (d: number) => {
      let k = 0;
      while (k < len.length - 1 && d > upto[k + 1]) k++;
      // bright dots up to the ball, faint ones after it, written straight into the dash pattern
      lit.forEach((p, i) => {
        const all = Math.ceil(len[i] / gap) + 2, n = Math.ceil(gsap.utils.clamp(0, len[i] + gap, d - upto[i]) / gap);
        if (n === shown[i]) return;
        shown[i] = n;
        p.style.strokeDasharray = n ? `${dots(n)}0 99999` : "0 99999";
        p.style.visibility = n ? "" : "hidden";
        dim[i].style.strokeDasharray = `0 ${n * gap} ${dots(all - n)}0 99999`;
      });
      const at = lit[k].getPointAtLength(d - upto[k]);
      ball.setAttribute("transform", `translate(${at.x} ${at.y}) rotate(${d * 0.9})`);
      stops.forEach((s, i) => { s.dataset.on = String(d >= upto[i + 1] - gap); });
    };

    let wide = 0, view = 0;
    const lay = () => {
      if (wide !== innerWidth || !ScrollTrigger.isTouch) { wide = innerWidth; view = innerHeight; } // not the height: phone bars come and go
      const W = map.clientWidth, H = map.clientHeight, big = W >= 700;
      gap = big ? 24 : 14;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      map.style.setProperty("--gap", `${-gap}`);
      map.style.setProperty("--dot", big ? "9" : "5.5");
      ball.querySelector("g")!.setAttribute("transform", `scale(${big ? 1 : 0.6})`);
      const o = map.getBoundingClientRect();
      const at = pins.map((p): P => { const r = p.getBoundingClientRect(); return [r.left + r.width / 2 - o.left, r.top + r.height / 2 - o.top]; });
      const edge = stops.map((s) => s.offsetTop + s.offsetHeight), r = big ? Math.min(74, (edge[1] - edge[0]) * 0.12) : 30, [a] = at;
      const u = tail(title), ux = u.x - o.left, uy = u.y - o.top + (big ? 17 : 11), run = ux - a[0];
      const parts: P[][] = [
        [[ux, uy], [ux, uy * 0.66], [ux - run * 0.05, uy * 0.3], [ux - run * 0.16, 16], [ux - run * 0.36, 30], [ux - run * 0.62, 8], [a[0] + W * 0.1, 14], [a[0] + W * 0.02, a[1] * 0.22], [a[0], a[1] * 0.55], a],
        ...at.slice(1).map((b, i) => leg(at[i], b, edge[i], W, r)),
      ];
      parts.forEach((p, i) => { const d = curve(p); lit[i].setAttribute("d", d); dim[i].setAttribute("d", d); });
      len = lit.map((p) => p.getTotalLength());
      upto = len.reduce<number[]>((s, l) => [...s, s[s.length - 1] + l], [0]);
      ys = [uy - view * 0.04, ...at.map((p) => p[1] - view * 0.06)]; // the road ends at the last stop
      shown = len.map(() => -1);
      draw(moving ? where() : upto[upto.length - 1]);
    };
    const where = () => {
      const y = view * 0.62 - map.getBoundingClientRect().top;
      let k = 0;
      while (k < ys.length - 2 && y > ys[k + 1]) k++;
      return upto[k] + gsap.utils.clamp(0, 1, (y - ys[k]) / (ys[k + 1] - ys[k])) * len[k];
    };

    const ro = new ResizeObserver(() => { gsap.killTweensOf(now); lay(); now.d = moving ? where() : 0; });
    lay();
    ro.observe(map);

    gsap.matchMedia().add(MOTION, () => {
      moving = true;
      map.classList.add("live");
      now.d = where();
      draw(now.d);
      const follow = () => gsap.to(now, { d: where(), duration: 0.8, ease: "power2.out", overwrite: true, onUpdate: () => draw(now.d) });
      const st = ScrollTrigger.create({ trigger: map, start: "top bottom", end: "bottom top", onUpdate: follow, onRefresh: follow, toggleClass: { targets: map, className: "rolling" } });
      return () => {
        moving = false;
        st.kill();
        gsap.killTweensOf(now);
        map.classList.remove("live", "rolling");
        shown = len.map(() => -1);
        draw(upto[upto.length - 1]);
      };
    });
    return () => ro.disconnect();
  }, { scope: root });

  return (
    <section ref={root} id="process" className="roadmap" aria-labelledby="process-title">
      <div className="wrap"><h2 id="process-title" className="d1">How we work with&nbsp;you</h2></div>
      <div className="map">
        <svg aria-hidden="true">
          <defs>
            <radialGradient id="ball" cx="0.34" cy="0.28" r="0.8"><stop offset="0" stopColor="#fff3b8" /><stop offset="0.28" stopColor="#ffd24a" /><stop offset="0.62" stopColor="#febd14" /><stop offset="1" stopColor="#b87900" /></radialGradient>
          </defs>
          {STEPS.map((_, i) => <path key={`d${i}`} data-dim className="dots dim" />)}
          {STEPS.map((_, i) => <path key={i} data-lit className="dots" />)}
          <g data-ball><g><circle r="21" fill="url(#ball)" /></g></g>
        </svg>
        <ol>
          {STEPS.map((s, i) => {
            const Scene = SCENES[i];
            return (
              <li key={s.title} className="stop">
                <span className="pin" aria-hidden="true">{i + 1}</span>
                <div aria-hidden="true" className="stop-scene"><Scene /></div>
                <div className="stop-text"><h3 className="d2">{s.title}</h3><p>{s.body}</p></div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

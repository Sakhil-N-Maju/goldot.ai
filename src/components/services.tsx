"use client";

import Link from "next/link";
import { useRef } from "react";
import { MOTION, ScrollTrigger, gsap, useGSAP } from "@/lib/motion";
import { SERVICES } from "@/lib/site";
import { DEMOS } from "./demos";
import { Rise } from "./rise";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const SPEED = 1.3; // the track moves this much faster than you scroll
const PHONE = 900; // below this width the frames stop in the middle of the screen, one at a time

/**
 * Scrolling down moves this track sideways. At the last frame the page zooms into the white moon on
 * the branding poster until it fills the screen, and the next section carries on downwards from there.
 * Without motion (or on a very short screen) everything is simply stacked.
 *
 * On a phone the browser's bars slide away while you scroll, so the screen gets taller half-way through.
 * The stage is as tall as the tallest screen and never changes. `shift` keeps the frames in the middle
 * of whatever can be seen right now, and nothing is timed by the height of the window.
 */
export function Services() {
  const rail = useRef<HTMLElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      const root = rail.current!, q = gsap.utils.selector(root);
      const one = (s: string) => q(s)[0] as HTMLElement;
      const stage = one(".rail-stage"), track = one(".track"), sky = one(".sky"), sun = one("[data-sun]"), moon = one("[data-moon]");
      const page = one("[data-page]"), cols = q("[data-col]") as HTMLElement[];
      const panels = (q(".panel") as HTMLElement[]).map((el) => ({ el, demo: el.querySelector<HTMLElement>(".panel-demo")!, x: 0, w: 0 }));
      const next = document.querySelector<HTMLElement>("[data-after-zoom]");
      let vw = 0, vh = 0, hold = 0, wait = 0, side = 0, zoom = 0, slide = 0, far = 1, rest = 0, total = 0, tall = 0, ease = (v: number) => v;
      let legs: { y: number; len: number; x: number; to: number }[] = [], stops: number[] = [];
      const shift = { v: 0 }, off = () => (innerHeight - vh) / 2;
      const m = { x: 0, y: 0 }, t = { x: 0, y: 0, w: 1 };

      const measure = () => {
        const w = document.documentElement.clientWidth;
        tall = w === vw && ScrollTrigger.isTouch ? Math.max(tall, innerHeight) : innerHeight;
        vw = w;
        stage.style.height = "";
        if (tall > stage.clientHeight + 1) stage.style.height = `${tall}px`; // a browser that gets lvh wrong
        vh = stage.clientHeight;
        const phone = vw < PHONE;
        for (const p of panels) { p.x = p.el.offsetLeft; p.w = p.el.offsetWidth; }
        const end = panels[panels.length - 1];
        side = end.x + end.w / 2 - vw / 2;
        hold = vh * (phone ? 0.2 : 0.3); // the opening line keeps still for a moment
        zoom = vh * 1.05;
        slide = page.parentElement!.clientHeight - page.offsetHeight;
        // where each frame is in the middle. A phone eases from one to the next and waits there
        const mid = panels.map((p) => p.x + p.w / 2 - vw / 2);
        wait = phone ? vh * 0.12 : 0;
        ease = phone ? gsap.parseEase("sine.inOut") : (v) => v;
        legs = []; stops = [];
        let y = hold;
        mid.forEach((to, i) => {
          const x = i ? mid[i - 1] : 0, len = (to - x) / SPEED;
          legs.push({ y, len, x, to });
          y += len + wait;
          stops.push(y - wait / 2);
        });
        rest = y;
        total = rest + zoom;
        root.style.height = `${total + vh}px`;
        // where the poster and its moon stand once the last frame is in the middle
        shift.v = 0;
        place(rest);
        const o = stage.getBoundingClientRect(), a = sun.getBoundingClientRect(), c = moon.getBoundingClientRect();
        Object.assign(t, { x: a.left - o.left, y: a.top - o.top, w: a.width });
        Object.assign(m, { x: c.left + c.width / 2 - o.left, y: c.top + c.height / 2 - o.top });
        shift.v = off();
        far = Math.hypot(vw / 2, vh / 2 + Math.abs(shift.v) + 80) / (c.width / 2) * 1.04;
      };

      let last = 0;
      const place = (at: number) => {
        last = at;
        let x = 0;
        for (const l of legs) if (at >= l.y) x = l.x + (l.to - l.x) * ease(clamp((at - l.y) / l.len));
        const k = clamp((at - rest) / zoom), dy = shift.v;
        for (const p of panels) p.demo.style.transform = `translate3d(${gsap.utils.clamp(-1, 1, (p.x + p.w / 2 - x - vw / 2) / vw) * vw * 0.03}px,0,0)`;
        const pass = (i: number) => clamp((vw * 0.4 - (panels[i].x - x)) / (panels[i].w * 0.85)); // 0 as a panel comes in, 1 as it leaves
        page.style.transform = `translate3d(0,${pass(0) * slide}px,0)`;
        for (const c of cols) c.style.transform = `translate3d(0,${(1 - 2 * pass(3)) * Number(c.dataset.col)}%,0)`;

        // the zoom: everything grows around the moon while the moon moves to the middle of the screen
        const s = Math.exp(Math.log(far) * (k * k * (2 - k))), to = gsap.parseEase("power2.inOut")(clamp(k * 1.5));
        const cx = m.x + (vw / 2 - m.x) * to, cy = m.y + (vh / 2 - m.y) * to + dy;
        track.style.transform = k ? `translate3d(${cx - (m.x + x) * s}px,${cy - m.y * s}px,0) scale(${s})` : `translate3d(${-x}px,${dy}px,0)`;
        track.style.visibility = t.w * s > vw * 3 ? "hidden" : "";
        sky.style.visibility = k ? "visible" : "hidden";
        sky.style.transform = `translate3d(${cx - (m.x - t.x) * s}px,${cy - (m.y - t.y) * s}px,0) scale(${(t.w * s) / sky.offsetWidth})`;
        next?.style.setProperty("--in", String(clamp((k - 0.9) / 0.09)));
      };

      // the bars came or went: glide to the new middle
      const resize = () => {
        if (document.documentElement.clientWidth !== vw) return; // turned round: a full refresh follows
        if (innerHeight > vh + 1) ScrollTrigger.refresh();
        else gsap.to(shift, { v: off(), duration: 0.45, ease: "power2.out", overwrite: true, onUpdate: () => place(last) });
      };
      ScrollTrigger.addEventListener("refreshInit", measure);
      measure();
      window.addEventListener("resize", resize);
      root.parentElement!.classList.add("zooms");
      const st = ScrollTrigger.create({ trigger: root, start: "top top", end: () => `+=${total}`, onUpdate: (s) => place(s.scroll() - s.start), onRefresh: (s) => place(s.scroll() - s.start) });
      place(st.scroll() - st.start);
      // tabbing to a link in a frame brings that frame to the middle
      const reach = (e: FocusEvent) => {
        const p = panels.find((n) => n.el.contains(e.target as Node));
        if (p) window.dispatchEvent(new CustomEvent("go-to", { detail: st.start + stops[panels.indexOf(p)] }));
      };
      track.addEventListener("focusin", reach);

      // On a phone nothing is left standing half-way: once the finger is off and the page has stopped,
      // it glides on to the next frame, or through the zoom, in the direction it was going.
      let finger = false, timer = 0;
      const settle = () => {
        const at = scrollY - st.start;
        if (finger || !wait || at <= hold || at >= total - 1 || stops.some((y) => Math.abs(at - y) <= wait / 2)) return;
        const stands = [0, ...stops, total], i = stands.findIndex((y) => y > at), a = stands[i - 1], b = stands[i];
        const on = st.direction > 0 ? at - a > 60 : b - at < 60;
        window.dispatchEvent(new CustomEvent("go-to", { detail: st.start + (on ? b : a) }));
      };
      const wake = () => { clearTimeout(timer); timer = window.setTimeout(settle, 130); };
      const touch = (e: TouchEvent) => { finger = e.touches.length > 0; wake(); };
      const quiet = { passive: true };
      if (ScrollTrigger.isTouch) {
        window.addEventListener("scroll", wake, quiet);
        for (const n of ["touchstart", "touchend", "touchcancel"] as const) window.addEventListener(n, touch, quiet);
      }
      return () => {
        ScrollTrigger.removeEventListener("refreshInit", measure);
        window.removeEventListener("resize", resize);
        window.removeEventListener("scroll", wake);
        for (const n of ["touchstart", "touchend", "touchcancel"] as const) window.removeEventListener(n, touch);
        clearTimeout(timer);
        gsap.killTweensOf(shift);
        track.removeEventListener("focusin", reach);
        root.parentElement?.classList.remove("zooms");
        next?.style.removeProperty("--in");
        for (const el of [root, stage, track, sky, page, ...cols, ...panels.map((p) => p.demo)]) el.removeAttribute("style");
      };
    });
  }, { scope: rail });

  return (
    <section ref={rail} className="rail" aria-labelledby="services-title">
      <div className="rail-stage">
        <div className="track">
          <div className="rail-intro">
            <Rise id="services-title" className="d1">Everything from first <em>hello</em> to final&nbsp;<em>invoice</em></Rise>
            <p className="lead">A website that brings people in, a CRM that remembers them, automations that do the chasing, and branding that holds it&nbsp;together.</p>
          </div>
          {SERVICES.map((s) => {
            const Demo = DEMOS[s.id];
            return (
              <article key={s.id} className={`panel panel-${s.id}`}>
                <div className="panel-text">
                  <h3 className="d2">{s.title}</h3>
                  <div><p>{s.body}</p><ul>{s.list.map((l) => <li key={l}>{l}</li>)}</ul><Link className="link panel-more" href={`/services#${s.id}`}>More about {s.id === "crm" ? "CRMs" : s.title.toLowerCase()}</Link></div>
                </div>
                <div className="panel-demo"><Demo /></div>
              </article>
            );
          })}
        </div>
        <div className="sky" aria-hidden="true"><svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice"><circle cx="150" cy="128" r="62" fill="#fff" /><path d="M0 205C60 160 115 168 170 205S265 240 300 210V300H0Z" fill="#7f9a86" /></svg></div>
      </div>
    </section>
  );
}

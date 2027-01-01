"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { useId, useState } from "react";
import { QUESTIONS } from "@/lib/site";
import { Rise } from "./rise";

/** Wide screens: pick a question on the left, read the answer on the big card. Phones: cards that open in place. */
export function Questions() {
  const [on, setOn] = useState(0);
  const id = useId(), still = useReducedMotion();
  return (
    <section id="questions" className="wrap sec" aria-labelledby="q-title">
      <div className="mid faq-top">
        <Rise id="q-title" className="d2">Asked before signing</Rise>
        <p className="lead">Something else on your mind? <Link className="link" href="/contact">Ask us</Link>.</p>
      </div>
      <ul className="faq">
        {QUESTIONS.map((x, i) => (
          <li key={x.q} data-on={i === on}>
            <button type="button" id={`${id}q${i}`} aria-expanded={i === on} aria-controls={`${id}a${i}`} onClick={() => setOn((was) => (was === i && matchMedia("(max-width: 899.98px)").matches ? -1 : i))}>
              {i === on && <motion.i layoutId={`${id}pill`} className="faq-pill" aria-hidden="true" transition={still ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 38 }} />}
              <span>{x.q}</span>
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M10 3.5v13M3.5 10h13" /></svg>
            </button>
            <div id={`${id}a${i}`} role="region" aria-labelledby={`${id}q${i}`} className="faq-a"><div><p>{x.a}</p></div></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

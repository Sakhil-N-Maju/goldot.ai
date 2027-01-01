"use client";

// `layoutRoot` keeps the cards measured against the board, which is pinned while the page scrolls.
// Cards enter and leave with Magic UI's "Animated List" spring (magicui.design, MIT licence).
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useInView, useReducedMotion } from "motion/react";

const LEADS = [
  { name: "Anju Thomas", want: "Table set for eight", via: "Website" },
  { name: "Green Leaf Cafe", want: "120 branded cups", via: "WhatsApp" },
  { name: "Hotel Periyar", want: "Six lobby vases", via: "Email" },
  { name: "Rahul M", want: "Asked about delivery", via: "Website" },
  { name: "Studio Veli", want: "40 dinner plates", via: "Instagram" },
  { name: "Leela Nair", want: "One moon jar", via: "Website" },
  { name: "Casa Kochi", want: "Breakfast sets, 12", via: "Email" },
  { name: "Joseph K", want: "A gift, wrapped", via: "WhatsApp" },
  { name: "Fort Kitchen", want: "Serving bowls, 30", via: "Website" },
];
const STAGES = ["New", "Quoted", "Won"];
const LOOP = LEADS.length * 2; // a lead arrives every second beat, and moves on every fifth

export function CrmDemo() {
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { amount: 0.3 });
  const still = useReducedMotion();
  const [beat, setBeat] = useState(14);
  useEffect(() => {
    if (!seen || still) return;
    const t = setInterval(() => setBeat((b) => b + 1), 1500);
    return () => clearInterval(t);
  }, [seen, still]);

  const cards = LEADS.map((l, i) => ({ ...l, age: (((beat - i * 2) % LOOP) + LOOP) % LOOP })).filter((l) => l.age < 15);
  return (
    <motion.div layoutRoot ref={box} className="crm" role="img" aria-label="A sample CRM board. New leads arrive, get a quote and move to won.">
      <div className="crm-top"><b>Customers</b><span>Example data</span></div>
      <LayoutGroup>
        <div className="crm-cols" aria-hidden="true">
          {STAGES.map((s, k) => {
            const here = cards.filter((c) => Math.min(2, Math.floor(c.age / 5)) === k).sort((a, b) => a.age - b.age);
            return (
              <div key={s} className="crm-col">
                <h4>{s}<span>{here.length}</span></h4>
                <AnimatePresence mode="popLayout" initial={false}>
                  {here.map((c) => (
                    <motion.div key={c.name} layoutId={c.name} layout className="deal" data-stage={k} data-fresh={c.age === 0}
                      initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ type: "spring", stiffness: 350, damping: 40 }}>
                      <b>{c.name}</b><span>{c.want}</span><small>{k === 2 ? "Invoice paid" : k === 1 ? "Quote sent" : c.via}</small>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </LayoutGroup>
    </motion.div>
  );
}

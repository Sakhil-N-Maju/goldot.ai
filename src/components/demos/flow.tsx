"use client";

import { useRef, type RefObject } from "react";
import { AnimatedBeam } from "@/components/ui/animated-beam";
import { Mark } from "@/components/mark";

const ICON: Record<string, string> = {
  form: "M4 4h12v12H4zM7 8h6M7 11.5h4",
  chat: "M3.5 4.5h13v9h-7L6 16.5v-3H3.5z",
  mail: "M3 5h14v10H3zM3 5.5l7 5.5 7-5.5",
  crm: "M4 4h3.4v12H4zM9 4h3.4v8H9zM14 4h2.6v5H14z",
  bill: "M5 3h10v14l-2.5-1.6L10 17l-2.5-1.6L5 17zM8 7h4M8 10.2h4",
  reply: "M8.5 5 4 9.5 8.5 14M4.5 9.5H12a4 4 0 0 1 4 4V15",
};
const IN = [["form", "Website form"], ["chat", "WhatsApp"], ["mail", "Email"]] as const;
const OUT = [["crm", "Lead in the CRM"], ["bill", "Invoice drafted"], ["reply", "Reply to approve"]] as const;

function Node({ icon, label, at }: { icon: string; label: string; at: RefObject<HTMLDivElement | null> }) {
  return <div ref={at} className="node"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={ICON[icon]} /></svg>{label}</div>;
}

export function FlowDemo() {
  const box = useRef<HTMLDivElement>(null), hub = useRef<HTMLDivElement>(null);
  const a = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  const b = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  const bend = [-46, 0, 46];
  const line = { pathColor: "#000", pathOpacity: 0.22, pathWidth: 2.5, gradientStartColor: "#000", gradientStopColor: "#000", duration: 3.4, repeatDelay: 0.6 };
  return (
    <div ref={box} className="flow">
      <div>{IN.map(([i, l], k) => <Node key={l} icon={i} label={l} at={a[k]} />)}</div>
      <div ref={hub} className="hub"><Mark className="h-[46%] w-auto" /></div>
      <div>{OUT.map(([i, l], k) => <Node key={l} icon={i} label={l} at={b[k]} />)}</div>
      {a.map((r, k) => <AnimatedBeam key={`a${k}`} containerRef={box} fromRef={r} toRef={hub} curvature={bend[k]} delay={k * 0.5} {...line} />)}
      {b.map((r, k) => <AnimatedBeam key={`b${k}`} containerRef={box} fromRef={r} toRef={hub} reverse curvature={bend[k]} delay={1.1 + k * 0.5} {...line} />)}
    </div>
  );
}

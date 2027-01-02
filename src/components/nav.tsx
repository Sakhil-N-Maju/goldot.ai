"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV, SITE } from "@/lib/site";
import { Mark } from "./mark";

export function Nav() {
  const [open, setOpen] = useState(false);
  const [hide, setHide] = useState(false);
  const path = usePathname();
  const toggle = useRef<HTMLButtonElement>(null);

  // a new page starts with the bar in view
  useEffect(() => setHide(false), [path]);

  // out of the way going down, back the moment you scroll up
  useEffect(() => {
    let last = scrollY, turn = scrollY;
    const f = () => {
      const y = scrollY;
      if ((y > last) !== (last > turn)) turn = last;
      last = y;
      if (y < 200) setHide(false);
      else if (y - turn > 90) setHide(true);
      else if (turn - y > 40) setHide(false);
    };
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("hold-scroll", { detail: open }));
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); } };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  return (
    <>
      <header className="bar" data-hide={hide && !open}>
        <Link href="/" aria-label={`${SITE.name}, home`} className="inline-flex min-h-11 items-center gap-2.5 text-[1.1875rem] font-semibold tracking-[-0.03em]" onClick={() => setOpen(false)}>
          <Mark className="h-7 w-auto" /><span translate="no">{SITE.name}</span>
        </Link>
        <nav aria-label="Main" className="flex gap-8 max-md:hidden">
          {NAV.map((n) => <Link key={n.href} className="tab" href={n.href} aria-current={path === n.href ? "page" : undefined}>{n.label}</Link>)}
        </nav>
        <Link href="/contact#call" className="btn btn-s max-md:!hidden">Book a call</Link>
        <button ref={toggle} type="button" className="min-h-11 px-2 font-medium md:hidden" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>
          {open ? "Close" : "Menu"}
        </button>
      </header>
      <div id="menu" className="menu md:hidden" data-open={open} inert={!open}>
        <nav aria-label="Menu">
          {[{ href: "/", label: "Home" }, ...NAV, { href: "/contact#call", label: "Book a call" }].map((n) => (
            <Link key={n.href} href={n.href} aria-current={path === n.href ? "page" : undefined} onClick={() => setOpen(false)}>{n.label}</Link>
          ))}
        </nav>
      </div>
    </>
  );
}

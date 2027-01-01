"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { NAV, SITE } from "@/lib/site";
import { Word } from "./word";

export function Footer() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const f = () => setTime(new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date()));
    f();
    const t = setInterval(f, 20_000);
    return () => clearInterval(t);
  }, []);

  return (
    <footer className="bg-ink text-paper">
      <div className="wrap foot">
        <div data-roof className="foot-top">
          <p>{SITE.place}<br /><span className="text-ash">{time ? `${time} here right now` : " "}</span></p>
          <address className="not-italic"><a href={`mailto:${SITE.email}`} className="max-sm:break-all">{SITE.email}</a><br /><a href={SITE.phoneHref}>{SITE.phone}</a></address>
          <nav aria-label="Footer">{NAV.map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}<Link href="/contact">Contact</Link></nav>
        </div>
        <div>
          <Word />
          <p className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-2 text-[0.9375rem] text-ash"><span>&copy; {new Date().getFullYear()} {SITE.name}</span><a href="#top">Back to the top</a></p>
        </div>
      </div>
    </footer>
  );
}

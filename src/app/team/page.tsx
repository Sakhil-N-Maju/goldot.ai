import type { Metadata } from "next";
import { Call } from "@/components/call";
import { Rise } from "@/components/rise";
import SpotlightCard from "@/components/ui/spotlight-card";
import { asset } from "@/lib/asset";
import { TEAM, TOGETHER } from "@/lib/site";

export const metadata: Metadata = { title: "Team", description: "GOLDOT.AI is Sakhil N Maju and Nima Fathima, in Ernakulam, Kerala." };

const initials = (n: string) => n.split(" ").filter((w, i, a) => i === 0 || i === a.length - 1).map((w) => w[0]).join("");

export default function TeamPage() {
  return (
    <>
      <header className="wrap page-top mid">
        <Rise as="h1" className="d1 max-w-[13ch]">You’ll be talking to the people doing the&nbsp;work</Rise>
        <p className="lead">We take the first call, write the proposal and build what’s in it. We’re in Ernakulam and work with clients anywhere.</p>
      </header>
      <div className="wrap people">
        {TEAM.map((p, i) => (
          <article key={p.name} className="person">
            {p.photo ? (
              <img className="face" src={asset(p.photo)} alt={p.name} width={900} height={900} decoding="async" />
            ) : (
              <SpotlightCard className="face !p-0" spotlightColor={i ? "#febd14" : "#ffffff"} intensity={i ? 0.45 : 0.6} spotlightSize={420} borderGlow={0} style={{ "--spotlight-card-surface": i ? "#000" : "#febd14", "--spotlight-card-shadow": "none", "--spotlight-card-border": "transparent", color: i ? "#febd14" : "#000" } as React.CSSProperties}>
                <span className="initials" aria-hidden="true">{initials(p.name)}</span>
              </SpotlightCard>
            )}
            <h2 className="d3">{p.name}</h2>
            <p className="role">{p.role}</p>
            <p className="about">{p.about}</p>
            <ul>{p.facts.map((f) => <li key={f}>{f}</li>)}</ul>
            {p.links.length > 0 && <p className="mt-5 flex flex-wrap justify-center gap-5">{p.links.map((l) => <a key={l.href} className="link" href={l.href} target="_blank" rel="noopener">{l.label}</a>)}</p>}
          </article>
        ))}
      </div>
      <section className="wrap sec mid" aria-labelledby="before-title">
        <div className="mid">
          <Rise id="before-title" className="d2">Our student projects</Rise>
          <p className="lead">College and hackathon work we did together, some of it in a bigger team. None of it was for a client.</p>
        </div>
        <ul className="before">{TOGETHER.map((x) => <li key={x.name}><b className="d3">{x.name}</b><span>{x.what}</span></li>)}</ul>
      </section>
      <Call />
    </>
  );
}

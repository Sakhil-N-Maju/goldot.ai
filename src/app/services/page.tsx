import type { Metadata } from "next";
import { Call } from "@/components/call";
import { DEMOS } from "@/components/demos";
import { Drift } from "@/components/drift";
import { Rise } from "@/components/rise";
import { SERVICES } from "@/lib/site";

export const metadata: Metadata = { title: "Services", description: "Websites, CRMs, automations and branding: what each one covers and when it makes sense." };

export default function ServicesPage() {
  return (
    <>
      <header className="wrap page-top mid">
        <Rise as="h1" className="d1 max-w-[14ch]">What we build, and when you need&nbsp;it</Rise>
        <div>
          <p className="lead">Each of these works on its own. They work best when one hands over to the next.</p>
          <nav className="jump" aria-label="Services">{SERVICES.map((s) => <a key={s.id} href={`#${s.id}`}>{s.title}</a>)}</nav>
        </div>
      </header>
      <div className="wrap offers">
        {SERVICES.map((s) => {
          const Demo = DEMOS[s.id];
          return (
            <section key={s.id} id={s.id} className="offer" aria-labelledby={`${s.id}-title`}>
              <div className="mid">
                <h2 id={`${s.id}-title`} className="d2">{s.title}</h2>
                <p className="lead">{s.body}</p>
              </div>
              <Drift className={`offer-demo panel-${s.id}`}><Demo /></Drift>
              <div className="offer-more">
                <div><h3>You probably need it if</h3><p>{s.fits}</p></div>
                <div><h3>What you get</h3><ul>{[...s.list, ...s.extra].map((l) => <li key={l}>{l}</li>)}</ul></div>
              </div>
            </section>
          );
        })}
      </div>
      <Call />
    </>
  );
}

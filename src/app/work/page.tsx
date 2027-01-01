import type { Metadata } from "next";
import { Call } from "@/components/call";
import { Drift } from "@/components/drift";
import { Rise } from "@/components/rise";
import { Screen } from "@/components/ui/screen";
import { PROJECT as p, TESTIMONIAL as t } from "@/lib/site";

export const metadata: Metadata = { title: "Work", description: `${p.client}: ${p.line}` };

export default function WorkPage() {
  return (
    <>
      <header className="wrap page-top mid">
        <Rise as="h1" className="d1">{p.client}</Rise>
        <div>
          <p className="lead">{p.line}</p>
          <a className="btn mt-7" href={p.href} target="_blank" rel="noopener">Visit their website</a>
        </div>
      </header>
      <div className="wrap"><div className="stand"><Screen img="humynex-home" url="humynexrobotics.in" eager alt="The home page of the Humynex Robotics website: Your complete ecosystem for robotics and hardware." /></div></div>
      <dl className="wrap facts">{p.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <div className="wrap parts">
        <Rise className="d2">Three businesses, one&nbsp;website</Rise>
        {p.parts.map((x) => (
          <Drift key={x.img} className="part">
            <div><h3 className="d3">{x.title}</h3><p>{x.body}</p></div>
            <div className="stand"><Screen img={`humynex-${x.img}`} url={x.url} sizes="(min-width: 900px) 56vw, 90vw" alt={`${x.title} on the Humynex Robotics website.`} /></div>
          </Drift>
        ))}
      </div>
      {t.quote && t.person && (
        <figure className="wrap quote">
          <blockquote className="d2">“{t.quote}”</blockquote>
          <figcaption><b>{t.person}</b>{t.role}, {p.client}</figcaption>
        </figure>
      )}
      <Call />
    </>
  );
}

import Link from "next/link";
import { PROJECT as p } from "@/lib/site";
import { Screen } from "./ui/screen";

export function Featured() {
  return (
    <section data-after-zoom className="featured" aria-labelledby="featured-title">
      <div className="wrap mid">
        <h2 id="featured-title" className="d1">Featured project</h2>
        <div>
          <p className="lead"><b>{p.client}.</b> {p.line}</p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
            <Link className="btn" href="/work">See the project</Link>
            <a className="link font-semibold" href={p.href} target="_blank" rel="noopener">Visit their website</a>
          </div>
        </div>
      </div>
      <div className="wrap shots"><Screen img="humynex-home" url="humynexrobotics.in" alt="The home page of the Humynex Robotics website." /></div>
    </section>
  );
}

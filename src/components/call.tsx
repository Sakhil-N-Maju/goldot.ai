import { SITE } from "@/lib/site";
import { Rise } from "./rise";
import { HoverButton } from "./ui/hover-button";
import Magnet from "./ui/magnet";

/** The last thing on every page except Contact. */
export function Call() {
  return (
    <section className="wrap sec mid" aria-labelledby="call-title">
      <Rise id="call-title" className="d1">Have something in mind?</Rise>
      <div>
        <p className="lead">Tell us what you want built, or what is taking up your day. One line is enough to start.</p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
          <Magnet padding={50} magnetStrength={6}><HoverButton href="/contact#call">Book a free strategy call</HoverButton></Magnet>
          <a className="link font-semibold max-sm:break-all" href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </div>
      </div>
    </section>
  );
}

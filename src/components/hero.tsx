import Link from "next/link";
import { pic } from "@/lib/asset";
import { HeroParts } from "./hero-parts";
import BlurText from "./ui/blur-text";
import { ContainerScroll } from "./ui/container-scroll";
import { HoverButton } from "./ui/hover-button";
import Magnet from "./ui/magnet";

/** What each thing in the picture is. `x` and `w` are its middle and the room for its label, in % of the picture's width. */
const LABELS = [
  { id: "web", name: "Website", does: "Your customers find you and send a message.", x: 14, w: 24, px: 2 },
  { id: "flow", name: "Automation", does: "Reads it, drafts the reply and the paperwork.", x: 41.2, w: 20, px: 40 },
  { id: "crm", name: "CRM", does: "The enquiry is already there, sorted and ready.", x: 70, w: 24, px: 59 },
  { id: "brand", name: "Branding", does: "All of it looks like you.", x: 93, w: 12, px: 0 },
] as const;

export function Hero() {
  return (
    <section className="wrap hero">
      <div className="hero-top">
        <h1 className="d1">
          {["Scale your events.", "Automate the chaos."].map((t) => <BlurText key={t} text={t} trigger="load" direction="bottom" delay={60} distance={26} blur={8} stepDuration={0.3} />)}
        </h1>
        <div className="hero-do">
          <p>Websites and custom AI automations built for event management companies, so you book more clients, cut manual admin and never miss a lead while you’re on&#8209;site.</p>
          <Magnet padding={60} magnetStrength={7}><HoverButton href="/contact#call" tone="gold" className="min-h-[4.5rem] px-9 text-[1.3125rem] max-sm:w-full max-sm:justify-center max-sm:px-5 max-sm:text-[1.1875rem]">Book a free strategy call</HoverButton></Magnet>
        </div>
      </div>
      <ContainerScroll className="hero-pic">
        <div className="hero-in">
          <div className="scene-box">
          <picture>
            <source media="(max-width: 699px)" srcSet={pic("hero-p")} />
            <img src={pic("hero")} srcSet={`${pic("hero", 800)} 800w, ${pic("hero")} 2200w`} sizes="100vw" width={2200} height={960} fetchPriority="high" className="block h-auto w-full" alt="A model of one enquiry's journey: it leaves a shop's website, passes through a machine that turns messages into paperwork, and lands on a CRM board. The shop's branded box, poster and card stand at the end." />
          </picture>
          <HeroParts />
          </div>
          <ul className="labels" aria-label="What's in the picture">
            {LABELS.map((l) => (
              <li key={l.id} data-id={l.id} style={{ "--x": `${l.x}%`, "--w": `${l.w}%`, "--px": `${l.px}%` } as React.CSSProperties}>
                <Link href={`/services#${l.id}`}><b>{l.name}</b><span>{l.does}</span></Link>
              </li>
            ))}
          </ul>
        </div>
      </ContainerScroll>
    </section>
  );
}

import { Marquee } from "./ui/marquee";

const WORDS = ["Company websites", "Online shops", "Lead tracking", "Quotes and invoices", "WhatsApp replies", "Booking systems", "Logos", "Packaging", "Dashboards", "Reminders"];

export function Strip() {
  return (
    <div className="strip" role="img" aria-label={`Things we make: ${WORDS.join(", ")}`}>
      <Marquee repeat={3} className="!p-0 [--duration:75s] [--gap:0rem]">{WORDS.map((w) => <span key={w} aria-hidden="true">{w}</span>)}</Marquee>
    </div>
  );
}

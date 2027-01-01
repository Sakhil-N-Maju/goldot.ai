import { pic } from "@/lib/asset";

const COLOURS = ["#7f9a86", "#10140f", "#f4f2ed", "#febd14"];

/** Three columns that pass at different speeds. services.tsx drives `[data-col]`. */
export function BrandDemo() {
  return (
    <div className="brand" role="img" aria-label="A sample identity for a pottery studio called Nila: logo, colours, type, packaging and a card.">
      <div data-col="-5">
        <div className="tile sage logo">nila</div>
        <div className="tile swatches">{COLOURS.map((c) => <i key={c} style={{ background: c }} />)}</div>
        <div className="tile ink sun" data-sun><svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice"><circle cx="150" cy="128" r="62" fill="#fff" data-moon /><path d="M0 205C60 160 115 168 170 205S265 240 300 210V300H0Z" fill="#7f9a86" /></svg></div>
      </div>
      <div data-col="5"><img className="tile" src={pic("brand")} srcSet={`${pic("brand", 800)} 800w, ${pic("brand")} 1200w`} sizes="(min-width: 900px) 30vw, 60vw" width={1200} height={1200} alt="" loading="lazy" decoding="async" /><div className="tile type"><b>Aa</b><span>Shelves, kilns, rivers</span></div></div>
    </div>
  );
}

import { Call } from "@/components/call";
import { Featured } from "@/components/featured";
import { Hero } from "@/components/hero";
import { Questions } from "@/components/questions";
import { Roadmap } from "@/components/roadmap";
import { Services } from "@/components/services";
import { About } from "@/components/about";
import { Strip } from "@/components/strip";
import { SITE, TEAM } from "@/lib/site";

const schema = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: SITE.name,
  description: SITE.description,
  url: SITE.url,
  email: SITE.email,
  telephone: SITE.phone,
  address: { "@type": "PostalAddress", addressLocality: "Ernakulam", addressRegion: "Kerala", addressCountry: "IN" },
  founder: TEAM.map((p) => ({ "@type": "Person", name: p.name, jobTitle: p.role })),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Hero />
      <About />
      <Strip />
      <Services />
      <Featured />
      <Roadmap />
      <Questions />
      <Call />
    </>
  );
}

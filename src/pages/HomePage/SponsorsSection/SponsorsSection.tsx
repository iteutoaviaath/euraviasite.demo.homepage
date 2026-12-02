import { ArrowUpRight } from "lucide-react";

import { SectionHead } from "@/components/common/SectionHead/SectionHead";
import { sponsorsData } from "@/data/homeData";

// Στυλ: SponsorsSection.css (φορτώνεται από styles/global.css)

export function SponsorsSection() {
  const logos = sponsorsData.logos;
  // Διπλή λίστα για συνεχές κύλισμα· τα αντίγραφα κρύβονται από screen readers.
  const loop = [...logos, ...logos];

  return (
    <section id={sponsorsData.id} className="py-16 md:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHead kicker={sponsorsData.kicker} title={sponsorsData.title} subtitle={sponsorsData.subtitle} />
      </div>

      <div className="relative overflow-hidden py-4 [mask-image:linear-gradient(90deg,transparent,black_15%,black_85%,transparent)]">
        <div className="sponsors-marquee flex w-max gap-6">
          {loop.map((logo, i) => (
            <div
              key={i}
              aria-hidden={i >= logos.length}
              className="grid h-24 w-56 shrink-0 place-items-center rounded-2xl bg-logo-tile p-4"
            >
              <img src={logo.src} alt={logo.alt} className="max-h-full max-w-full object-contain" />
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-16 max-w-6xl px-5">
        <div className="reveal grid grid-cols-2 gap-3 sm:grid-cols-5">
          {sponsorsData.tiers.map((tier, i) => (
            <div
              key={tier.name}
              className="glass group rounded-2xl p-5 transition-all hover:-translate-y-2 hover:border-primary/60"
            >
              <p className="label-mono text-muted-foreground">
                {sponsorsData.tierLabel} 0{i + 1}
              </p>
              <p className="mt-2 font-display text-lg font-semibold">{tier.name}</p>
              <p className="mt-1 text-primary">{tier.price}</p>
            </div>
          ))}
        </div>
        <a
          href={`mailto:${sponsorsData.cta.email}`}
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-thrust-gradient px-6 py-3 font-semibold text-primary-foreground glow-thrust transition-transform hover:scale-105"
        >
          {sponsorsData.cta.label} <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}

import { SPONSORS, sponsorsMarqueeText, type Sponsor } from "@/data/homeData";
import "./SponsorsMarquee.css";

type SponsorRowProps = {
  items: Sponsor[];
  direction?: "left" | "right";
};

function SponsorRow({ items, direction = "left" }: SponsorRowProps) {
  if (!items.length) return null;

  // Επαναλαμβάνει αρκετές φορές ώστε να γεμίζει πάντα η οθόνη πριν το διπλασιασμό
  const repeatCount = items.length < 6 ? Math.ceil(6 / items.length) : 1;
  const singleTrack = Array.from({ length: repeatCount }, () => items).flat();
  const loopItems = [...singleTrack, ...singleTrack];

  return (
    <div className="marquee-block">
      <div className="marquee-viewport">
        <div className={`marquee-track marquee-track--${direction}`}>
          {loopItems.map((sponsor, idx) => (
            <a
              key={`${sponsor.id}-${idx}`}
              href={sponsor.url}
              target="_blank"
              rel="noreferrer"
              className="sponsor-card"
              title={sponsor.description || sponsor.name}
              aria-label={sponsor.name}
            >
              {sponsor.logo ? (
                <img
                  src={sponsor.logo}
                  alt={sponsor.name}
                  className={`sponsor-logo ${sponsor.isJpg ? "sponsor-logo--jpg" : ""}`}
                  loading="lazy"
                />
              ) : (
                <span className="sponsor-name">{sponsor.name}</span>
              )}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SponsorsMarquee() {
  const midpoint = Math.ceil(SPONSORS.length / 2);
  const topRow = SPONSORS.slice(0, midpoint);
  const bottomRow = SPONSORS.slice(midpoint);

  return (
    <section id={sponsorsMarqueeText.id} className="sponsors-section">
      <div className="sponsors-header">
        <div>
          <span className="section-pill-title liquid-glass">{sponsorsMarqueeText.pill}</span>
          <h2>{sponsorsMarqueeText.title}</h2>
        </div>
      </div>

      <SponsorRow items={topRow} direction="left" />
      {bottomRow.length > 0 && <SponsorRow items={bottomRow} direction="right" />}
    </section>
  );
}
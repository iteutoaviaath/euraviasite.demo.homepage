import type { CSSProperties } from "react";
import { ArrowUpRight, Plane } from "lucide-react";

import {
  boardingPassText as t,
  SPONSOR_TIERS,
  SPONSORS_SECTION_IDS,
  type Sponsor,
  type SponsorTier,
} from "@/data/sponsorsData";

// Στυλ: SponsorTiers.css (φορτώνεται από styles/global.css)

/** Επιστρέφει το URL μόνο αν είναι έγκυρος εξωτερικός http(s) σύνδεσμος. */
function getHref(url: string): string | null {
  return /^https?:\/\//i.test(url.trim()) ? url.trim() : null;
}

/** Η θέση του χορηγού: αριθμός ζώνης + γράμμα (π.χ. "2C"). */
function seatOf(tier: SponsorTier, index: number) {
  return `${tier.zone}${String.fromCharCode(65 + index)}`;
}

/** Διακοσμητικό "barcode" του εισιτηρίου — σταθερό για κάθε χορηγό (βγαίνει από το id του). */
function Barcode({ seed }: { seed: string }) {
  const bars = Array.from({ length: 28 }, (_, i) => {
    const c = seed.charCodeAt(i % seed.length) + i * 7;
    return (c % 3) + 1;
  });
  return (
    <span className="bpass__barcode" aria-hidden>
      {bars.map((w, i) => (
        <span key={i} style={{ width: `${w}px` }} />
      ))}
    </span>
  );
}

/** Ένας χορηγός σαν boarding pass: αριστερά τα στοιχεία του, δεξιά το "στέλεχος" με θέση/ημερομηνία/link. */
function BoardingPass({
  sponsor,
  tier,
  index,
}: {
  sponsor: Sponsor;
  tier: SponsorTier;
  index: number;
}) {
  const href = getHref(sponsor.url);

  return (
    <article className={`bpass bpass--${tier.size} reveal`}>
      <div className="bpass__main">
        <header className="bpass__head">
          <span className="bpass__tier">{tier.name}</span>
          <Plane className="bpass__plane" aria-hidden />
        </header>

        <div className="bpass__logo">
          {sponsor.logo ? (
            <img src={sponsor.logo} alt={sponsor.name} loading="lazy" draggable={false} />
          ) : (
            <span className="bpass__logo-text">{sponsor.name}</span>
          )}
        </div>

        <p className="bpass__label">{t.passenger}</p>
        <h3 className="bpass__name">{sponsor.name}</h3>

        <div className="bpass__block">
          <p className="bpass__label">{t.about}</p>
          <p className="bpass__desc">{sponsor.description}</p>
        </div>

        <div className="bpass__block">
          <p className="bpass__label">{t.contribution}</p>
          {sponsor.contribution.length > 0 ? (
            <ul className="bpass__contrib">
              {sponsor.contribution.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="bpass__desc bpass__desc--tbd">{t.contributionTbd}</p>
          )}
        </div>
      </div>

      <div className="bpass__stub">
        <dl className="bpass__facts">
          <div>
            <dt className="bpass__label">{t.seat}</dt>
            <dd className="bpass__seat">{seatOf(tier, index)}</dd>
          </div>
          <div>
            <dt className="bpass__label">{t.since}</dt>
            <dd className="bpass__value">{sponsor.since}</dd>
          </div>
          <div>
            <dt className="bpass__label">{t.zone}</dt>
            <dd className="bpass__value">{tier.zone}</dd>
          </div>
        </dl>

        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="bpass__link"
            aria-label={`${sponsor.name} — ${t.website} ${t.opensNewTab}`}
          >
            {t.website}
            <ArrowUpRight className="size-4" aria-hidden />
          </a>
        ) : (
          <span className="bpass__link is-disabled">{t.websiteTbd}</span>
        )}

        <Barcode seed={sponsor.id} />
      </div>
    </article>
  );
}

/** Κάρτα για κατηγορία χωρίς χορηγούς ακόμα: "η θέση είναι ελεύθερη". */
function EmptySeat() {
  return (
    <div className="bpass-empty reveal">
      <span className="bpass-empty__seat" aria-hidden />
      <div>
        <h3 className="bpass-empty__title">{t.emptySeatTitle}</h3>
        <p className="bpass-empty__text">{t.emptySeatText}</p>
      </div>
      <a href={`#${SPONSORS_SECTION_IDS.become}`} className="bpass-empty__cta">
        {t.emptySeatCta}
      </a>
    </div>
  );
}

/** Όλες οι κατηγορίες, η μία κάτω από την άλλη — όπως οι ζώνες της καμπίνας από τη μύτη ως την ουρά. */
export function SponsorTiers() {
  return (
    <div className="sponsor-tiers">
      {SPONSOR_TIERS.map((tier) => (
        <section
          key={tier.id}
          id={`tier-${tier.id}`}
          className="sponsor-tier"
          style={{ "--tier": tier.color } as CSSProperties}
          aria-labelledby={`tier-${tier.id}-title`}
        >
          <header className="sponsor-tier__head reveal">
            <span className="sponsor-tier__zone">
              ZONE <strong>{tier.zone}</strong>
            </span>
            <div>
              <h2 id={`tier-${tier.id}-title`} className="sponsor-tier__title">
                {tier.name}
              </h2>
              <p className="sponsor-tier__tagline">{tier.tagline}</p>
            </div>
            <span className="sponsor-tier__count">{t.seatsLabel(tier.sponsors.length)}</span>
          </header>

          {tier.sponsors.length > 0 ? (
            <div className={`sponsor-tier__grid sponsor-tier__grid--${tier.size}`}>
              {tier.sponsors.map((sponsor, i) => (
                <BoardingPass key={sponsor.id} sponsor={sponsor} tier={tier} index={i} />
              ))}
            </div>
          ) : (
            <EmptySeat />
          )}
        </section>
      ))}
    </div>
  );
}

import { SectionHead } from "@/components/common/SectionHead/SectionHead";
import { aboutData } from "@/data/homeData";

// Στυλ: AboutSection.css (φορτώνεται από styles/global.css)

export function AboutSection() {
  const { international } = aboutData;

  return (
    <section id={aboutData.id} className="px-5 py-16 md:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
        <div>
          <SectionHead
            kicker={aboutData.kicker}
            title={aboutData.title}
            subtitle={aboutData.subtitle}
          />
          {/* Στοιχεία παραρτήματος — ίδιο στυλ με τις κάρτες της EUROAVIA International */}
          <div className="reveal mb-8 grid grid-cols-3 gap-3 text-center">
            {aboutData.facts.map((fact) => (
              <div key={fact.label} className="rounded-2xl border border-border px-2 py-4 sm:p-4">
                <p className="font-display text-lg font-extrabold text-gradient sm:text-2xl">
                  {fact.value}
                </p>
                <p className="label-mono mt-1 text-[0.6rem] text-muted-foreground">{fact.label}</p>
              </div>
            ))}
          </div>
          <div className="space-y-4">
            {aboutData.pillars.map(({ icon: Icon, title, text }) => (
              <div key={title} className="reveal flex items-start gap-4">
                <Icon className="mt-1 h-6 w-6 shrink-0 text-primary" />
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="text-muted-foreground">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="reveal relative">
          <div className="about-orbit absolute hidden md:block -inset-10 rounded-full border border-dashed border-accent/30" />
          <div className="about-orbit-slow absolute hidden md:block -inset-20 rounded-full border border-primary/20" />
          <img
            loading="lazy"
            decoding="async"
            src={aboutData.image}
            alt={aboutData.imageAlt}
            className="relative aspect-[4/3] w-full rounded-3xl border border-border object-cover"
          />
        </div>
      </div>

      <div className="reveal glass relative mx-auto mt-12 max-w-6xl overflow-hidden rounded-3xl p-6 md:mt-20 md:p-10">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-plasma-gradient opacity-15 blur-3xl" />
        <div className="relative grid gap-8 md:grid-cols-[auto_1fr] md:items-center">
          <img
            loading="lazy"
            decoding="async"
            src={international.logo}
            alt={international.logoAlt}
            width={1166}
            height={589}
            className="h-12 w-auto md:h-16"
          />
          <div>
            <p className="label-mono text-accent">{international.kicker}</p>
            <h3 className="mt-2 text-xl font-semibold md:text-2xl">{international.title}</h3>
            <p className="mt-3 text-muted-foreground">{international.text}</p>
          </div>
        </div>
        <div className="relative mt-8 grid grid-cols-2 gap-3 text-center md:grid-cols-4">
          {international.stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-border p-4">
              <p className="font-display text-2xl font-extrabold text-gradient">{stat.value}</p>
              <p className="label-mono mt-1 text-[0.6rem] text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

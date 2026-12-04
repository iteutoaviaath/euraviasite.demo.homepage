import { Highlight } from "@/components/common/Highlight/Highlight";
import { SectionHead } from "@/components/common/SectionHead/SectionHead";
import { hermesData } from "@/data/homeData";

export function HermesSection() {
  const AwardIcon = hermesData.award.icon;

  return (
    <section id={hermesData.id} className="px-5 py-16 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHead
          tone="text-primary"
          kicker={hermesData.kicker}
          title={<Highlight text={hermesData.title} className="text-primary" />}
          subtitle={hermesData.subtitle}
        />

        <div className="grid gap-6 md:grid-cols-2">
          <div className="reveal relative overflow-hidden rounded-3xl border border-border md:row-span-2">
            <img
              loading="lazy"
              decoding="async"
              src={hermesData.mainImage}
              alt={hermesData.mainImageAlt}
              className="h-full h-72 w-full object-cover md:h-full md:min-h-[460px]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-void via-void/30 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-thrust-gradient px-3 py-1 text-sm font-bold text-primary-foreground">
                <AwardIcon className="h-4 w-4" /> {hermesData.award.label}
              </div>
              <p className="mt-3 text-muted-foreground">{hermesData.awardText}</p>
            </div>
          </div>

          <div className="reveal overflow-hidden rounded-3xl border border-border">
            <img
              loading="lazy"
              decoding="async"
              src={hermesData.secondaryImage}
              alt={hermesData.secondaryImageAlt}
              className="h-56 w-full object-cover transition-transform duration-1000 hover:scale-110"
            />
          </div>

          <div className="reveal glass rounded-3xl p-7">
            <p className="label-mono text-primary">{hermesData.acc.kicker}</p>
            <h3 className="mt-2 text-2xl font-semibold">{hermesData.acc.title}</h3>
            <ul className="mt-4 space-y-3 text-muted-foreground">
              {hermesData.acc.points.map((point) => (
                <li key={point.label}>
                  <b className="text-foreground">{point.label}</b> {point.text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

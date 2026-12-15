import { Highlight } from "@/components/common/Highlight/Highlight";
import { SectionHead } from "@/components/common/SectionHead/SectionHead";
import { quadData } from "@/data/homeData";

// Στυλ: QuadSection.css (φορτώνεται από styles/global.css)

export function QuadSection() {
  return (
    <section id={quadData.id} className="px-5 py-16 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHead
          kicker={quadData.kicker}
          title={<Highlight text={quadData.title} className="text-accent" />}
          subtitle={quadData.subtitle}
        />

        <div className="grid gap-6 lg:grid-cols-5">
          <div className="reveal relative overflow-hidden rounded-3xl border border-border lg:col-span-2">
            <img
              loading="lazy"
              decoding="async"
              src={quadData.image}
              alt={quadData.imageAlt}
              className="h-full h-72 w-full object-cover md:h-full md:min-h-[420px]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-void/80 to-transparent" />
            {/* Το πλαίσιο έχει το ύψος της φωτό και κινείται με transform· η γραμμή είναι στην κορυφή του */}
            <div className="quad-scan-line pointer-events-none absolute inset-0">
              <div className="absolute inset-x-0 top-0 h-px bg-accent shadow-[0_0_20px_2px] shadow-accent" />
            </div>
            <div className="absolute left-4 top-4 label-mono glass rounded-md px-2 py-1 text-accent">
              {quadData.recLabel}
            </div>
            <p className="absolute bottom-5 left-5 right-5 font-display text-xl font-semibold">
              <Highlight text={quadData.tagline} className="text-accent" />
            </p>
          </div>

          <div className="grid gap-4 lg:col-span-3">
            {quadData.tasks.map(({ icon: Icon, title, text }, n) => (
              <div
                key={title}
                className="reveal glass group flex gap-5 rounded-2xl p-6 transition-colors hover:border-accent/60"
                style={{ transitionDelay: `${n * 100}ms` }}
              >
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-plasma-gradient text-accent-foreground transition-transform group-hover:rotate-12">
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="mt-1 text-muted-foreground">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {quadData.steps.map((step) => (
            <div
              key={step.number}
              className="reveal quad-step group relative overflow-hidden rounded-2xl border border-border p-6 transition-colors hover:border-accent/60"
            >
              {/* Ένας μόνο αριθμός: μεγάλος, με περίγραμμα, στο φόντο της κάρτας */}
              <span aria-hidden="true" className="quad-step-num font-display">
                {step.number}
              </span>
              <span className="relative block h-0.5 w-10 rounded-full bg-plasma-gradient transition-all duration-500 group-hover:w-16" />
              <h3 className="relative mt-4 pr-20 text-xl font-semibold">{step.title}</h3>
              <p className="relative mt-2 pr-6 text-sm text-muted-foreground">{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

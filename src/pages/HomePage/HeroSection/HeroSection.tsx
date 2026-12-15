import { useState } from "react";
import { ArrowRight } from "lucide-react";

import { Highlight } from "@/components/common/Highlight/Highlight";
import { heroData, type Theme } from "@/data/homeData";

// Στυλ: HeroSection.css (φορτώνεται από styles/global.css)

const themeClasses: Record<Theme, { text: string; bar: string; glow: string }> = {
  thrust: { text: "text-primary", bar: "bg-thrust-gradient", glow: "glow-thrust" },
  plasma: { text: "text-accent", bar: "bg-plasma-gradient", glow: "glow-plasma" },
};

export function HeroSection() {
  const [active, setActive] = useState(0);

  return (
    <section className="relative flex flex-col justify-center px-5 pb-10 pt-24 md:min-h-screen md:pb-16 md:pt-32">
      <div className="mx-auto w-full max-w-6xl">
        <h2 className="max-w-4xl text-[2.4rem] font-extrabold leading-[1.05] sm:text-6xl lg:text-7xl">
          <Highlight text={heroData.title} className="text-gradient" />
        </h2>
        <div className="mt-5 flex max-w-2xl gap-4 md:mt-8">
          <span aria-hidden className="w-1 shrink-0 rounded-full bg-thrust-gradient" />
          <div>
            <p className="text-lg font-bold leading-snug text-foreground md:text-2xl">
              {heroData.organization}
            </p>
            <p className="mt-2 text-base text-muted-foreground md:text-lg">{heroData.subtitle}</p>
          </div>
        </div>

        <div
          id={heroData.projectsId}
          className="mt-8 grid gap-3 md:mt-12 md:flex md:h-[520px] md:flex-row md:gap-4"
        >
          {heroData.crafts.map((craft, i) => {
            const t = themeClasses[craft.theme];
            const isActive = active === i;
            return (
              <button
                type="button"
                key={craft.name}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => document.getElementById(craft.targetId)?.scrollIntoView()}
                className={`group relative h-56 overflow-hidden rounded-3xl border border-border text-left transition-all duration-700 ease-out sm:h-72 md:h-auto ${isActive ? "md:flex-[2.2]" : "md:flex-1"} ${t.glow}`}
              >
                <img
                  loading="lazy"
                  decoding="async"
                  src={craft.img}
                  alt={craft.name}
                  style={craft.imgPosition ? { objectPosition: craft.imgPosition } : undefined}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.5s] group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-void via-void/40 to-transparent" />
                <div className="absolute left-5 top-5 flex items-center gap-2">
                  <span className={`label-mono glass rounded-full px-3 py-1 ${t.text}`}>
                    {craft.tag}
                  </span>
                </div>
                <div className="absolute inset-x-0 bottom-0 p-5 md:p-8">
                  <h2 className="text-2xl font-extrabold sm:text-5xl">{craft.name}</h2>
                  <p className="mt-1 text-sm font-semibold md:hidden">{craft.stat}</p>
                  <div
                    className={`mt-4 hidden overflow-hidden transition-all duration-700 md:block ${isActive ? "max-h-40 opacity-100" : "max-h-0 opacity-0"}`}
                  >
                    <p className="max-w-md text-muted-foreground">{craft.desc}</p>
                    <p className="mt-4 inline-flex items-center gap-2 font-semibold">
                      {craft.stat} <ArrowRight className="h-4 w-4" />
                    </p>
                  </div>
                  <div
                    className={`mt-3 h-1 rounded-full md:mt-5 ${t.bar} transition-all duration-700 ${isActive ? "w-40" : "w-12"}`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

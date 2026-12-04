import { statsData } from "@/data/homeData";

export function StatsSection() {
  return (
    <section className="px-5 py-8 md:py-16">
      <div className="reveal glass mx-auto grid max-w-6xl grid-cols-2 divide-border rounded-3xl md:grid-cols-4 md:divide-x">
        {statsData.map((stat) => (
          <div key={stat.label} className="p-5 text-center md:p-8">
            <div className="font-display text-3xl font-extrabold text-gradient sm:text-5xl">
              {stat.value}
            </div>
            <div className="label-mono mt-2 text-[0.6rem] text-muted-foreground md:mt-3 md:text-[0.72rem]">
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

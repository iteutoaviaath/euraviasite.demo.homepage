import { Highlight } from "@/components/common/Highlight/Highlight";
import { futureData, type Theme } from "@/data/homeData";

const themeClasses: Record<Theme, { text: string; bar: string }> = {
  thrust: { text: "text-primary", bar: "bg-thrust-gradient" },
  plasma: { text: "text-accent", bar: "bg-plasma-gradient" },
};

export function FutureSection() {
  return (
    <section className="px-5 py-12 md:py-20">
      <div className="reveal mx-auto max-w-6xl">
        <p className="label-mono text-accent">{futureData.kicker}</p>
        <h2 className="mt-2 text-2xl font-extrabold md:text-4xl">{futureData.title}</h2>

        <div className="mt-6 grid gap-3 md:grid-cols-2 md:gap-4">
          {futureData.goals.map(({ icon: Icon, theme, title, text }) => (
            <div
              key={title}
              className="glass relative flex items-center gap-4 overflow-hidden rounded-2xl p-4 md:p-6"
            >
              <span className={`absolute inset-y-0 left-0 w-1 ${themeClasses[theme].bar}`} />
              <Icon className={`h-6 w-6 shrink-0 ${themeClasses[theme].text}`} />
              <div className="min-w-0">
                <h3 className="font-sans text-base font-bold md:text-lg">{title}</h3>
                <p className="text-sm text-muted-foreground">
                  <Highlight text={text} as="b" className="text-foreground" />
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

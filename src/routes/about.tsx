import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import storyImg from "@/assets/farm-story.jpg";
import heroImg from "@/assets/hero-farm.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Our farm story — Harvest & Hearth" },
      { name: "description", content: "Three generations of natural, organic farming — meet the family behind Harvest & Hearth." },
      { property: "og:title", content: "Our farm story — Harvest & Hearth" },
      { property: "og:description", content: "Three generations of natural, organic farming." },
    ],
  }),
  component: About,
});

function About() {
  return (
    <SiteLayout>
      <section className="container-farm py-12">
        <span className="chip-organic">Our story</span>
        <h1 className="font-display text-4xl sm:text-6xl mt-3 max-w-3xl">
          A working family farm — not a supermarket.
        </h1>
        <p className="mt-5 text-muted-foreground max-w-2xl text-lg">
          For three generations, our family has grown food the way food should be grown: slowly, seasonally, and with respect for the soil.
        </p>

        <img src={heroImg} alt="Our farm at golden hour" width={1600} height={1100} loading="lazy" className="mt-10 rounded-[2rem] w-full object-cover aspect-[16/8]" />

        <div className="mt-14 grid gap-10 md:grid-cols-2 items-center">
          <img src={storyImg} alt="Fresh carrots from the field" width={1200} height={900} loading="lazy" className="rounded-[2rem] object-cover aspect-[4/3]" />
          <div>
            <h2 className="font-display text-3xl">How we grow</h2>
            <p className="mt-3 text-muted-foreground">
              We use natural composts, cover crops and crop rotation to keep soil alive and productive. No chemical pesticides, no synthetic fertilizers.
            </p>
            <p className="mt-3 text-muted-foreground">
              Every crop is harvested by hand, sorted the same morning, and packed for delivery within 24 hours. The result is produce that actually tastes like itself.
            </p>
          </div>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {[
            { n: "12", l: "Partner growers" },
            { n: "180+", l: "Varieties grown" },
            { n: "2000+", l: "Families served weekly" },
          ].map((s) => (
            <div key={s.l} className="surface-card p-6">
              <div className="font-display text-4xl text-primary">{s.n}</div>
              <div className="text-sm text-muted-foreground mt-1">{s.l}</div>
            </div>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}

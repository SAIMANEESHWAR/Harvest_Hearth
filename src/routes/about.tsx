import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { StorePageSkeleton } from "@/components/site/LoadingSkeletons";
import { getSiteSettings } from "@/api/site";
import storyImg from "@/assets/farm-story.jpg";
import heroImg from "@/assets/hero-farm.jpg";

export const Route = createFileRoute("/about")({
  pendingComponent: StorePageSkeleton,
  loader: () => getSiteSettings(),
  head: ({ loaderData }) => ({
    meta: [
      { title: `Our farm story — ${loaderData?.businessName ?? "Harvest & Hearth"}` },
      { name: "description", content: loaderData?.aboutIntro?.slice(0, 155) ?? "" },
    ],
  }),
  component: About,
});

function About() {
  const site = Route.useLoaderData();

  return (
    <SiteLayout>
      <section className="container-farm py-12">
        <span className="chip-organic">Our story</span>
        <h1 className="font-display text-4xl sm:text-6xl mt-3 max-w-3xl">
          A working family farm — not a supermarket.
        </h1>
        <p className="mt-5 text-muted-foreground max-w-2xl text-lg">{site.aboutIntro}</p>

        <img
          src={heroImg}
          alt="Our farm at golden hour"
          width={1600}
          height={1100}
          loading="lazy"
          className="mt-10 rounded-[2rem] w-full object-cover aspect-[16/8]"
        />

        <div className="mt-14 grid gap-10 md:grid-cols-2 items-center">
          <img
            src={storyImg}
            alt="Fresh produce from the field"
            width={1200}
            height={900}
            loading="lazy"
            className="rounded-[2rem] object-cover aspect-[4/3]"
          />
          <div>
            <h2 className="font-display text-3xl">How we grow</h2>
            <p className="mt-3 text-muted-foreground">{site.aboutBody1}</p>
            <p className="mt-3 text-muted-foreground">{site.aboutBody2}</p>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Leaf, Sprout, Truck, ShieldCheck, HeartHandshake, Sun } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ProductCard } from "@/components/site/ProductCard";
import { EmptyState } from "@/components/site/EmptyState";
import { HomeFeaturedSkeleton } from "@/components/site/LoadingSkeletons";
import { getCategories, getProducts } from "@/api/catalog";
import { getSiteSettings } from "@/api/site";
import heroImg from "@/assets/hero-farm.jpg";
import storyImg from "@/assets/farm-story.jpg";

export const Route = createFileRoute("/")({
  pendingComponent: HomeFeaturedSkeleton,
  loader: async () => {
    const [categories, products, site] = await Promise.all([
      getCategories(),
      getProducts(),
      getSiteSettings(),
    ]);
    return { categories, products, site };
  },
  head: ({ loaderData }) => {
    const name = loaderData?.site.businessName ?? "Harvest & Hearth";
    return {
      meta: [
        { title: `${name} — Fresh Organic Produce, Farm to Home` },
        { name: "description", content: loaderData?.site.heroSubtitle ?? "" },
        { property: "og:title", content: `${name} — Fresh from our farm to your home` },
        { property: "og:description", content: loaderData?.site.tagline ?? "" },
      ],
    };
  },
  component: Home,
});

function Home() {
  const { categories, products, site } = Route.useLoaderData();
  const featured = products.filter((p) => p.featured).slice(0, 8);
  const seasonal = products.filter((p) => p.seasonal).slice(0, 4);

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="container-farm pt-8 md:pt-14 pb-16 md:pb-24 grid gap-10 lg:grid-cols-[1.05fr_1fr] items-center">
          <div>
            <span className="chip-organic mb-5">
              <Leaf className="h-3 w-3" /> {site.heroEyebrow}
            </span>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl leading-[1.02] tracking-tight">
              <span className="font-accent italic font-semibold text-leaf">{site.heroAccent1}</span>{" "}
              <span className="not-italic font-normal">{site.heroMiddle}</span>{" "}
              <span className="font-accent italic font-semibold text-leaf">{site.heroAccent2}</span>
              <br /> <span className="not-italic font-normal">{site.heroLine2}</span>
            </h1>
            <p className="mt-5 text-lg text-muted-foreground max-w-xl">{site.heroSubtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-6 py-3 font-medium hover:bg-primary/90 transition"
              >
                Shop the harvest <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background/70 backdrop-blur px-6 py-3 font-medium hover:bg-secondary transition"
              >
                Our farm story
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-4 max-w-md">
              {[
                { n: "24h", l: "From harvest" },
                { n: "2", l: "Locations" },
                { n: "100%", l: "Naturally grown" },
              ].map((s) => (
                <div key={s.l}>
                  <div className="font-display text-3xl text-primary">{s.n}</div>
                  <div className="text-xs text-muted-foreground mt-1">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-6 rounded-[3rem] bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--sun)_35%,transparent),transparent)]" />
            <img
              src={heroImg}
              alt="Golden hour on our organic farm with freshly harvested vegetables"
              width={1600}
              height={1100}
              className="relative rounded-[2rem] shadow-[0_30px_80px_-40px_color-mix(in_oklab,var(--forest)_60%,transparent)] object-cover aspect-[4/3]"
            />
            <div className="absolute -bottom-5 -left-5 surface-card px-4 py-3 hidden sm:flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground">
                <Sun className="h-5 w-5" />
              </span>
              <div>
                <div className="text-xs text-muted-foreground">Harvested today</div>
                <div className="font-medium text-sm">Tomatoes · Basil · Kale</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-farm py-14">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl">Shop by category</h2>
            <p className="text-muted-foreground mt-2">Aisles of goodness, grown by us or our farming neighbors.</p>
          </div>
          <Link to="/shop" className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            All products <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => (
            <Link
              key={c.slug}
              to="/shop"
              search={{ category: c.slug }}
              className="group surface-card overflow-hidden aspect-[4/5] relative flex items-end"
            >
              <img
                src={c.image}
                alt={c.name}
                loading="lazy"
                width={800}
                height={800}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <div className="relative p-3 text-white">
                <div className="font-display text-lg leading-tight">{c.name}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="container-farm py-14">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <span className="chip-organic mb-2">This week's pick</span>
            <h2 className="font-display text-3xl sm:text-4xl mt-2">Featured harvest</h2>
          </div>
          <Link to="/shop" className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {featured.length === 0 ? (
          <EmptyState
            kind="tomato"
            title="Harvest coming soon"
            description="We're stocking the baskets. Browse categories or send a bulk request meanwhile."
            action={
              <Link
                to="/contact"
                className="inline-flex rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium"
              >
                Bulk requests
              </Link>
            }
          />
        ) : (
          <div className="grid gap-5 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Why us */}
      <section className="container-farm py-14">
        <div className="surface-card p-8 md:p-12 bg-[color-mix(in_oklab,var(--leaf)_10%,var(--cream))]">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl">Why Harvest & Hearth?</h2>
            <p className="mt-3 text-muted-foreground">
              We're a working family farm — not a supermarket. Every basket you order is picked, sorted and packed by the same hands that planted it.
            </p>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              { icon: Sprout, t: "Freshly harvested", d: "Picked at peak ripeness and delivered within 24 hours." },
              { icon: ShieldCheck, t: "Naturally grown", d: "No chemical pesticides. Soil-first, seed-first farming." },
              { icon: Truck, t: "Direct from farm", d: "No middlemen — better prices for you, better income for growers." },
              { icon: HeartHandshake, t: "Support local", d: "We partner with 12 small growers in the region." },
              { icon: Leaf, t: "Quality checked", d: "Every crate is hand-inspected before it leaves the farm." },
              { icon: Sun, t: "Grown with care", d: "Rain-fed fields, composted soils, real seasons." },
            ].map((x) => (
              <div key={x.t} className="flex items-start gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground shrink-0">
                  <x.icon className="h-5 w-5" />
                </span>
                <div>
                  <div className="font-semibold">{x.t}</div>
                  <div className="text-sm text-muted-foreground">{x.d}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Farm story */}
      <section className="container-farm py-14 grid gap-10 lg:grid-cols-2 items-center">
        <img
          src={storyImg}
          alt="Farmer's hands holding freshly pulled rainbow carrots"
          loading="lazy"
          width={1200}
          height={900}
          className="rounded-[2rem] object-cover aspect-[4/3] w-full"
        />
        <div>
          <span className="chip-organic">Our story</span>
          <h2 className="font-display text-3xl sm:text-4xl mt-3">{site.storyHeading}</h2>
          <p className="mt-4 text-muted-foreground">{site.storyTeaser}</p>
          <Link to="/about" className="inline-flex items-center gap-1 mt-6 text-primary font-medium hover:underline">
            Read our full story <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Seasonal */}
      {seasonal.length > 0 && (
        <section className="container-farm py-14">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <span className="chip-organic mb-2"><Sun className="h-3 w-3" /> In season now</span>
              <h2 className="font-display text-3xl sm:text-4xl mt-2">Peak season picks</h2>
            </div>
          </div>
          <div className="grid gap-5 grid-cols-2 md:grid-cols-4">
            {seasonal.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* Locations */}
      <section className="container-farm py-14">
        <h2 className="font-display text-3xl sm:text-4xl mb-8">Farm & market</h2>
        <div className="grid gap-5 md:grid-cols-2">
          {site.locations.map((s) => (
            <div key={s.id} className="surface-card p-6">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                {s.type === "farm" ? "Farm" : "Market"}
              </div>
              <div className="font-display text-xl mt-1">{s.name}</div>
              <div className="text-sm text-muted-foreground mt-2">{s.address}</div>
              <div className="text-sm mt-3">{s.hours}</div>
              <div className="text-sm text-muted-foreground">{s.phone}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="container-farm py-14">
        <div className="surface-card p-8 md:p-12 text-center bg-primary text-primary-foreground border-transparent">
          <h2 className="font-display text-3xl sm:text-4xl">Get harvest updates</h2>
          <p className="mt-3 opacity-90 max-w-xl mx-auto">
            New crops, seasonal drops and occasional recipe cards from our kitchen. No spam — we're too busy in the fields.
          </p>
          <form
            onSubmit={(e) => { e.preventDefault(); }}
            className="mt-6 flex flex-col sm:flex-row gap-2 max-w-lg mx-auto"
          >
            <input
              type="email"
              required
              aria-label="Email address"
              placeholder="you@example.com"
              className="flex-1 rounded-full px-5 py-3 text-foreground bg-background outline-none focus:ring-2 focus:ring-accent"
            />
            <button className="rounded-full bg-accent text-accent-foreground px-6 py-3 font-medium hover:opacity-90">
              Subscribe
            </button>
          </form>
          <div className="mt-4 text-xs opacity-80">Or <a href={`https://wa.me/${site.whatsapp}`} className="underline">message us on WhatsApp</a></div>
        </div>
      </section>
    </SiteLayout>
  );
}

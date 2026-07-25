import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Phone, Clock, ArrowRight } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { stores } from "@/data/catalog";

export const Route = createFileRoute("/stores")({
  head: () => ({
    meta: [
      { title: "Our stores — Harvest & Hearth" },
      { name: "description", content: "Visit our two neighborhood stores for the freshest organic produce, straight from the farm." },
      { property: "og:title", content: "Visit our stores — Harvest & Hearth" },
      { property: "og:description", content: "Two neighborhood stores stocked daily from our organic farm." },
    ],
  }),
  component: Stores,
});

function Stores() {
  return (
    <SiteLayout>
      <section className="container-farm py-12">
        <h1 className="font-display text-4xl sm:text-6xl">Our stores</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl">
          Two neighborhood stores, stocked fresh every morning from the farm. Come say hello.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {stores.map((s) => (
            <div key={s.id} className="surface-card p-7">
              <div className="font-display text-2xl">{s.name}</div>
              <div className="mt-4 flex gap-2 text-sm">
                <MapPin className="h-4 w-4 shrink-0 text-primary mt-0.5" /> {s.address}
              </div>
              <div className="mt-2 flex gap-2 text-sm">
                <Phone className="h-4 w-4 shrink-0 text-primary mt-0.5" /> {s.phone}
              </div>
              <div className="mt-2 flex gap-2 text-sm">
                <Clock className="h-4 w-4 shrink-0 text-primary mt-0.5" /> {s.hours}
              </div>
              <div className="mt-5">
                <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Delivery areas</div>
                <div className="flex flex-wrap gap-2">
                  {s.areas.map((a) => (
                    <span key={a} className="text-xs rounded-full bg-secondary px-2.5 py-1 text-secondary-foreground">{a}</span>
                  ))}
                </div>
              </div>
              <a href={s.mapsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 mt-6 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:bg-primary/90">
                Get directions <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}

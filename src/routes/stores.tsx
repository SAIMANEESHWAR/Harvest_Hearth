import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Phone, Clock } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { StorePageSkeleton } from "@/components/site/LoadingSkeletons";
import { getSiteSettings } from "@/api/site";

export const Route = createFileRoute("/stores")({
  pendingComponent: StorePageSkeleton,
  loader: () => getSiteSettings(),
  head: ({ loaderData }) => ({
    meta: [
      { title: `Farm & market — ${loaderData?.businessName ?? "Harvest & Hearth"}` },
      {
        name: "description",
        content: "Visit our farm and market locations for fresh organic produce.",
      },
    ],
  }),
  component: Stores,
});

function Stores() {
  const site = Route.useLoaderData();

  return (
    <SiteLayout>
      <section className="container-farm py-12">
        <h1 className="font-display text-4xl sm:text-6xl">Farm & market</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl">
          Come say hello at the farm or pick up at our market.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {site.locations.map((s) => (
            <div key={s.id} className="surface-card p-7">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                {s.type === "farm" ? "Farm" : "Market"}
              </div>
              <div className="font-display text-2xl mt-1">{s.name}</div>
              <div className="mt-4 flex gap-2 text-sm">
                <MapPin className="h-4 w-4 shrink-0 text-primary mt-0.5" /> {s.address}
              </div>
              <div className="mt-2 flex gap-2 text-sm">
                <Phone className="h-4 w-4 shrink-0 text-primary mt-0.5" /> {s.phone}
              </div>
              <div className="mt-2 flex gap-2 text-sm">
                <Clock className="h-4 w-4 shrink-0 text-primary mt-0.5" /> {s.hours}
              </div>
            </div>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}

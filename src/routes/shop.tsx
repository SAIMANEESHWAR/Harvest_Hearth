import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { Search, SlidersHorizontal } from "lucide-react";
import { useMemo } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ProductCard } from "@/components/site/ProductCard";
import { EmptyState } from "@/components/site/EmptyState";
import { ShopPageSkeleton } from "@/components/site/LoadingSkeletons";
import { getCategories, getProducts } from "@/api/catalog";
import { cn } from "@/lib/utils";

const searchSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  sort: z.enum(["recommended", "newest", "price-asc", "price-desc"]).optional(),
  organic: z.boolean().optional(),
  seasonal: z.boolean().optional(),
});

export const Route = createFileRoute("/shop")({
  validateSearch: (s) => searchSchema.parse(s),
  pendingComponent: ShopPageSkeleton,
  loader: async () => {
    const [categories, products] = await Promise.all([getCategories(), getProducts()]);
    return { categories, products };
  },
  head: () => ({
    meta: [
      { title: "Shop fresh organic produce — Harvest & Hearth" },
      {
        name: "description",
        content:
          "Browse fresh vegetables, fruits, greens, herbs and pantry staples from our organic farm. Filter by category, price and season.",
      },
      { property: "og:title", content: "Shop the harvest — Harvest & Hearth" },
      { property: "og:description", content: "Fresh organic produce, delivered within 24 hours of harvest." },
    ],
  }),
  component: Shop,
});

function Shop() {
  const { categories, products } = Route.useLoaderData();
  const { q, category, sort, organic, seasonal } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });

  const set = (patch: Record<string, unknown>) =>
    navigate({ search: (prev: Record<string, unknown>) => ({ ...prev, ...patch }) });

  const filtered = useMemo(() => {
    let list = products.slice();
    if (category) list = list.filter((p) => p.category === category);
    if (organic) list = list.filter((p) => p.organic);
    if (seasonal) list = list.filter((p) => p.seasonal);
    if (q) {
      const needle = q.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(needle) ||
          p.categoryName.toLowerCase().includes(needle) ||
          p.description.toLowerCase().includes(needle),
      );
    }
    switch (sort) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        break;
      default:
        break;
    }
    return list;
  }, [products, q, category, sort, organic, seasonal]);

  return (
    <SiteLayout>
      <section className="container-farm py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl sm:text-5xl">The Shop</h1>
            <p className="text-muted-foreground mt-2">{filtered.length} fresh items ready to harvest.</p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={q ?? ""}
              onChange={(e) => set({ q: e.target.value || undefined })}
              placeholder="Search vegetables, fruits, herbs…"
              className="w-full rounded-full bg-card border border-border pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
          <aside className="surface-card p-5 h-fit lg:sticky lg:top-24">
            <div className="flex items-center gap-2 mb-4">
              <SlidersHorizontal className="h-4 w-4 text-primary" />
              <div className="font-display text-lg">Filters</div>
            </div>

            <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Category</div>
            <div className="flex flex-col">
              <button
                onClick={() => set({ category: undefined })}
                className={cn(
                  "text-left px-2 py-1.5 rounded-md text-sm hover:bg-secondary",
                  !category && "bg-secondary text-primary font-medium",
                )}
              >
                All categories
              </button>
              {categories.map((c) => (
                <button
                  key={c.slug}
                  onClick={() => set({ category: c.slug })}
                  className={cn(
                    "text-left px-2 py-1.5 rounded-md text-sm hover:bg-secondary",
                    category === c.slug && "bg-secondary text-primary font-medium",
                  )}
                >
                  {c.name}
                </button>
              ))}
            </div>

            <div className="text-xs uppercase tracking-wider text-muted-foreground mt-5 mb-2">Attributes</div>
            <label className="flex items-center gap-2 py-1 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={!!organic}
                onChange={(e) => set({ organic: e.target.checked || undefined })}
              />
              Organic only
            </label>
            <label className="flex items-center gap-2 py-1 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={!!seasonal}
                onChange={(e) => set({ seasonal: e.target.checked || undefined })}
              />
              In season
            </label>

            {(category || organic || seasonal || q) && (
              <button
                onClick={() => navigate({ search: {} })}
                className="mt-5 w-full rounded-full border border-border py-2 text-sm hover:bg-secondary"
              >
                Clear all
              </button>
            )}
          </aside>

          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm text-muted-foreground">
                {category ? categories.find((c) => c.slug === category)?.name : "All products"}
              </div>
              <select
                value={sort ?? "recommended"}
                onChange={(e) =>
                  set({ sort: e.target.value === "recommended" ? undefined : e.target.value })
                }
                className="rounded-full bg-card border border-border px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="recommended">Recommended</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
              </select>
            </div>

            {filtered.length === 0 ? (
              <EmptyState
                kind={products.length === 0 ? "products" : "salad"}
                title={products.length === 0 ? "No products yet" : "No matches"}
                description={
                  products.length === 0
                    ? "Fresh harvest is on the way. Check back soon or ask us about bulk requests."
                    : "Try clearing filters or searching for something else."
                }
                action={
                  products.length === 0 ? (
                    <Link
                      to="/contact"
                      className="inline-flex rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium"
                    >
                      Request bulk order
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => set({ q: undefined, category: undefined, organic: undefined, seasonal: undefined })}
                      className="inline-flex rounded-full border border-border px-5 py-2.5 text-sm font-medium hover:bg-secondary"
                    >
                      Clear filters
                    </button>
                  )
                }
              />
            ) : (
              <div className="grid gap-5 grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {filtered.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

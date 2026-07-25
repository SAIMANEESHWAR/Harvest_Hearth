import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ProductCard } from "@/components/site/ProductCard";
import { EmptyState } from "@/components/site/EmptyState";
import { ProductGridSkeleton } from "@/components/site/LoadingSkeletons";
import { getProductsByIds } from "@/api/catalog";
import type { Product } from "@/lib/types";
import { useShop } from "@/store/shop";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title: "Your wishlist — Harvest & Hearth" },
      {
        name: "description",
        content: "Products you've saved for later from our organic farm shop.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Wishlist,
});

function Wishlist() {
  const user = useShop((s) => s.user);
  const wishlist = useShop((s) => s.wishlist);
  const [saved, setSaved] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const products =
          user && wishlist.length ? await getProductsByIds({ data: { ids: wishlist } }) : [];
        if (!cancelled) setSaved(products);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [wishlist, user]);

  if (!user) {
    return (
      <SiteLayout>
        <section className="container-farm py-16 max-w-lg mx-auto">
          <EmptyState
            kind="tomato"
            title="Log in to view wishlist"
            description="Saved items stay on your account so you can shop from any device."
            action={
              <Link
                to="/login"
                search={{ redirect: "/wishlist" }}
                className="inline-flex rounded-full bg-primary text-primary-foreground px-6 py-3 font-medium hover:bg-primary/90"
              >
                Log in
              </Link>
            }
          />
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <section className="container-farm py-10">
        <h1 className="font-display text-4xl sm:text-5xl">Your wishlist</h1>
        <p className="text-muted-foreground mt-2">
          {loading
            ? "Loading…"
            : `${saved.length} saved item${saved.length === 1 ? "" : "s"} · ${user.name}`}
        </p>

        {loading ? (
          <div className="mt-8">
            <ProductGridSkeleton count={4} />
          </div>
        ) : saved.length === 0 ? (
          <div className="mt-10 max-w-lg mx-auto">
            <EmptyState
              kind="salad"
              title="Nothing saved yet"
              description="Tap the heart on any product to save it here."
              action={
                <Link
                  to="/shop"
                  className="inline-flex rounded-full bg-primary text-primary-foreground px-6 py-3 font-medium hover:bg-primary/90"
                >
                  Browse the shop
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mt-8 grid gap-5 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {saved.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}

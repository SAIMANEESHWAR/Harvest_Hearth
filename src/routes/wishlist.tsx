import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ProductCard } from "@/components/site/ProductCard";
import { products } from "@/data/catalog";
import { useShop } from "@/store/shop";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title: "Your wishlist — Harvest & Hearth" },
      { name: "description", content: "Products you've saved for later from our organic farm shop." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Wishlist,
});

function Wishlist() {
  const wishlist = useShop((s) => s.wishlist);
  const saved = products.filter((p) => wishlist.includes(p.id));

  return (
    <SiteLayout>
      <section className="container-farm py-10">
        <h1 className="font-display text-4xl sm:text-5xl">Your wishlist</h1>
        <p className="text-muted-foreground mt-2">{saved.length} saved item{saved.length === 1 ? "" : "s"}</p>

        {saved.length === 0 ? (
          <div className="mt-10 surface-card p-10 max-w-md mx-auto text-center">
            <Heart className="h-10 w-10 mx-auto text-primary" />
            <div className="font-display text-2xl mt-4">Nothing saved yet</div>
            <p className="text-muted-foreground mt-2">Tap the heart on any product to save it here.</p>
            <Link to="/shop" className="inline-flex mt-6 rounded-full bg-primary text-primary-foreground px-6 py-3 font-medium hover:bg-primary/90">
              Browse the shop
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {saved.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}

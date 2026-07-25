import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Heart, Leaf, Minus, Plus, ShoppingBag, Sparkles, Truck } from "lucide-react";
import { useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ProductCard } from "@/components/site/ProductCard";
import { ProductDetailSkeleton } from "@/components/site/LoadingSkeletons";
import { getProductBySlug, getProducts } from "@/api/catalog";
import { useShop, formatINR } from "@/store/shop";
import { addToCart, toggleWishlist } from "@/lib/shop-actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/product/$slug")({
  pendingComponent: ProductDetailSkeleton,
  loader: async ({ params }) => {
    const product = await getProductBySlug({ data: { slug: params.slug } });
    if (!product) throw notFound();
    const related = (await getProducts({ data: { category: product.category } }))
      .filter((p) => p.id !== product.id)
      .slice(0, 4);
    return { product, related };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Product not found" }, { name: "robots", content: "noindex" }] };
    }
    const { product } = loaderData;
    const title = `${product.name} — Harvest & Hearth`;
    const desc = product.description.slice(0, 155);
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "product" },
      ],
    };
  },
  component: ProductDetail,
});

function ProductDetail() {
  const { product, related } = Route.useLoaderData();
  const [qty, setQty] = useState(1);
  const wished = useShop((s) => s.wishlist.includes(product.id));

  const discount =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const add = () => {
    void addToCart(
      {
        id: product.id,
        slug: product.slug,
        name: product.name,
        unit: product.unit,
        price: product.price,
        image: product.image,
      },
      qty,
    );
  };

  return (
    <SiteLayout>
      <section className="container-farm py-8">
        <nav className="text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-primary">
            Home
          </Link>{" "}
          <span className="mx-1">/</span>
          <Link to="/shop" className="hover:text-primary">
            Shop
          </Link>{" "}
          <span className="mx-1">/</span>
          <Link
            to="/shop"
            search={{ category: product.category }}
            className="hover:text-primary"
          >
            {product.categoryName}
          </Link>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2">
          <div className="relative">
            <img
              src={product.image}
              alt={product.name}
              width={1200}
              height={1200}
              className="rounded-[2rem] object-cover w-full aspect-square"
            />
            <div className="absolute top-4 left-4 flex flex-col gap-1.5">
              {product.organic && (
                <span className="chip-organic">
                  <Leaf className="h-3 w-3" /> Organic
                </span>
              )}
              {product.seasonal && (
                <span
                  className="chip-organic"
                  style={{
                    background: "color-mix(in oklab, var(--sun) 30%, var(--cream))",
                    color: "var(--earth)",
                    borderColor: "color-mix(in oklab, var(--sun) 55%, transparent)",
                  }}
                >
                  <Sparkles className="h-3 w-3" /> Seasonal
                </span>
              )}
            </div>
          </div>

          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              {product.categoryName}
            </div>
            <h1 className="font-display text-4xl sm:text-5xl mt-2">{product.name}</h1>
            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-display text-3xl text-primary">{formatINR(product.price)}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <>
                  <span className="text-muted-foreground line-through">
                    {formatINR(product.originalPrice)}
                  </span>
                  <span className="rounded-full bg-terracotta/10 text-terracotta text-xs font-semibold px-2 py-1">
                    −{discount}%
                  </span>
                </>
              )}
              <span className="text-sm text-muted-foreground ml-auto">{product.unit}</span>
            </div>

            <p className="mt-5 text-muted-foreground leading-relaxed">{product.description}</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 text-sm">
              <div className="surface-card p-3">
                <div className="text-xs text-muted-foreground">Harvest</div>
                <div className="font-medium">{product.harvestDate}</div>
              </div>
              <div className="surface-card p-3">
                <div className="text-xs text-muted-foreground">Storage</div>
                <div className="font-medium">{product.storage}</div>
              </div>
              <div className="surface-card p-3 sm:col-span-2">
                <div className="text-xs text-muted-foreground">Nutrition</div>
                <div className="font-medium">{product.nutrition}</div>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-border bg-card">
                <button
                  aria-label="Decrease quantity"
                  onClick={() => setQty((v) => Math.max(1, v - 1))}
                  className="grid h-11 w-11 place-items-center rounded-l-full hover:bg-secondary"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <div className="w-10 text-center font-medium">{qty}</div>
                <button
                  aria-label="Increase quantity"
                  onClick={() => setQty((v) => Math.min(product.stock, v + 1))}
                  className="grid h-11 w-11 place-items-center rounded-r-full hover:bg-secondary"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={add}
                className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-6 py-3 font-medium hover:bg-primary/90"
              >
                <ShoppingBag className="h-4 w-4" /> Add to cart
              </button>
              <button
                onClick={() => void toggleWishlist(product.id)}
                className={cn(
                  "grid h-11 w-11 place-items-center rounded-full border border-border hover:bg-secondary",
                  wished && "text-terracotta",
                )}
                aria-label="Toggle wishlist"
              >
                <Heart className={cn("h-5 w-5", wished && "fill-current")} />
              </button>
            </div>

            <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
              <Truck className="h-4 w-4 text-primary" />
              Free delivery over ₹499 · Same-day dispatch before 4 PM
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-16">
            <h2 className="font-display text-3xl mb-6">You may also like</h2>
            <div className="grid gap-5 grid-cols-2 md:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </section>
    </SiteLayout>
  );
}

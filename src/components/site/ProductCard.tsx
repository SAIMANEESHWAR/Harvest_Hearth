import { Link } from "@tanstack/react-router";
import { Heart, Minus, Plus, Sparkles } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/lib/types";
import { addToCart, toggleWishlist } from "@/lib/shop-actions";
import { useShop, formatINR } from "@/store/shop";
import { cn } from "@/lib/utils";

export function ProductCard({ product }: { product: Product }) {
  const wished = useShop((s) => s.wishlist.includes(product.id));
  const maxQty = Math.max(1, product.stock || 99);
  const [qty, setQty] = useState(0);
  const [adding, setAdding] = useState(false);

  const discount =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const onAdd = async () => {
    if (qty < 1) return;
    setAdding(true);
    try {
      const ok = await addToCart(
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
      if (ok) setQty(0);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="group surface-card overflow-hidden flex flex-col transition-all hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-24px_color-mix(in_oklab,var(--forest)_45%,transparent)]">
      <Link
        to="/product/$slug"
        params={{ slug: product.slug }}
        className="relative aspect-square overflow-hidden bg-secondary/50"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          width={800}
          height={800}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.organic && <span className="chip-organic">Organic</span>}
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
        {discount > 0 && (
          <span className="absolute top-2 right-2 rounded-full bg-terracotta/95 text-white text-[11px] font-semibold px-2 py-1">
            −{discount}%
          </span>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            void toggleWishlist(product.id);
          }}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className={cn(
            "absolute bottom-2 right-2 grid h-9 w-9 place-items-center rounded-full bg-background/90 backdrop-blur border border-border transition",
            wished ? "text-terracotta" : "text-foreground/60 hover:text-terracotta",
          )}
        >
          <Heart className={cn("h-4 w-4", wished && "fill-current")} />
        </button>
      </Link>

      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
          {product.categoryName}
        </div>
        <Link
          to="/product/$slug"
          params={{ slug: product.slug }}
          className="font-display text-lg leading-tight hover:text-primary"
        >
          {product.name}
        </Link>
        <div className="text-xs text-muted-foreground">{product.unit}</div>

        <div className="mt-auto pt-2 space-y-2">
          <div className="flex items-baseline gap-2">
            <span className="font-semibold text-lg text-foreground">{formatINR(product.price)}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-muted-foreground line-through">
                {formatINR(product.originalPrice)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-full border border-border bg-background">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={qty <= 0}
                onClick={() => setQty((v) => Math.max(0, v - 1))}
                className="grid h-8 w-8 place-items-center rounded-l-full hover:bg-secondary disabled:opacity-40"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <input
                type="number"
                min={0}
                max={maxQty}
                value={qty}
                aria-label="Quantity"
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (Number.isNaN(n)) return;
                  setQty(Math.min(maxQty, Math.max(0, n)));
                }}
                className="w-9 bg-transparent text-center text-sm outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={qty >= maxQty}
                onClick={() => setQty((v) => Math.min(maxQty, v + 1))}
                className="grid h-8 w-8 place-items-center rounded-r-full hover:bg-secondary disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              type="button"
              disabled={adding || product.stock <= 0 || qty < 1}
              onClick={() => void onAdd()}
              className="flex-1 inline-flex items-center justify-center gap-1 rounded-full bg-primary text-primary-foreground px-3 py-2 text-xs font-medium hover:bg-primary/90 transition disabled:opacity-60"
            >
              <Plus className="h-4 w-4" /> {adding ? "Adding…" : "Add"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

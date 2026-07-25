import { Link } from "@tanstack/react-router";
import { Heart, Minus, Plus, Sparkles } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/lib/types";
import { addToCart, toggleWishlist, updateQty } from "@/lib/shop-actions";
import { useShop, formatINR } from "@/store/shop";
import { cn } from "@/lib/utils";

export function ProductCard({ product }: { product: Product }) {
  const wished = useShop((s) => s.wishlist.includes(product.id));
  const cartQty = useShop((s) => s.cart.find((c) => c.id === product.id)?.quantity ?? 0);
  const maxQty = Math.max(1, product.stock || 99);
  const [busy, setBusy] = useState(false);

  const discount =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const cartItem = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    unit: product.unit,
    price: product.price,
    image: product.image,
  };

  const onAdd = async () => {
    if (product.stock <= 0 || busy) return;
    setBusy(true);
    try {
      await addToCart(cartItem, 1);
    } finally {
      setBusy(false);
    }
  };

  const onChangeQty = async (next: number) => {
    if (busy) return;
    setBusy(true);
    try {
      await updateQty(product.id, Math.min(maxQty, Math.max(0, next)));
    } finally {
      setBusy(false);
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

          {cartQty < 1 ? (
            <button
              type="button"
              disabled={busy || product.stock <= 0}
              onClick={() => void onAdd()}
              className="w-full inline-flex items-center justify-center gap-1 rounded-full bg-primary text-primary-foreground px-3 py-2.5 text-sm font-medium hover:bg-primary/90 transition disabled:opacity-60"
            >
              <Plus className="h-4 w-4" /> {busy ? "Adding…" : "Add"}
            </button>
          ) : (
            <div className="inline-flex w-full items-center justify-between rounded-full border border-border bg-background">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={busy}
                onClick={() => void onChangeQty(cartQty - 1)}
                className="grid h-10 w-10 place-items-center rounded-l-full hover:bg-secondary disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-8 text-center text-sm font-semibold tabular-nums">{cartQty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={busy || cartQty >= maxQty}
                onClick={() => void onChangeQty(cartQty + 1)}
                className="grid h-10 w-10 place-items-center rounded-r-full hover:bg-secondary disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

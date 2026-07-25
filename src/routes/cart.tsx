import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { useShop, cartTotals, formatINR } from "@/store/shop";
import { clearCart, removeFromCart, updateQty } from "@/lib/shop-actions";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your cart — Harvest & Hearth" },
      { name: "description", content: "Review your basket of fresh organic produce." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Cart,
});

function Cart() {
  const user = useShop((s) => s.user);
  const cart = useShop((s) => s.cart);
  const { subtotal, delivery, total, itemCount } = cartTotals(cart);

  if (!user) {
    return (
      <SiteLayout>
        <section className="container-farm py-20 text-center">
          <div className="mx-auto surface-card p-10 max-w-md">
            <ShoppingBag className="h-10 w-10 mx-auto text-primary" />
            <h1 className="font-display text-3xl mt-4">Log in to view your cart</h1>
            <p className="text-muted-foreground mt-2">
              Your basket is saved to your account so you can shop from any device.
            </p>
            <Link
              to="/login"
              search={{ redirect: "/cart" }}
              className="inline-flex mt-6 rounded-full bg-primary text-primary-foreground px-6 py-3 font-medium hover:bg-primary/90"
            >
              Log in
            </Link>
          </div>
        </section>
      </SiteLayout>
    );
  }

  if (cart.length === 0) {
    return (
      <SiteLayout>
        <section className="container-farm py-20 text-center">
          <div className="mx-auto surface-card p-10 max-w-md">
            <ShoppingBag className="h-10 w-10 mx-auto text-primary" />
            <h1 className="font-display text-3xl mt-4">Your basket is empty</h1>
            <p className="text-muted-foreground mt-2">Fill it with something fresh from the field.</p>
            <Link
              to="/shop"
              className="inline-flex mt-6 rounded-full bg-primary text-primary-foreground px-6 py-3 font-medium hover:bg-primary/90"
            >
              Start shopping
            </Link>
          </div>
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <section className="container-farm py-10">
        <h1 className="font-display text-4xl sm:text-5xl">Your basket</h1>
        <p className="text-muted-foreground mt-2">
          {itemCount} item{itemCount === 1 ? "" : "s"} · saved to {user.name}&apos;s account
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px] items-start">
          <div className="surface-card divide-y divide-border">
            {cart.map((item) => (
              <div key={item.id} className="p-4 flex gap-4">
                <Link to="/product/$slug" params={{ slug: item.slug }} className="shrink-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="h-24 w-24 rounded-xl object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link
                    to="/product/$slug"
                    params={{ slug: item.slug }}
                    className="font-display text-lg hover:text-primary"
                  >
                    {item.name}
                  </Link>
                  <div className="text-xs text-muted-foreground">{item.unit}</div>
                  <div className="mt-2 font-semibold">{formatINR(item.price)}</div>
                </div>
                <div className="flex flex-col items-end justify-between">
                  <button
                    type="button"
                    onClick={() => void removeFromCart(item.id)}
                    className="text-muted-foreground hover:text-terracotta"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <div className="inline-flex items-center rounded-full border border-border bg-background">
                    <button
                      type="button"
                      onClick={() => void updateQty(item.id, item.quantity - 1)}
                      className="grid h-9 w-9 place-items-center rounded-l-full hover:bg-secondary"
                      aria-label="Decrease"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <div className="w-8 text-center text-sm">{item.quantity}</div>
                    <button
                      type="button"
                      onClick={() => void updateQty(item.id, item.quantity + 1)}
                      className="grid h-9 w-9 place-items-center rounded-r-full hover:bg-secondary"
                      aria-label="Increase"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <div className="p-4 flex justify-between items-center">
              <button
                type="button"
                onClick={() => void clearCart()}
                className="text-sm text-muted-foreground hover:text-terracotta"
              >
                Clear basket
              </button>
              <Link to="/shop" className="text-sm text-primary font-medium hover:underline">
                Continue shopping
              </Link>
            </div>
          </div>

          <aside className="surface-card p-6 lg:sticky lg:top-24">
            <h2 className="font-display text-2xl">Order summary</h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span>{delivery === 0 ? "Free" : formatINR(delivery)}</span>
              </div>
              {delivery > 0 && (
                <div className="text-xs text-muted-foreground">
                  Add {formatINR(499 - subtotal)} more for free delivery.
                </div>
              )}
            </div>
            <div className="mt-4 pt-4 border-t border-border flex justify-between items-baseline">
              <span className="font-semibold">Total</span>
              <span className="font-display text-2xl text-primary">{formatINR(total)}</span>
            </div>
            <Link
              to="/checkout"
              className="mt-5 w-full inline-flex justify-center rounded-full bg-primary text-primary-foreground py-3 font-medium hover:bg-primary/90"
            >
              Proceed to checkout
            </Link>
            <p className="mt-2 text-xs text-muted-foreground text-center">
              Pay on delivery · Confirm on WhatsApp after placing your order.
            </p>
          </aside>
        </div>
      </section>
    </SiteLayout>
  );
}

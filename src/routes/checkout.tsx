import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { SiteLayout } from "@/components/site/SiteLayout";
import { useShop, cartTotals, formatINR } from "@/store/shop";
import { clearCart } from "@/lib/shop-actions";
import { placeOrder } from "@/api/orders";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Harvest & Hearth" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Checkout,
});

function Checkout() {
  const user = useShop((s) => s.user);
  const cart = useShop((s) => s.cart);
  const { subtotal, delivery, total, itemCount } = cartTotals(cart);
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    email: "",
    address: "",
    city: "Hyderabad",
    pincode: "",
    notes: "",
  });

  useEffect(() => {
    if (!user) return;
    setForm((f) => ({
      ...f,
      customerName: f.customerName || user.name,
      email: f.email || user.email,
      phone: f.phone || user.phone || "",
    }));
  }, [user]);

  if (!user) {
    return (
      <SiteLayout>
        <section className="container-farm py-20 text-center">
          <h1 className="font-display text-3xl">Log in to checkout</h1>
          <p className="text-muted-foreground mt-2">Orders are linked to your account.</p>
          <Link
            to="/login"
            search={{ redirect: "/checkout" }}
            className="inline-flex mt-6 rounded-full bg-primary text-primary-foreground px-6 py-3"
          >
            Log in
          </Link>
        </section>
      </SiteLayout>
    );
  }

  if (cart.length === 0) {
    return (
      <SiteLayout>
        <section className="container-farm py-20 text-center">
          <h1 className="font-display text-3xl">Nothing to checkout</h1>
          <Link
            to="/shop"
            className="inline-flex mt-6 rounded-full bg-primary text-primary-foreground px-6 py-3"
          >
            Shop produce
          </Link>
        </section>
      </SiteLayout>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const result = await placeOrder({
        data: {
          ...form,
          email: form.email || undefined,
          items: cart.map((c) => ({
            productId: c.id,
            slug: c.slug,
            name: c.name,
            unit: c.unit,
            price: c.price,
            quantity: c.quantity,
            image: c.image,
          })),
        },
      });
      await clearCart();
      toast.success(`Order ${result.orderNumber} placed`);
      window.open(result.whatsappUrl, "_blank");
      navigate({
        to: "/order-success",
        search: {
          order: result.orderNumber,
          wa: result.whatsappUrl,
        },
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SiteLayout>
      <section className="container-farm py-10">
        <h1 className="font-display text-4xl">Checkout</h1>
        <p className="text-muted-foreground mt-2">
          {itemCount} item{itemCount === 1 ? "" : "s"} · account {user.email}
        </p>

        <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px] items-start">
          <div className="surface-card p-6 space-y-4">
            <h2 className="font-display text-2xl">Delivery details</h2>
            {(
              [
                ["customerName", "Full name", "text"],
                ["phone", "WhatsApp / phone", "tel"],
                ["email", "Email", "email"],
                ["address", "Address", "text"],
                ["city", "City", "text"],
                ["pincode", "PIN code", "text"],
              ] as const
            ).map(([key, label, type]) => (
              <label key={key} className="block space-y-1.5">
                <span className="text-sm font-medium">{label}</span>
                <input
                  type={type}
                  required
                  value={form[key]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                />
              </label>
            ))}
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Delivery notes</span>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              />
            </label>
          </div>

          <aside className="surface-card p-6 lg:sticky lg:top-24 space-y-4">
            <h2 className="font-display text-2xl">Summary</h2>
            <ul className="text-sm space-y-2">
              {cart.map((c) => (
                <li key={c.id} className="flex justify-between gap-2">
                  <span className="text-muted-foreground">
                    {c.quantity}× {c.name}
                  </span>
                  <span>{formatINR(c.price * c.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="border-t border-border pt-3 space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span>{delivery === 0 ? "Free" : formatINR(delivery)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-2">
                <span className="font-semibold">Total</span>
                <span className="font-display text-2xl text-primary">{formatINR(total)}</span>
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-full bg-primary text-primary-foreground py-3 font-medium hover:bg-primary/90 disabled:opacity-60"
            >
              {saving ? "Placing order…" : "Place order & WhatsApp"}
            </button>
            <p className="text-xs text-muted-foreground text-center">
              Order is saved to admin + your account, then opens WhatsApp.
            </p>
          </aside>
        </form>
      </section>
    </SiteLayout>
  );
}

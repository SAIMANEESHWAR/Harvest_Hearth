import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { SiteLayout } from "@/components/site/SiteLayout";
import { loginCustomer, registerCustomer, mergeGuestShopServer } from "@/api/customer";
import { useShop } from "@/store/shop";

const searchSchema = z.object({
  redirect: z.string().optional(),
  mode: z.enum(["login", "register"]).optional(),
});

export const Route = createFileRoute("/login")({
  validateSearch: (s) => searchSchema.parse(s),
  head: () => ({
    meta: [{ title: "Log in — Harvest & Hearth" }, { name: "robots", content: "noindex" }],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { redirect, mode: modeParam } = Route.useSearch();
  const setSession = useShop((s) => s.setSession);
  const guestCart = useShop((s) => s.cart);
  const guestWishlist = useShop((s) => s.wishlist);
  const [mode, setMode] = useState<"login" | "register">(modeParam === "register" ? "register" : "login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const afterAuth = async (payload: {
    user: { id: string; name: string; email: string; phone?: string };
    cart: typeof guestCart;
    wishlist: string[];
  }) => {
    setSession({ user: payload.user, cart: payload.cart, wishlist: payload.wishlist });
    // Merge any guest drafts that might still be in memory
    if (guestCart.length || guestWishlist.length) {
      try {
        const merged = await mergeGuestShopServer({
          data: { cart: guestCart, wishlist: guestWishlist },
        });
        setSession({ user: payload.user, cart: merged.cart, wishlist: merged.wishlist });
      } catch {
        // ignore merge errors — session already set
      }
    }
    toast.success(`Welcome${payload.user.name ? `, ${payload.user.name}` : ""}`);
    const next = redirect && redirect.startsWith("/") ? redirect : "/shop";
    window.location.assign(next);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (mode === "login") {
        const result = await loginCustomer({
          data: { email: form.email, password: form.password },
        });
        await afterAuth(result);
      } else {
        const result = await registerCustomer({
          data: {
            name: form.name,
            email: form.email,
            phone: form.phone,
            password: form.password,
          },
        });
        await afterAuth(result);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SiteLayout>
      <section className="container-farm py-14 grid place-items-center">
        <form onSubmit={submit} className="surface-card w-full max-w-md p-8 space-y-4">
          <div>
            <h1 className="font-display text-3xl">
              {mode === "login" ? "Welcome back" : "Create account"}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Cart & wishlist are saved to your account in MongoDB.
            </p>
          </div>

          {error && (
            <div className="rounded-lg bg-terracotta/10 text-terracotta text-sm px-3 py-2">
              {error}
            </div>
          )}

          {mode === "register" && (
            <>
              <label className="block space-y-1.5">
                <span className="text-sm font-medium">Name</span>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm font-medium">Phone</span>
                <input
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                />
              </label>
            </>
          )}

          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Email</span>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Password</span>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-primary text-primary-foreground py-3 font-medium disabled:opacity-60"
          >
            {loading ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
          </button>

          <p className="text-center text-sm text-muted-foreground">
            {mode === "login" ? (
              <>
                New here?{" "}
                <button
                  type="button"
                  className="text-primary hover:underline"
                  onClick={() => setMode("register")}
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  className="text-primary hover:underline"
                  onClick={() => setMode("login")}
                >
                  Log in
                </button>
              </>
            )}
          </p>
          <p className="text-center text-xs">
            <Link to="/" className="text-primary hover:underline">
              ← Back to store
            </Link>
          </p>
        </form>
      </section>
    </SiteLayout>
  );
}

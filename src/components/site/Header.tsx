import { Link } from "@tanstack/react-router";
import { Heart, Leaf, LogOut, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { logoutCustomer } from "@/api/customer";
import { useShop, cartTotals } from "@/store/shop";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/about", label: "Our Farm" },
  { to: "/stores", label: "Locations" },
  { to: "/contact", label: "Bulk requests" },
] as const;

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const user = useShop((s) => s.user);
  const cart = useShop((s) => s.cart);
  const wishlist = useShop((s) => s.wishlist);
  const clearLocalShop = useShop((s) => s.clearLocalShop);
  const { itemCount } = cartTotals(cart);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const signOut = async () => {
    await logoutCustomer();
    clearLocalShop();
    toast.success("Signed out");
    window.location.href = "/";
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-all",
        scrolled
          ? "backdrop-blur bg-background/85 border-b border-border shadow-[0_4px_20px_-16px_rgba(0,0,0,0.3)]"
          : "bg-transparent",
      )}
    >
      <div className="container-farm flex h-16 items-center gap-3 md:gap-6">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="font-display text-xl leading-none">
            Harvest <span className="text-primary">&amp;</span> Hearth
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1 ml-4">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="px-3 py-2 text-sm text-foreground/80 hover:text-primary rounded-md hover:bg-secondary transition-colors"
              activeProps={{ className: "text-primary font-medium" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <Link
            to="/shop"
            aria-label="Search products"
            className="hidden sm:grid h-10 w-10 place-items-center rounded-full hover:bg-secondary text-foreground/70 hover:text-primary transition"
          >
            <Search className="h-5 w-5" />
          </Link>
          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-secondary text-foreground/70 hover:text-primary transition"
          >
            <Heart className="h-5 w-5" />
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 rounded-full bg-accent px-1 text-[10px] font-semibold text-accent-foreground grid place-items-center">
                {wishlist.length}
              </span>
            )}
          </Link>
          <Link
            to="/cart"
            aria-label="Cart"
            className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-secondary text-foreground/70 hover:text-primary transition"
          >
            <ShoppingBag className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground grid place-items-center">
                {itemCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden sm:flex items-center gap-2 ml-1 rounded-full border border-border bg-[color-mix(in_oklab,var(--leaf)_8%,var(--cream))] pl-1.5 pr-1.5 py-1 shadow-sm">
              <span
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"
                aria-hidden
                title={user.name}
              >
                <User className="h-4 w-4" />
              </span>
              <span className="text-sm font-medium max-w-[120px] truncate" title={user.name}>
                {user.name}
              </span>
              <button
                type="button"
                onClick={() => void signOut()}
                aria-label="Sign out"
                title="Sign out"
                className="grid h-8 w-8 place-items-center rounded-full border border-transparent text-muted-foreground hover:border-border hover:bg-card hover:text-terracotta transition"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              aria-label="Log in"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-border bg-card/80 px-3 h-10 text-sm hover:bg-secondary ml-1 transition"
            >
              <User className="h-4 w-4 text-primary" /> Log in
            </Link>
          )}

          <button
            className="md:hidden ml-1 grid h-10 w-10 place-items-center rounded-full hover:bg-secondary"
            aria-label="Menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-background/95 backdrop-blur">
          <nav className="container-farm flex flex-col py-2">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="py-3 text-sm text-foreground/80"
                activeProps={{ className: "text-primary font-medium" }}
                activeOptions={{ exact: n.to === "/" }}
              >
                {n.label}
              </Link>
            ))}
            {user ? (
              <div className="mt-1 mb-2 flex items-center justify-between gap-3 rounded-2xl border border-border bg-[color-mix(in_oklab,var(--leaf)_8%,var(--cream))] px-3 py-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                    <User className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] text-muted-foreground">Signed in</div>
                    <div className="text-sm font-medium truncate">{user.name}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground hover:text-terracotta hover:border-terracotta/40"
                >
                  <LogOut className="h-3.5 w-3.5" /> Out
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="my-2 inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground py-2.5 text-sm font-medium"
              >
                <User className="h-4 w-4" /> Log in / Register
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

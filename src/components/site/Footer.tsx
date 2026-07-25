import { Link } from "@tanstack/react-router";
import { Leaf, Instagram, Facebook, MessageCircle } from "lucide-react";
import { useSite } from "@/store/site";

export function Footer() {
  const settings = useSite((s) => s.settings);

  return (
    <footer className="mt-24 border-t border-border bg-[color-mix(in_oklab,var(--forest)_92%,black)] text-primary-foreground">
      <div className="container-farm py-14 grid gap-10 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-accent text-accent-foreground">
              <Leaf className="h-5 w-5" />
            </span>
            <span className="font-display text-xl">{settings.businessName}</span>
          </div>
          <p className="mt-3 text-sm opacity-80 max-w-xs">{settings.footerBlurb}</p>
          <div className="flex items-center gap-2 mt-4">
            <a href="#" aria-label="Instagram" className="grid h-9 w-9 place-items-center rounded-full bg-white/10 hover:bg-white/20">
              <Instagram className="h-4 w-4" />
            </a>
            <a href="#" aria-label="Facebook" className="grid h-9 w-9 place-items-center rounded-full bg-white/10 hover:bg-white/20">
              <Facebook className="h-4 w-4" />
            </a>
            <a
              href={`https://wa.me/${settings.whatsapp}`}
              aria-label="WhatsApp"
              className="grid h-9 w-9 place-items-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-display text-lg mb-3">Shop</h4>
          <ul className="space-y-2 text-sm opacity-85">
            <li>
              <Link to="/shop" className="hover:text-accent">
                All products
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-accent">
                Our farm
              </Link>
            </li>
            <li>
              <Link to="/stores" className="hover:text-accent">
                Farm & market
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-accent">
                Bulk requests
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-lg mb-3">Account</h4>
          <ul className="space-y-2 text-sm opacity-85">
            <li>
              <Link to="/login" className="hover:text-accent">
                Log in
              </Link>
            </li>
            <li>
              <Link to="/cart" className="hover:text-accent">
                Cart
              </Link>
            </li>
            <li>
              <Link to="/wishlist" className="hover:text-accent">
                Wishlist
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-lg mb-3">Visit us</h4>
          <ul className="space-y-3 text-sm opacity-85">
            {settings.locations.map((s) => (
              <li key={s.id}>
                <div className="font-medium text-primary-foreground">{s.name}</div>
                <div>{s.address}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-farm py-5 text-xs opacity-75 flex flex-wrap gap-4 justify-between">
          <div>
            © {new Date().getFullYear()} {settings.businessName}. Grown with care.
          </div>
        </div>
      </div>
    </footer>
  );
}

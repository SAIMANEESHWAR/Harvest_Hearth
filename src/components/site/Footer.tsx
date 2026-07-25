import { Link } from "@tanstack/react-router";
import { Leaf, Instagram, Facebook, MessageCircle } from "lucide-react";
import { BUSINESS, stores } from "@/data/catalog";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-[color-mix(in_oklab,var(--forest)_92%,black)] text-primary-foreground">
      <div className="container-farm py-14 grid gap-10 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-accent text-accent-foreground">
              <Leaf className="h-5 w-5" />
            </span>
            <span className="font-display text-xl">{BUSINESS.name}</span>
          </div>
          <p className="mt-3 text-sm opacity-80 max-w-xs">
            Family-run organic farm delivering seasonal produce and pantry staples across the city.
          </p>
          <div className="flex items-center gap-2 mt-4">
            <a href="#" aria-label="Instagram" className="grid h-9 w-9 place-items-center rounded-full bg-white/10 hover:bg-white/20">
              <Instagram className="h-4 w-4" />
            </a>
            <a href="#" aria-label="Facebook" className="grid h-9 w-9 place-items-center rounded-full bg-white/10 hover:bg-white/20">
              <Facebook className="h-4 w-4" />
            </a>
            <a href={`https://wa.me/${BUSINESS.whatsapp}`} aria-label="WhatsApp" className="grid h-9 w-9 place-items-center rounded-full bg-white/10 hover:bg-white/20">
              <MessageCircle className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-display text-lg mb-3">Shop</h4>
          <ul className="space-y-2 text-sm opacity-85">
            <li><Link to="/shop" className="hover:text-accent">All products</Link></li>
            <li><Link to="/shop" search={{ category: "vegetables" }} className="hover:text-accent">Vegetables</Link></li>
            <li><Link to="/shop" search={{ category: "fruits" }} className="hover:text-accent">Fruits</Link></li>
            <li><Link to="/shop" search={{ category: "seasonal" }} className="hover:text-accent">Seasonal</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-lg mb-3">Company</h4>
          <ul className="space-y-2 text-sm opacity-85">
            <li><Link to="/about" className="hover:text-accent">Our farm story</Link></li>
            <li><Link to="/stores" className="hover:text-accent">Our stores</Link></li>
            <li><Link to="/contact" className="hover:text-accent">Contact us</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-lg mb-3">Visit us</h4>
          <ul className="space-y-3 text-sm opacity-85">
            {stores.map((s) => (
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
          <div>© {new Date().getFullYear()} {BUSINESS.name}. Grown with care.</div>
          <div className="flex gap-4">
            <a href="#" className="hover:text-accent">Privacy</a>
            <a href="#" className="hover:text-accent">Terms</a>
            <a href="#" className="hover:text-accent">Refunds</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

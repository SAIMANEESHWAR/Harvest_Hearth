import { createFileRoute } from "@tanstack/react-router";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import { SiteLayout } from "@/components/site/SiteLayout";
import { BUSINESS } from "@/data/catalog";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact us — Harvest & Hearth" },
      { name: "description", content: "Get in touch with our farm team by WhatsApp, phone or email." },
      { property: "og:title", content: "Contact Harvest & Hearth" },
      { property: "og:description", content: "Reach our farm team by WhatsApp, phone or email." },
    ],
  }),
  component: Contact,
});

function Contact() {
  return (
    <SiteLayout>
      <section className="container-farm py-12 max-w-3xl">
        <h1 className="font-display text-4xl sm:text-6xl">Say hello</h1>
        <p className="mt-3 text-muted-foreground">
          Questions about an order, custom baskets or bulk orders for restaurants — we'd love to hear from you.
        </p>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <a href={`https://wa.me/${BUSINESS.whatsapp}`} className="surface-card p-5 flex items-center gap-3 hover:border-primary transition">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground"><MessageCircle className="h-5 w-5" /></span>
            <div>
              <div className="text-xs text-muted-foreground">WhatsApp</div>
              <div className="font-medium">Chat with us</div>
            </div>
          </a>
          <a href={`tel:+${BUSINESS.whatsapp}`} className="surface-card p-5 flex items-center gap-3 hover:border-primary transition">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground"><Phone className="h-5 w-5" /></span>
            <div>
              <div className="text-xs text-muted-foreground">Phone</div>
              <div className="font-medium">+91 90000 12345</div>
            </div>
          </a>
          <a href={`mailto:${BUSINESS.email}`} className="surface-card p-5 flex items-center gap-3 hover:border-primary transition">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground"><Mail className="h-5 w-5" /></span>
            <div>
              <div className="text-xs text-muted-foreground">Email</div>
              <div className="font-medium break-all">{BUSINESS.email}</div>
            </div>
          </a>
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); toast.success("Thanks! We'll get back to you soon."); (e.target as HTMLFormElement).reset(); }}
          className="mt-10 surface-card p-6 grid gap-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm">
              <span>Your name</span>
              <input required className="rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:ring-2 focus:ring-primary/30" />
            </label>
            <label className="grid gap-1.5 text-sm">
              <span>Mobile / WhatsApp</span>
              <input required inputMode="tel" className="rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:ring-2 focus:ring-primary/30" />
            </label>
          </div>
          <label className="grid gap-1.5 text-sm">
            <span>Email</span>
            <input required type="email" className="rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:ring-2 focus:ring-primary/30" />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span>Message</span>
            <textarea required rows={5} className="rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:ring-2 focus:ring-primary/30" />
          </label>
          <button className="justify-self-start rounded-full bg-primary text-primary-foreground px-6 py-3 font-medium hover:bg-primary/90">
            Send message
          </button>
        </form>
      </section>
    </SiteLayout>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import { SiteLayout } from "@/components/site/SiteLayout";
import { StorePageSkeleton } from "@/components/site/LoadingSkeletons";
import { getSiteSettings } from "@/api/site";
import { submitBulkRequest } from "@/api/complaints";

export const Route = createFileRoute("/contact")({
  pendingComponent: StorePageSkeleton,
  loader: () => getSiteSettings(),
  head: ({ loaderData }) => ({
    meta: [
      { title: `Bulk requests — ${loaderData?.businessName ?? "Harvest & Hearth"}` },
      {
        name: "description",
        content:
          "Request bulk or wholesale organic produce. Your request is saved for our team and sent on WhatsApp.",
      },
    ],
  }),
  component: Contact,
});

const fieldClass =
  "rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:ring-2 focus:ring-primary/30";

function Contact() {
  const site = Route.useLoaderData();
  const phoneDisplay = site.whatsapp.replace(/^91/, "+91 ");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [items, setItems] = useState("");
  const [quantity, setQuantity] = useState("");
  const [deliveryArea, setDeliveryArea] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const result = await submitBulkRequest({
        data: {
          name,
          phone,
          businessName,
          items,
          quantity,
          deliveryArea,
          preferredDate,
          notes,
        },
      });
      toast.success("Bulk request submitted — opening WhatsApp");
      window.open(result.whatsappUrl, "_blank");
      setName("");
      setPhone("");
      setBusinessName("");
      setItems("");
      setQuantity("");
      setDeliveryArea("");
      setPreferredDate("");
      setNotes("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send bulk request");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SiteLayout>
      <section className="container-farm py-12 max-w-3xl">
        <h1 className="font-display text-4xl sm:text-6xl">Bulk requests</h1>
        <p className="mt-3 text-muted-foreground">
          Need produce in larger quantities for your restaurant, store, hostel, or event? Tell us
          what you need — we save it for our team and open WhatsApp so we can confirm pricing and
          delivery.
        </p>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <a
            href={`https://wa.me/${site.whatsapp}`}
            className="surface-card p-5 flex items-center gap-3 hover:border-primary transition"
          >
            <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground">
              <MessageCircle className="h-5 w-5" />
            </span>
            <div>
              <div className="text-xs text-muted-foreground">WhatsApp</div>
              <div className="font-medium">Chat with us</div>
            </div>
          </a>
          <a
            href={`tel:+${site.whatsapp}`}
            className="surface-card p-5 flex items-center gap-3 hover:border-primary transition"
          >
            <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground">
              <Phone className="h-5 w-5" />
            </span>
            <div>
              <div className="text-xs text-muted-foreground">Phone</div>
              <div className="font-medium">{phoneDisplay}</div>
            </div>
          </a>
          <a
            href={`mailto:${site.email}`}
            className="surface-card p-5 flex items-center gap-3 hover:border-primary transition"
          >
            <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground">
              <Mail className="h-5 w-5" />
            </span>
            <div>
              <div className="text-xs text-muted-foreground">Email</div>
              <div className="font-medium break-all">{site.email}</div>
            </div>
          </a>
        </div>

        <form onSubmit={(e) => void submit(e)} className="mt-10 surface-card p-6 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm">
              <span>Your name</span>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={fieldClass}
              />
            </label>
            <label className="grid gap-1.5 text-sm">
              <span>Phone</span>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={fieldClass}
              />
            </label>
          </div>

          <label className="grid gap-1.5 text-sm">
            <span>Business / organization</span>
            <input
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Restaurant, store, hostel, event…"
              className={fieldClass}
            />
          </label>

          <label className="grid gap-1.5 text-sm">
            <span>Items needed</span>
            <textarea
              required
              rows={3}
              value={items}
              onChange={(e) => setItems(e.target.value)}
              placeholder="e.g. tomatoes, leafy greens, farm eggs, milk…"
              className={fieldClass}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm">
              <span>Approximate quantity</span>
              <input
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g. 50 kg / 20 crates / weekly supply"
                className={fieldClass}
              />
            </label>
            <label className="grid gap-1.5 text-sm">
              <span>Delivery city / area</span>
              <input
                required
                value={deliveryArea}
                onChange={(e) => setDeliveryArea(e.target.value)}
                placeholder="e.g. Tarnaka, Hyderabad"
                className={fieldClass}
              />
            </label>
          </div>

          <label className="grid gap-1.5 text-sm">
            <span>Preferred delivery date</span>
            <input
              type="date"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className={fieldClass}
            />
          </label>

          <label className="grid gap-1.5 text-sm">
            <span>Additional notes</span>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Packaging, recurring order, budget, or special requirements…"
              className={fieldClass}
            />
          </label>

          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-primary text-primary-foreground px-6 py-3 font-medium w-fit disabled:opacity-60"
          >
            {saving ? "Sending…" : "Submit bulk request"}
          </button>
        </form>
      </section>
    </SiteLayout>
  );
}

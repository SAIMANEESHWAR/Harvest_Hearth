import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import { SiteLayout } from "@/components/site/SiteLayout";
import { getSiteSettings } from "@/api/site";
import { submitComplaint } from "@/api/complaints";

export const Route = createFileRoute("/contact")({
  loader: () => getSiteSettings(),
  head: ({ loaderData }) => ({
    meta: [
      { title: `Complaint box — ${loaderData?.businessName ?? "Harvest & Hearth"}` },
      {
        name: "description",
        content: "Share a complaint or concern with our farm team via WhatsApp and our support desk.",
      },
    ],
  }),
  component: Contact,
});

function Contact() {
  const site = Route.useLoaderData();
  const phoneDisplay = site.whatsapp.replace(/^91/, "+91 ");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const result = await submitComplaint({
        data: { name, phone, message },
      });
      toast.success("Complaint submitted — opening WhatsApp");
      window.open(result.whatsappUrl, "_blank");
      setName("");
      setPhone("");
      setMessage("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send complaint");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SiteLayout>
      <section className="container-farm py-12 max-w-3xl">
        <h1 className="font-display text-4xl sm:text-6xl">Complaint box</h1>
        <p className="mt-3 text-muted-foreground">
          Tell us what went wrong. Your complaint is saved for our team and also opens WhatsApp so
          we can follow up quickly.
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
                className="rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:ring-2 focus:ring-primary/30"
              />
            </label>
            <label className="grid gap-1.5 text-sm">
              <span>Phone</span>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:ring-2 focus:ring-primary/30"
              />
            </label>
          </div>
          <label className="grid gap-1.5 text-sm">
            <span>Complaint</span>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe the issue with your order or experience…"
              className="rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:ring-2 focus:ring-primary/30"
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-primary text-primary-foreground px-6 py-3 font-medium w-fit disabled:opacity-60"
          >
            {saving ? "Sending…" : "Submit complaint"}
          </button>
        </form>
      </section>
    </SiteLayout>
  );
}

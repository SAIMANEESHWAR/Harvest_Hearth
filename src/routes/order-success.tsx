import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { CheckCircle2 } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";

const searchSchema = z.object({
  order: z.string().optional(),
  wa: z.string().optional(),
});

export const Route = createFileRoute("/order-success")({
  validateSearch: (s) => searchSchema.parse(s),
  head: () => ({
    meta: [{ title: "Order placed — Harvest & Hearth" }, { name: "robots", content: "noindex" }],
  }),
  component: OrderSuccess,
});

function OrderSuccess() {
  const { order, wa } = Route.useSearch();

  return (
    <SiteLayout>
      <section className="container-farm py-20 text-center max-w-lg mx-auto">
        <CheckCircle2 className="h-12 w-12 text-primary mx-auto" />
        <h1 className="font-display text-4xl mt-4">Order received</h1>
        {order && (
          <p className="text-muted-foreground mt-2">
            Reference <span className="font-medium text-foreground">{order}</span>
          </p>
        )}
        <p className="mt-4 text-muted-foreground">
          We’ve logged your order in our kitchen dashboard. Send the WhatsApp message so our farm
          team can confirm packing and delivery.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noreferrer"
              className="inline-flex rounded-full bg-[#25D366] text-white px-6 py-3 font-medium"
            >
              Open WhatsApp again
            </a>
          )}
          <Link
            to="/shop"
            className="inline-flex rounded-full border border-border px-6 py-3 font-medium hover:bg-secondary"
          >
            Continue shopping
          </Link>
        </div>
      </section>
    </SiteLayout>
  );
}

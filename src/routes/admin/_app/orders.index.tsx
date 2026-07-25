import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { listOrders, updateOrderStatus } from "@/api/orders";
import { EmptyState } from "@/components/site/EmptyState";
import { AdminListSkeleton } from "@/components/site/LoadingSkeletons";
import { formatINR } from "@/store/shop";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/_app/orders/")({
  validateSearch: (s: Record<string, unknown>) => ({
    status: typeof s.status === "string" ? s.status : undefined,
  }),
  loaderDeps: ({ search }) => ({ status: search.status }),
  pendingComponent: AdminListSkeleton,
  loader: ({ deps }) => listOrders({ data: { status: deps.status, limit: 100 } }),
  component: AdminOrders,
});

function AdminOrders() {
  const orders = Route.useLoaderData();
  const { status } = Route.useSearch();
  const router = useRouter();

  const setStatus = async (id: string, next: OrderStatus) => {
    try {
      await updateOrderStatus({ data: { id, status: next } });
      toast.success("Order updated");
      await router.invalidate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl">Orders</h1>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          to="/admin/orders"
          search={{}}
          className={cn(
            "rounded-full px-3 py-1.5 text-xs border border-border",
            !status && "bg-primary text-primary-foreground border-primary",
          )}
        >
          All
        </Link>
        {ORDER_STATUSES.map((s) => (
          <Link
            key={s.value}
            to="/admin/orders"
            search={{ status: s.value }}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs border border-border",
              status === s.value && "bg-primary text-primary-foreground border-primary",
            )}
          >
            {s.label}
          </Link>
        ))}
      </div>

      <div className="space-y-3">
        {orders.length === 0 && (
          <EmptyState
            kind="orders"
            title="No orders yet"
            description="When customers place orders from the shop, they’ll show up here."
          />
        )}
        {orders.map((o) => (
          <div key={o.id} className="surface-card p-4 md:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Link
                  to="/admin/orders/$id"
                  params={{ id: o.id }}
                  className="font-display text-xl hover:text-primary"
                >
                  {o.orderNumber}
                </Link>
                <div className="text-sm text-muted-foreground mt-1">
                  {o.customerName} · {o.phone} · {new Date(o.createdAt).toLocaleString("en-IN")}
                </div>
                <div className="text-sm mt-1">
                  {o.items.length} item{o.items.length === 1 ? "" : "s"} · {formatINR(o.total)}
                </div>
              </div>
              <select
                value={o.status}
                onChange={(e) => setStatus(o.id, e.target.value as OrderStatus)}
                className="rounded-full border border-border bg-background px-3 py-2 text-sm"
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            {o.whatsappUrl && (
              <a
                href={o.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-block mt-3 text-xs text-primary hover:underline"
              >
                Open WhatsApp thread →
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageSquare, Package, ShoppingBag, TrendingUp, Clock } from "lucide-react";
import { getBudgetStats } from "@/api/analytics";
import { listComplaints } from "@/api/complaints";
import { listOrders } from "@/api/orders";
import { EmptyState } from "@/components/site/EmptyState";
import { AdminDashboardSkeleton } from "@/components/site/LoadingSkeletons";
import { formatINR } from "@/store/shop";
import { ORDER_STATUSES } from "@/lib/types";

export const Route = createFileRoute("/admin/_app/")({
  pendingComponent: AdminDashboardSkeleton,
  loader: async () => {
    const [stats, orders, bulkRequests] = await Promise.all([
      getBudgetStats({ data: { days: 30 } }),
      listOrders({ data: { limit: 8 } }),
      listComplaints({ data: { limit: 5 } }),
    ]);
    const newRequests = bulkRequests.filter((c) => c.status === "new").length;
    return { stats, orders, bulkRequests, newRequests };
  },
  component: AdminDashboard,
});

function AdminDashboard() {
  const { stats, orders, bulkRequests, newRequests } = Route.useLoaderData();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl md:text-4xl">Dashboard</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[
          { label: "Revenue", value: formatINR(stats.revenue), icon: TrendingUp },
          { label: "Orders", value: String(stats.orderCount), icon: ShoppingBag },
          { label: "Avg order", value: formatINR(stats.avgOrderValue), icon: Package },
          { label: "In progress", value: String(stats.pendingCount), icon: Clock },
          { label: "New bulk requests", value: String(newRequests), icon: MessageSquare },
        ].map((s) => (
          <div key={s.label} className="surface-card p-5">
            <div className="flex items-center justify-between">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</div>
              <s.icon className="h-4 w-4 text-primary" />
            </div>
            <div className="font-display text-3xl mt-2 text-primary">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl">Budget snapshot</h2>
            <Link to="/admin/budget" className="text-sm text-primary hover:underline">
              Full analysis
            </Link>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Revenue</span>
              <span className="font-medium">{formatINR(stats.revenue)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Est. cost</span>
              <span className="font-medium">{formatINR(stats.cost)}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-3">
              <span className="font-medium">Profit</span>
              <span className="font-display text-xl text-primary">{formatINR(stats.profit)}</span>
            </div>
          </div>
        </div>

        <div className="surface-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl">Recent orders</h2>
            <Link to="/admin/orders" className="text-sm text-primary hover:underline">
              View all
            </Link>
          </div>
          <div className="divide-y divide-border">
            {orders.length === 0 && (
              <EmptyState
                kind="orders"
                title="No orders yet"
                description="New shop orders will appear here."
                className="border-0 shadow-none bg-transparent"
              />
            )}
            {orders.map((o) => (
              <Link
                key={o.id}
                to="/admin/orders/$id"
                params={{ id: o.id }}
                className="flex items-center justify-between py-3 hover:bg-secondary/50 -mx-2 px-2 rounded-lg"
              >
                <div>
                  <div className="font-medium text-sm">{o.orderNumber}</div>
                  <div className="text-xs text-muted-foreground">{o.customerName}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium">{formatINR(o.total)}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {ORDER_STATUSES.find((s) => s.value === o.status)?.label ?? o.status}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="surface-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl">Recent bulk requests</h2>
          <Link to="/admin/messages" className="text-sm text-primary hover:underline">
            View all
          </Link>
        </div>
        <div className="divide-y divide-border">
          {bulkRequests.length === 0 && (
            <EmptyState
              kind="clipboard"
              title="No bulk requests yet"
              description="Enquiries from the bulk request form will appear here."
              className="border-0 shadow-none bg-transparent"
            />
          )}
          {bulkRequests.map((c) => (
            <div key={c.id} className="flex items-start justify-between gap-3 py-3">
              <div className="min-w-0">
                <div className="font-medium text-sm">{c.name}</div>
                <div className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                  {c.items || c.message}
                </div>
              </div>
              <div className="shrink-0 text-[11px] text-muted-foreground capitalize">
                {c.status.replace("_", " ")}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getBudgetStats } from "@/api/analytics";
import { formatINR } from "@/store/shop";
import { ORDER_STATUSES } from "@/lib/types";

export const Route = createFileRoute("/admin/_app/budget")({
  loader: () => getBudgetStats({ data: { days: 30 } }),
  component: BudgetPage,
});

function BudgetPage() {
  const stats = Route.useLoaderData();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl">Budget analysis</h1>
        <p className="text-muted-foreground mt-1">
          Revenue, estimated cost (from product cost price), and profit — last 30 days
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Revenue", value: formatINR(stats.revenue) },
          { label: "Est. cost", value: formatINR(stats.cost) },
          { label: "Profit", value: formatINR(stats.profit) },
          { label: "Avg order", value: formatINR(stats.avgOrderValue) },
        ].map((s) => (
          <div key={s.label} className="surface-card p-5">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</div>
            <div className="font-display text-3xl mt-2 text-primary">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface-card p-5">
          <h2 className="font-display text-xl mb-4">Daily revenue</h2>
          {stats.byDay.length === 0 ? (
            <p className="text-sm text-muted-foreground">No sales in this period.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.byDay}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v: number) => formatINR(v)} />
                  <Bar dataKey="revenue" fill="oklch(0.45 0.1 145)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="surface-card p-5">
          <h2 className="font-display text-xl mb-4">By status</h2>
          <div className="space-y-3">
            {ORDER_STATUSES.map((s) => {
              const row = stats.byStatus.find((x) => x.status === s.value);
              return (
                <div key={s.value} className="flex justify-between text-sm">
                  <span>{s.label}</span>
                  <span className="text-muted-foreground">
                    {row?.count ?? 0} · {formatINR(row?.revenue ?? 0)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="surface-card p-5">
        <h2 className="font-display text-xl mb-4">Top products</h2>
        {stats.topProducts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No product sales yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                  <th className="pb-2">Product</th>
                  <th className="pb-2">Qty sold</th>
                  <th className="pb-2">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {stats.topProducts.map((p) => (
                  <tr key={p.name} className="border-b border-border/60 last:border-0">
                    <td className="py-2.5">{p.name}</td>
                    <td className="py-2.5">{p.quantity}</td>
                    <td className="py-2.5">{formatINR(p.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

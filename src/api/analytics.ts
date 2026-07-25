import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import type { BudgetStats, OrderStatus } from "@/lib/types";
import { requireAdmin } from "@/api/auth";

export const getBudgetStats = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .validator(
    z
      .object({
        days: z.number().int().min(1).max(365).optional(),
      })
      .optional(),
  )
  .handler(async ({ data }): Promise<BudgetStats> => {
    await ensureSeeded();
    const db = await getDb();
    const days = data?.days ?? 30;
    const since = new Date();
    since.setDate(since.getDate() - days);

    const orders = await db
      .collection("orders")
      .find({ createdAt: { $gte: since } })
      .toArray();

    const active = orders.filter((o) => o.status !== "cancelled");
    const revenue = active.reduce((s, o) => s + (o.total as number), 0);
    const cost = active.reduce((s, o) => {
      const items = o.items as { quantity: number; costPrice?: number; price: number }[];
      return (
        s +
        items.reduce(
          (is, i) => is + (i.costPrice ?? Math.round(i.price * 0.55)) * i.quantity,
          0,
        )
      );
    }, 0);

    const statusMap = new Map<OrderStatus, { count: number; revenue: number }>();
    for (const o of orders) {
      const st = o.status as OrderStatus;
      const cur = statusMap.get(st) ?? { count: 0, revenue: 0 };
      cur.count += 1;
      if (st !== "cancelled") cur.revenue += o.total as number;
      statusMap.set(st, cur);
    }

    const dayMap = new Map<string, { revenue: number; orders: number }>();
    for (const o of active) {
      const date = (o.createdAt as Date).toISOString().slice(0, 10);
      const cur = dayMap.get(date) ?? { revenue: 0, orders: 0 };
      cur.revenue += o.total as number;
      cur.orders += 1;
      dayMap.set(date, cur);
    }

    const productMap = new Map<string, { name: string; quantity: number; revenue: number }>();
    for (const o of active) {
      for (const i of o.items as { name: string; quantity: number; price: number }[]) {
        const cur = productMap.get(i.name) ?? { name: i.name, quantity: 0, revenue: 0 };
        cur.quantity += i.quantity;
        cur.revenue += i.price * i.quantity;
        productMap.set(i.name, cur);
      }
    }

    return {
      revenue,
      cost,
      profit: revenue - cost,
      orderCount: active.length,
      avgOrderValue: active.length ? Math.round(revenue / active.length) : 0,
      deliveredCount: orders.filter((o) => o.status === "delivered").length,
      pendingCount: orders.filter((o) =>
        ["pending", "confirmed", "preparing", "out_for_delivery"].includes(o.status as string),
      ).length,
      cancelledCount: orders.filter((o) => o.status === "cancelled").length,
      byStatus: [...statusMap.entries()].map(([status, v]) => ({ status, ...v })),
      byDay: [...dayMap.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, v]) => ({ date, ...v })),
      topProducts: [...productMap.values()]
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 8),
    };
  });

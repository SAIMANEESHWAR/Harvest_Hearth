import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { getOrder, updateOrderStatus } from "@/api/orders";
import { AdminListSkeleton } from "@/components/site/LoadingSkeletons";
import { formatINR } from "@/store/shop";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/types";

export const Route = createFileRoute("/admin/_app/orders/$id")({
  pendingComponent: AdminListSkeleton,
  loader: async ({ params }) => {
    const order = await getOrder({ data: { id: params.id } });
    if (!order) throw notFound();
    return { order };
  },
  component: OrderDetail,
});

function OrderDetail() {
  const { order } = Route.useLoaderData();
  const router = useRouter();

  const setStatus = async (status: OrderStatus) => {
    try {
      await updateOrderStatus({ data: { id: order.id, status } });
      toast.success("Status updated");
      await router.invalidate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link to="/admin/orders" className="text-sm text-primary hover:underline">
          ← Orders
        </Link>
        <h1 className="font-display text-3xl mt-2">{order.orderNumber}</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Placed {new Date(order.createdAt).toLocaleString("en-IN")}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="surface-card p-5 space-y-2 text-sm">
          <h2 className="font-display text-lg">Customer</h2>
          <div>{order.customerName}</div>
          <div>{order.phone}</div>
          {order.email && <div>{order.email}</div>}
          <div className="text-muted-foreground">
            {order.address}, {order.city} {order.pincode}
          </div>
          {order.notes && <div className="pt-2">Notes: {order.notes}</div>}
        </div>
        <div className="surface-card p-5 space-y-3 text-sm">
          <h2 className="font-display text-lg">Status</h2>
          <select
            value={order.status}
            onChange={(e) => setStatus(e.target.value as OrderStatus)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5"
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <a
            href={order.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex rounded-full bg-[#25D366] text-white px-4 py-2 text-sm font-medium"
          >
            Message on WhatsApp
          </a>
        </div>
      </div>

      <div className="surface-card divide-y divide-border">
        {order.items.map((item) => (
          <div key={item.productId + item.name} className="p-4 flex gap-3">
            <img src={item.image} alt="" className="h-14 w-14 rounded-lg object-cover" />
            <div className="flex-1">
              <div className="font-medium">{item.name}</div>
              <div className="text-xs text-muted-foreground">
                {item.quantity} × {formatINR(item.price)} · {item.unit}
              </div>
            </div>
            <div className="font-medium">{formatINR(item.price * item.quantity)}</div>
          </div>
        ))}
        <div className="p-4 space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span>{formatINR(order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Delivery</span>
            <span>{order.delivery === 0 ? "Free" : formatINR(order.delivery)}</span>
          </div>
          <div className="flex justify-between font-display text-xl text-primary pt-2">
            <span>Total</span>
            <span>{formatINR(order.total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

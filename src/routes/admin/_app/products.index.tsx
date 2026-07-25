import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteProduct, getProducts } from "@/api/catalog";
import { EmptyState } from "@/components/site/EmptyState";
import { AdminTableSkeleton } from "@/components/site/LoadingSkeletons";
import { formatINR } from "@/store/shop";

export const Route = createFileRoute("/admin/_app/products/")({
  pendingComponent: AdminTableSkeleton,
  loader: () => getProducts({ data: { includeInactive: true } }),
  component: AdminProducts,
});

function AdminProducts() {
  const products = Route.useLoaderData();
  const router = useRouter();

  const remove = async (id: string, name: string) => {
    if (!confirm(`Delete “${name}”?`)) return;
    try {
      await deleteProduct({ data: { id } });
      toast.success("Product deleted");
      await router.invalidate();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Products</h1>
        </div>
        <Link
          to="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium"
        >
          <Plus className="h-4 w-4" /> Add product
        </Link>
      </div>

      {products.length === 0 ? (
        <EmptyState
          kind="tomato"
          title="No products yet"
          description="Add your first product to show it in the shop."
          action={
            <Link
              to="/admin/products/new"
              className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium"
            >
              <Plus className="h-4 w-4" /> Add product
            </Link>
          }
        />
      ) : (
      <div className="surface-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
              <th className="p-3">Product</th>
              <th className="p-3">Category</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Status</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-border/70 last:border-0">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <img src={p.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
                    <div>
                      <div className="font-medium">{p.name}</div>
                      <div className="text-xs text-muted-foreground">{p.unit}</div>
                    </div>
                  </div>
                </td>
                <td className="p-3">{p.categoryName}</td>
                <td className="p-3">{formatINR(p.price)}</td>
                <td className="p-3">{p.stock}</td>
                <td className="p-3">
                  <span
                    className={
                      p.active
                        ? "text-xs rounded-full bg-primary/10 text-primary px-2 py-0.5"
                        : "text-xs rounded-full bg-muted text-muted-foreground px-2 py-0.5"
                    }
                  >
                    {p.active ? "Active" : "Hidden"}
                  </span>
                </td>
                <td className="p-3">
                  <div className="flex justify-end gap-2">
                    <Link
                      to="/admin/products/$id"
                      params={{ id: p.id }}
                      className="grid h-8 w-8 place-items-center rounded-full hover:bg-secondary"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => remove(p.id, p.name)}
                      className="grid h-8 w-8 place-items-center rounded-full hover:bg-secondary text-terracotta"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </div>
  );
}

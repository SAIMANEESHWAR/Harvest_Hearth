import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { listBulkRequests, updateBulkRequestStatus } from "@/api/complaints";
import { EmptyState } from "@/components/site/EmptyState";
import { AdminListSkeleton } from "@/components/site/LoadingSkeletons";
import type { BulkRequestStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUSES: { value: BulkRequestStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "in_progress", label: "In progress" },
  { value: "resolved", label: "Resolved" },
];

export const Route = createFileRoute("/admin/_app/messages")({
  validateSearch: (s: Record<string, unknown>) => ({
    status: typeof s.status === "string" ? (s.status as BulkRequestStatus) : undefined,
  }),
  loaderDeps: ({ search }) => ({ status: search.status }),
  pendingComponent: AdminListSkeleton,
  loader: ({ deps }) => listBulkRequests({ data: { status: deps.status, limit: 100 } }),
  component: AdminMessages,
});

function AdminMessages() {
  const requests = Route.useLoaderData();
  const { status } = Route.useSearch();
  const router = useRouter();

  const setStatus = async (id: string, next: BulkRequestStatus) => {
    try {
      await updateBulkRequestStatus({ data: { id, status: next } });
      toast.success("Status updated");
      await router.invalidate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl">Bulk requests</h1>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          to="/admin/messages"
          search={{}}
          className={cn(
            "rounded-full px-3 py-1.5 text-xs border border-border",
            !status && "bg-primary text-primary-foreground border-primary",
          )}
        >
          All
        </Link>
        {STATUSES.map((s) => (
          <Link
            key={s.value}
            to="/admin/messages"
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
        {requests.length === 0 && (
          <EmptyState
            kind="clipboard"
            title="No bulk requests yet"
            description="Wholesale enquiries from the site will appear here."
          />
        )}
        {requests.map((r) => (
          <div key={r.id} className="surface-card p-4 md:p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-display text-xl">{r.name}</div>
                <div className="text-sm text-muted-foreground mt-1">
                  {r.phone}
                  {r.businessName ? ` · ${r.businessName}` : ""} ·{" "}
                  {new Date(r.createdAt).toLocaleString("en-IN")}
                </div>
              </div>
              <select
                value={r.status}
                onChange={(e) => setStatus(r.id, e.target.value as BulkRequestStatus)}
                className="rounded-full border border-border bg-background px-3 py-2 text-sm"
              >
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              {r.items && (
                <div>
                  <dt className="text-muted-foreground text-xs">Items</dt>
                  <dd className="whitespace-pre-wrap">{r.items}</dd>
                </div>
              )}
              {r.quantity && (
                <div>
                  <dt className="text-muted-foreground text-xs">Quantity</dt>
                  <dd>{r.quantity}</dd>
                </div>
              )}
              {r.deliveryArea && (
                <div>
                  <dt className="text-muted-foreground text-xs">Delivery area</dt>
                  <dd>{r.deliveryArea}</dd>
                </div>
              )}
              {r.preferredDate && (
                <div>
                  <dt className="text-muted-foreground text-xs">Preferred date</dt>
                  <dd>{r.preferredDate}</dd>
                </div>
              )}
            </dl>
            {r.notes && (
              <p className="text-sm whitespace-pre-wrap border-t border-border pt-3">
                <span className="text-muted-foreground text-xs block mb-1">Notes</span>
                {r.notes}
              </p>
            )}
            {!r.items && r.message && (
              <p className="text-sm whitespace-pre-wrap">{r.message}</p>
            )}
            {r.whatsappUrl && (
              <a
                href={r.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex text-sm text-primary hover:underline"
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

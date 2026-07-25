import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { listComplaints, updateComplaintStatus } from "@/api/complaints";
import type { ComplaintStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUSES: { value: ComplaintStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "in_progress", label: "In progress" },
  { value: "resolved", label: "Resolved" },
];

export const Route = createFileRoute("/admin/_app/messages")({
  validateSearch: (s: Record<string, unknown>) => ({
    status: typeof s.status === "string" ? (s.status as ComplaintStatus) : undefined,
  }),
  loaderDeps: ({ search }) => ({ status: search.status }),
  loader: ({ deps }) => listComplaints({ data: { status: deps.status, limit: 100 } }),
  component: AdminMessages,
});

function AdminMessages() {
  const complaints = Route.useLoaderData();
  const { status } = Route.useSearch();
  const router = useRouter();

  const setStatus = async (id: string, next: ComplaintStatus) => {
    try {
      await updateComplaintStatus({ data: { id, status: next } });
      toast.success("Status updated");
      await router.invalidate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl">Messages</h1>
        <p className="text-muted-foreground mt-1">
          Complaints from the contact page — also sent via WhatsApp
        </p>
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
        {complaints.length === 0 && (
          <div className="surface-card p-8 text-center text-muted-foreground">
            No complaints yet.
          </div>
        )}
        {complaints.map((c) => (
          <div key={c.id} className="surface-card p-4 md:p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-display text-xl">{c.name}</div>
                <div className="text-sm text-muted-foreground mt-1">
                  {c.phone} · {new Date(c.createdAt).toLocaleString("en-IN")}
                </div>
              </div>
              <select
                value={c.status}
                onChange={(e) => setStatus(c.id, e.target.value as ComplaintStatus)}
                className="rounded-full border border-border bg-background px-3 py-2 text-sm"
              >
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-sm whitespace-pre-wrap">{c.message}</p>
            {c.whatsappUrl && (
              <a
                href={c.whatsappUrl}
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

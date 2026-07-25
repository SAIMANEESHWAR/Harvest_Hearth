import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  ExternalLink,
  FileText,
  FolderTree,
  LayoutDashboard,
  Leaf,
  LogOut,
  MessageSquare,
  Package,
  ShoppingBag,
  UserRound,
} from "lucide-react";
import { adminLogout } from "@/api/auth";
import { NavigationProgress } from "@/components/site/NavigationProgress";
import { cn } from "@/lib/utils";

const links = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/messages", label: "Bulk requests", icon: MessageSquare },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/categories", label: "Categories", icon: FolderTree },
  { to: "/admin/content", label: "Site content", icon: FileText },
  { to: "/admin/budget", label: "Budget", icon: BarChart3 },
] as const;

export function AdminShell({ username }: { username: string }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen bg-secondary/40 flex">
      <NavigationProgress />
      <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-border bg-card">
        <div className="p-5 flex items-center gap-2 border-b border-border">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground">
            <Leaf className="h-5 w-5" />
          </span>
          <div>
            <div className="font-display text-lg leading-none">Admin</div>
            <div className="text-[11px] text-muted-foreground mt-1">Harvest & Hearth</div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {links.map((l) => {
            const active = l.exact ? pathname === l.to : pathname.startsWith(l.to);
            const Icon = l.icon;
            return (
              <Link
                key={l.to}
                to={l.to}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-secondary text-foreground/80",
                )}
              >
                <Icon className="h-4 w-4" />
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-border">
          <div className="rounded-2xl border border-border bg-[color-mix(in_oklab,var(--leaf)_10%,var(--cream))] p-3 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                <UserRound className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  Signed in
                </div>
                <div className="font-medium text-sm truncate leading-tight">{username}</div>
              </div>
            </div>

            <div className="space-y-1.5">
              <Link
                to="/"
                className="flex items-center gap-2 rounded-xl bg-card/80 border border-border px-3 py-2 text-sm text-foreground hover:border-primary hover:text-primary transition"
              >
                <ExternalLink className="h-4 w-4 text-leaf" />
                <span className="flex-1">View storefront</span>
              </Link>
              <button
                type="button"
                onClick={async () => {
                  await adminLogout();
                  window.location.href = "/admin/login";
                }}
                className="flex w-full items-center gap-2 rounded-xl border border-border bg-card/80 px-3 py-2 text-sm text-muted-foreground hover:border-terracotta hover:bg-terracotta/10 hover:text-terracotta transition"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="md:hidden border-b border-border bg-card px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-primary-foreground">
              <Leaf className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="font-display text-lg leading-none">Admin</div>
              <div className="text-[11px] text-muted-foreground truncate">{username}</div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-primary"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Store
            </Link>
            <button
              type="button"
              onClick={async () => {
                await adminLogout();
                window.location.href = "/admin/login";
              }}
              className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:text-terracotta"
            >
              <LogOut className="h-3.5 w-3.5" /> Out
            </button>
          </div>
        </header>
        <div className="md:hidden overflow-x-auto border-b border-border bg-card px-2 py-2 flex gap-1">
          {links.map((l) => {
            const active = l.exact ? pathname === l.to : pathname.startsWith(l.to);
            return (
              <Link
                key={l.to}
                to={l.to}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1.5 text-xs transition",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-foreground/80",
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </div>
        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  FileText,
  FolderTree,
  LayoutDashboard,
  Leaf,
  LogOut,
  MessageSquare,
  Package,
  ShoppingBag,
} from "lucide-react";
import { adminLogout } from "@/api/auth";
import { cn } from "@/lib/utils";

const links = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/messages", label: "Messages", icon: MessageSquare },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/categories", label: "Categories", icon: FolderTree },
  { to: "/admin/content", label: "Site content", icon: FileText },
  { to: "/admin/budget", label: "Budget", icon: BarChart3 },
] as const;

export function AdminShell({ username }: { username: string }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen bg-secondary/40 flex">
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
        <div className="p-4 border-t border-border space-y-2">
          <div className="text-xs text-muted-foreground">Signed in as {username}</div>
          <Link to="/" className="block text-xs text-primary hover:underline">
            View storefront
          </Link>
          <button
            type="button"
            onClick={async () => {
              await adminLogout();
              window.location.href = "/admin/login";
            }}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-terracotta"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="md:hidden border-b border-border bg-card px-4 py-3 flex items-center justify-between">
          <div className="font-display text-lg">Admin</div>
          <Link to="/" className="text-sm text-primary">
            Store
          </Link>
        </header>
        <div className="md:hidden overflow-x-auto border-b border-border bg-card px-2 py-2 flex gap-1">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="shrink-0 rounded-full px-3 py-1.5 text-xs bg-secondary"
            >
              {l.label}
            </Link>
          ))}
        </div>
        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

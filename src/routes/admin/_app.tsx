import { createFileRoute, redirect, Outlet } from "@tanstack/react-router";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/api/auth";

/**
 * Second auth check for every dashboard page (orders, products, budget, …).
 * Parent /admin already redirects guests; this blocks any path that skips it.
 */
export const Route = createFileRoute("/admin/_app")({
  beforeLoad: async ({ context, location }) => {
    const fromParent = context.adminUsername;
    if (fromParent) {
      return { admin: fromParent };
    }

    // Defense in depth if parent context is missing
    const session = await getAdminSession();
    if (!session.authenticated) {
      throw redirect({
        to: "/admin/login",
        search: { redirect: `${location.pathname}${location.searchStr || ""}` },
      });
    }
    return { admin: session.username };
  },
  component: () => {
    const { admin } = Route.useRouteContext();
    return <AdminShell username={admin} />;
  },
});

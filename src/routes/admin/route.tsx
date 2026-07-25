import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { getAdminSession } from "@/api/auth";
import { isAdminLoginPath } from "@/lib/admin-guard";

/**
 * Auth gate for the entire /admin tree.
 * Login is public; every other admin URL requires a valid session cookie.
 */
export const Route = createFileRoute("/admin")({
  beforeLoad: async ({ location }) => {
    if (isAdminLoginPath(location.pathname)) {
      return { adminAuthenticated: false as const, adminUsername: null as string | null };
    }

    const session = await getAdminSession();
    if (!session.authenticated) {
      const next = `${location.pathname}${location.searchStr || ""}`;
      throw redirect({
        to: "/admin/login",
        search: { redirect: next },
      });
    }

    return {
      adminAuthenticated: true as const,
      adminUsername: session.username,
    };
  },
  component: () => <Outlet />,
});

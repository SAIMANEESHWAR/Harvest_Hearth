import { createFileRoute, redirect, Outlet } from "@tanstack/react-router";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/api/auth";

export const Route = createFileRoute("/admin/_app")({
  beforeLoad: async () => {
    const session = await getAdminSession();
    if (!session.authenticated) {
      throw redirect({ to: "/admin/login" });
    }
    return { admin: session.username };
  },
  component: () => {
    const { admin } = Route.useRouteContext();
    return <AdminShell username={admin} />;
  },
});

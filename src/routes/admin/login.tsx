import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Leaf } from "lucide-react";
import { adminLogin, getAdminSession } from "@/api/auth";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { safeAdminRedirect } from "@/lib/admin-guard";

const searchSchema = z.object({
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/admin/login")({
  validateSearch: (s) => searchSchema.parse(s),
  beforeLoad: async ({ search }) => {
    const session = await getAdminSession();
    if (session.authenticated) {
      throw redirect({ to: safeAdminRedirect(search.redirect) });
    }
  },
  head: () => ({
    meta: [{ title: "Admin login — Harvest & Hearth" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminLogin,
});

function AdminLogin() {
  const { redirect: redirectTo } = Route.useSearch();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await adminLogin({ data: { username: username.trim(), password } });
      if (!result?.ok) throw new Error("Invalid username or password");
      // Full navigation so the admin session cookie is applied before protected routes load
      window.location.assign(safeAdminRedirect(redirectTo));
    } catch (err) {
      const message =
        err instanceof Error && err.message && !err.message.includes("<!doctype")
          ? err.message.replace(/^Error:\s*/i, "")
          : "Invalid username or password";
      setError(
        message === "Invalid credentials" ? "Invalid username or password" : message,
      );
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-secondary/50 px-4">
      <form onSubmit={submit} className="surface-card w-full max-w-md p-8 space-y-5">
        <div className="flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground">
            <Leaf className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl">Admin login</h1>
            <p className="text-sm text-muted-foreground">Manage products, orders & budget</p>
          </div>
        </div>
        {error && (
          <div className="rounded-lg bg-terracotta/10 text-terracotta text-sm px-3 py-2">{error}</div>
        )}
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Username</span>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30"
            autoComplete="username"
            required
          />
        </label>
        <PasswordInput
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-primary text-primary-foreground py-3 font-medium hover:bg-primary/90 disabled:opacity-60"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
        <p className="text-center text-xs text-muted-foreground">
          <Link to="/" className="text-primary hover:underline">
            ← Back to store
          </Link>
        </p>
      </form>
    </div>
  );
}

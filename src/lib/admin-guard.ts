/** Paths that must stay public inside /admin */
export function isAdminLoginPath(pathname: string) {
  return pathname === "/admin/login" || pathname.startsWith("/admin/login/");
}

/** Safe post-login destination — admin paths only, never the login page itself. */
export function safeAdminRedirect(target: string | undefined, fallback = "/admin") {
  if (!target) return fallback;
  if (!target.startsWith("/admin")) return fallback;
  if (isAdminLoginPath(target.split("?")[0] ?? target)) return fallback;
  return target;
}

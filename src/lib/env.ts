import { config } from "dotenv";
import path from "path";

let loaded = false;

/**
 * Load .env for local/dev.
 * `override: true` so edits to ADMIN_* in .env win over stale process.env
 * (Vite restarts can leave old values in memory otherwise).
 * On Vercel there is typically no .env file; platform env stays as-is.
 */
export function loadEnv() {
  if (loaded) return;
  loaded = true;
  config({ path: path.resolve(process.cwd(), ".env"), override: true });
}

/** Read env at runtime (bracket access avoids Vite stripping unknown keys). */
export function env(name: string): string | undefined {
  loadEnv();
  const value = process.env[name];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export function requireEnv(name: string): string {
  const value = env(name);
  if (!value) {
    throw new Error(`${name} is required. Set it in .env or your host environment variables.`);
  }
  return value;
}

export function getAdminCredentials() {
  loadEnv();
  const username = env("ADMIN_USERNAME");
  const password = env("ADMIN_PASSWORD");

  if (!username || !password) {
    throw new Error(
      "ADMIN_USERNAME and ADMIN_PASSWORD must be set in .env (local) or Vercel Environment Variables (deploy).",
    );
  }

  return { username, password };
}

export function getSessionSecret() {
  return requireEnv("ADMIN_SESSION_SECRET");
}

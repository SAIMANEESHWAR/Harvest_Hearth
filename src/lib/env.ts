import { config } from "dotenv";
import path from "path";

let loaded = false;

/**
 * Load local .env for development.
 * Never override platform env on Vercel/production — Vercel ADMIN_* must win.
 * Locally, override so edits to .env apply after Vite restarts.
 */
export function loadEnv() {
  if (loaded) return;
  loaded = true;
  const onPlatform = process.env.VERCEL === "1" || process.env.NODE_ENV === "production";
  config({
    path: path.resolve(process.cwd(), ".env"),
    override: !onPlatform,
  });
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

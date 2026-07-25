import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { getCookie, setCookie, deleteCookie } from "@tanstack/react-start/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { getSessionSecret } from "@/lib/env";
import { ensureSeeded } from "@/lib/seed";

const COOKIE = "hh_admin_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function secret() {
  return getSessionSecret();
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

/** Encode so usernames with "." (e.g. emails) don't break token parsing. */
function encodeSubject(value: string) {
  return Buffer.from(value, "utf8").toString("base64url");
}

function decodeSubject(value: string) {
  try {
    return Buffer.from(value, "base64url").toString("utf8");
  } catch {
    return null;
  }
}

function makeToken(username: string) {
  const exp = Date.now() + MAX_AGE * 1000;
  const body = `${encodeSubject(username)}.${exp}`;
  return `${body}.${sign(body)}`;
}

function verifyToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [subject, expStr, sig] = parts;
  const body = `${subject}.${expStr}`;
  const expected = sign(body);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  if (Number(expStr) < Date.now()) return null;
  const username = decodeSubject(subject);
  return username && username.length > 0 ? username : null;
}

function cookieSecure() {
  return process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
}

export const requireAdmin = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    await ensureSeeded();
    const username = verifyToken(getCookie(COOKIE));
    if (!username) {
      throw new Error("Unauthorized");
    }
    return next({ context: { admin: username } });
  },
);

export const adminLogin = createServerFn({ method: "POST" })
  .validator(
    z.object({
      username: z.string().min(1),
      password: z.string().min(1),
    }),
  )
  .handler(async ({ data }) => {
    await ensureSeeded();
    const db = await getDb();
    const admin = await db.collection("admins").findOne({ username: data.username });
    if (!admin?.passwordHash) throw new Error("Invalid credentials");
    const ok = await bcrypt.compare(data.password, admin.passwordHash as string);
    if (!ok) throw new Error("Invalid credentials");
    setCookie(COOKIE, makeToken(data.username), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: MAX_AGE,
      secure: cookieSecure(),
    });
    return { ok: true, username: data.username };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  deleteCookie(COOKIE, { path: "/", secure: cookieSecure() });
  return { ok: true };
});

export const getAdminSession = createServerFn({ method: "GET" }).handler(async () => {
  await ensureSeeded();
  const username = verifyToken(getCookie(COOKIE));
  return username ? { authenticated: true as const, username } : { authenticated: false as const };
});

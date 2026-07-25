import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { getCookie, setCookie, deleteCookie } from "@tanstack/react-start/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { ObjectId, type WithId, type Document } from "mongodb";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import type { CartItem, CustomerUser } from "@/lib/types";

const COOKIE = "hh_user_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function secret() {
  return process.env.ADMIN_SESSION_SECRET ?? "hh-dev-secret-change-me";
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

function makeToken(userId: string) {
  const exp = Date.now() + MAX_AGE * 1000;
  const body = `${userId}.${exp}`;
  return `${body}.${sign(body)}`;
}

function verifyToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [userId, expStr, sig] = parts;
  const body = `${userId}.${expStr}`;
  const expected = sign(body);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  if (Number(expStr) < Date.now()) return null;
  if (!ObjectId.isValid(userId)) return null;
  return userId;
}

function mapUser(doc: WithId<Document>): CustomerUser {
  return {
    id: doc._id.toString(),
    name: doc.name as string,
    email: doc.email as string,
    phone: (doc.phone as string) || undefined,
  };
}

async function getUserDoc(userId: string) {
  const db = await getDb();
  return db.collection("users").findOne({ _id: new ObjectId(userId) });
}

export const requireCustomer = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    await ensureSeeded();
    const userId = verifyToken(getCookie(COOKIE));
    if (!userId) throw new Error("Please log in to continue");
    const user = await getUserDoc(userId);
    if (!user) throw new Error("Please log in to continue");
    return next({
      context: {
        userId,
        user: mapUser(user),
        cart: (user.cart as CartItem[]) ?? [],
        wishlist: (user.wishlist as string[]) ?? [],
      },
    });
  },
);

export const registerCustomer = createServerFn({ method: "POST" })
  .validator(
    z.object({
      name: z.string().min(2),
      email: z.string().email(),
      phone: z.string().min(10).optional().or(z.literal("")),
      password: z.string().min(6),
    }),
  )
  .handler(async ({ data }) => {
    await ensureSeeded();
    const db = await getDb();
    const email = data.email.toLowerCase().trim();
    const existing = await db.collection("users").findOne({ email });
    if (existing) throw new Error("An account with this email already exists");

    const now = new Date();
    const result = await db.collection("users").insertOne({
      name: data.name.trim(),
      email,
      phone: data.phone || undefined,
      passwordHash: await bcrypt.hash(data.password, 10),
      cart: [],
      wishlist: [],
      createdAt: now,
      updatedAt: now,
    });

    const userId = result.insertedId.toString();
    setCookie(COOKIE, makeToken(userId), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: MAX_AGE,
      secure: process.env.NODE_ENV === "production",
    });

    return {
      user: { id: userId, name: data.name.trim(), email, phone: data.phone || undefined },
      cart: [] as CartItem[],
      wishlist: [] as string[],
    };
  });

export const loginCustomer = createServerFn({ method: "POST" })
  .validator(
    z.object({
      email: z.string().email(),
      password: z.string().min(1),
    }),
  )
  .handler(async ({ data }) => {
    await ensureSeeded();
    const db = await getDb();
    const user = await db.collection("users").findOne({
      email: data.email.toLowerCase().trim(),
    });
    if (!user?.passwordHash) throw new Error("Invalid email or password");
    const ok = await bcrypt.compare(data.password, user.passwordHash as string);
    if (!ok) throw new Error("Invalid email or password");

    const userId = user._id.toString();
    setCookie(COOKIE, makeToken(userId), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: MAX_AGE,
      secure: process.env.NODE_ENV === "production",
    });

    return {
      user: mapUser(user),
      cart: (user.cart as CartItem[]) ?? [],
      wishlist: (user.wishlist as string[]) ?? [],
    };
  });

export const logoutCustomer = createServerFn({ method: "POST" }).handler(async () => {
  deleteCookie(COOKIE, { path: "/" });
  return { ok: true };
});

export const getCustomerSession = createServerFn({ method: "GET" }).handler(async () => {
  await ensureSeeded();
  const userId = verifyToken(getCookie(COOKIE));
  if (!userId) {
    return { authenticated: false as const };
  }
  const user = await getUserDoc(userId);
  if (!user) return { authenticated: false as const };
  return {
    authenticated: true as const,
    user: mapUser(user),
    cart: (user.cart as CartItem[]) ?? [],
    wishlist: (user.wishlist as string[]) ?? [],
  };
});

const cartItemSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  unit: z.string(),
  price: z.number(),
  image: z.string(),
  quantity: z.number().int().positive(),
});

async function saveShop(userId: string, cart: CartItem[], wishlist: string[]) {
  const db = await getDb();
  await db.collection("users").updateOne(
    { _id: new ObjectId(userId) },
    { $set: { cart, wishlist, updatedAt: new Date() } },
  );
  return { cart, wishlist };
}

export const addToCartServer = createServerFn({ method: "POST" })
  .middleware([requireCustomer])
  .validator(
    z.object({
      item: cartItemSchema.omit({ quantity: true }),
      qty: z.number().int().positive().default(1),
    }),
  )
  .handler(async ({ data, context }) => {
    const cart = [...context.cart];
    const existing = cart.find((c) => c.id === data.item.id);
    if (existing) {
      existing.quantity += data.qty;
    } else {
      cart.push({ ...data.item, quantity: data.qty });
    }
    return saveShop(context.userId, cart, context.wishlist);
  });

export const updateCartQtyServer = createServerFn({ method: "POST" })
  .middleware([requireCustomer])
  .validator(z.object({ id: z.string(), qty: z.number().int() }))
  .handler(async ({ data, context }) => {
    const next =
      data.qty <= 0
        ? context.cart.filter((c) => c.id !== data.id)
        : context.cart.map((c) =>
            c.id === data.id ? { ...c, quantity: Math.max(1, data.qty) } : c,
          );
    return saveShop(context.userId, next, context.wishlist);
  });

export const removeFromCartServer = createServerFn({ method: "POST" })
  .middleware([requireCustomer])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const cart = context.cart.filter((c) => c.id !== data.id);
    return saveShop(context.userId, cart, context.wishlist);
  });

export const clearCartServer = createServerFn({ method: "POST" })
  .middleware([requireCustomer])
  .handler(async ({ context }) => saveShop(context.userId, [], context.wishlist));

export const toggleWishlistServer = createServerFn({ method: "POST" })
  .middleware([requireCustomer])
  .validator(z.object({ productId: z.string() }))
  .handler(async ({ data, context }) => {
    const wishlist = context.wishlist.includes(data.productId)
      ? context.wishlist.filter((id) => id !== data.productId)
      : [...context.wishlist, data.productId];
    return saveShop(context.userId, context.cart, wishlist);
  });

export const mergeGuestShopServer = createServerFn({ method: "POST" })
  .middleware([requireCustomer])
  .validator(
    z.object({
      cart: z.array(cartItemSchema).default([]),
      wishlist: z.array(z.string()).default([]),
    }),
  )
  .handler(async ({ data, context }) => {
    // Merge guest local cart into user cart on login
    const map = new Map<string, CartItem>();
    for (const item of context.cart) map.set(item.id, { ...item });
    for (const item of data.cart) {
      const existing = map.get(item.id);
      if (existing) {
        existing.quantity += item.quantity;
      } else {
        map.set(item.id, { ...item });
      }
    }
    const wishlist = [...new Set([...context.wishlist, ...data.wishlist])];
    return saveShop(context.userId, [...map.values()], wishlist);
  });

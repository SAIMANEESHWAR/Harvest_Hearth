import { getDb } from "@/lib/db";
import bcrypt from "bcryptjs";

let seeding: Promise<void> | null = null;

/** Ensures indexes + admin credentials from env. Products/categories come from admin only. */
export async function ensureSeeded() {
  if (!seeding) {
    seeding = (async () => {
      const db = await getDb();
      const username = process.env.ADMIN_USERNAME ?? "admin";
      const password = process.env.ADMIN_PASSWORD ?? "admin123";
      const passwordHash = await bcrypt.hash(password, 10);

      // Keep admin login in sync with .env so auth always works after password changes
      await db.collection("admins").updateOne(
        { username },
        {
          $set: { username, passwordHash, updatedAt: new Date() },
          $setOnInsert: { createdAt: new Date() },
        },
        { upsert: true },
      );

      await db.collection("products").createIndex({ slug: 1 }, { unique: true });
      await db.collection("categories").createIndex({ slug: 1 }, { unique: true });
      await db.collection("orders").createIndex({ orderNumber: 1 }, { unique: true });
      await db.collection("orders").createIndex({ createdAt: -1 });
      await db.collection("orders").createIndex({ userId: 1 });
      await db.collection("users").createIndex({ email: 1 }, { unique: true });
      await db.collection("admins").createIndex({ username: 1 }, { unique: true });
      await db.collection("complaints").createIndex({ createdAt: -1 });
      await db.collection("complaints").createIndex({ status: 1 });
      await db.collection("bulk_requests").createIndex({ createdAt: -1 });
      await db.collection("bulk_requests").createIndex({ status: 1 });
    })().catch((err) => {
      seeding = null;
      throw err;
    });
  }
  return seeding;
}

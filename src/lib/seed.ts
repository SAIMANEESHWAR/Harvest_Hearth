import { getDb } from "@/lib/db";
import { getAdminCredentials, loadEnv } from "@/lib/env";
import bcrypt from "bcryptjs";

let seeding: Promise<void> | null = null;

/** Ensures indexes + admin credentials from env only (no hardcoded passwords). */
export async function ensureSeeded() {
  if (!seeding) {
    seeding = (async () => {
      loadEnv();
      const db = await getDb();
      const { username, password } = getAdminCredentials();
      const passwordHash = await bcrypt.hash(password, 10);

      // Sync the env-defined admin account
      await db.collection("admins").updateOne(
        { username },
        {
          $set: { username, passwordHash, updatedAt: new Date() },
          $setOnInsert: { createdAt: new Date() },
        },
        { upsert: true },
      );

      // Remove any other admin users so old hardcoded accounts cannot be used
      await db.collection("admins").deleteMany({ username: { $ne: username } });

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

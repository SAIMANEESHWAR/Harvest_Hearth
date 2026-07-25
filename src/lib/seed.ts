import { getDb } from "@/lib/db";
import { getAdminCredentials, loadEnv } from "@/lib/env";
import bcrypt from "bcryptjs";

let seeding: Promise<void> | null = null;
let seededFingerprint: string | null = null;

/** Ensures indexes + admin credentials from env only (no hardcoded passwords). */
export async function ensureSeeded() {
  loadEnv();
  const { username, password } = getAdminCredentials();
  const fingerprint = `${username}:${password}`;

  // Same process already synced these credentials — skip expensive bcrypt/index work
  if (seededFingerprint === fingerprint) return;

  if (!seeding) {
    seeding = (async () => {
      const db = await getDb();
      const existing = await db.collection("admins").findOne({ username });
      const passwordMatches =
        existing?.passwordHash &&
        (await bcrypt.compare(password, existing.passwordHash as string));

      if (!passwordMatches) {
        const passwordHash = await bcrypt.hash(password, 10);
        await db.collection("admins").updateOne(
          { username },
          {
            $set: { username, passwordHash, updatedAt: new Date() },
            $setOnInsert: { createdAt: new Date() },
          },
          { upsert: true },
        );
      }

      // Keep only the env-defined admin account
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

      seededFingerprint = fingerprint;
    })()
      .catch((err) => {
        seeding = null;
        seededFingerprint = null;
        throw err;
      })
      .finally(() => {
        seeding = null;
      });
  }

  return seeding;
}

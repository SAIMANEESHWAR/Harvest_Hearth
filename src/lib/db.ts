import { config } from "dotenv";
import path from "path";
import dns from "dns";
import { MongoClient, type Db } from "mongodb";

const onPlatform = process.env.VERCEL === "1" || process.env.NODE_ENV === "production";
config({
  path: path.resolve(process.cwd(), ".env"),
  override: !onPlatform,
});

// Prefer public DNS so mongodb+srv SRV lookups succeed on some Windows networks
try {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch {
  /* ignore */
}

/** Always use this Atlas database — never fall back to local laptop data */
export const CLOUD_DB_NAME = "harvest-hearth";

function resolveUri(): string {
  const uri = process.env["MONGODB_URI"]?.trim();
  if (!uri) {
    throw new Error("MONGODB_URI is required. Set your MongoDB Atlas connection string in .env");
  }
  if (/127\.0\.0\.1|localhost/i.test(uri)) {
    throw new Error("MONGODB_URI must point to MongoDB Atlas (cloud), not a local database");
  }
  return uri;
}

declare global {
  // eslint-disable-next-line no-var
  var __hhMongo: { client: MongoClient; db: Db; uri: string; promise?: Promise<MongoClient> } | undefined;
}

export async function getDb(): Promise<Db> {
  const uri = resolveUri();

  // Reconnect if URI changed (e.g. after switching to Atlas)
  if (globalThis.__hhMongo && globalThis.__hhMongo.uri !== uri) {
    try {
      await globalThis.__hhMongo.client.close();
    } catch {
      /* ignore */
    }
    globalThis.__hhMongo = undefined;
  }

  if (globalThis.__hhMongo?.db) return globalThis.__hhMongo.db;

  if (!globalThis.__hhMongo) {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 20000,
    });
    globalThis.__hhMongo = {
      client,
      db: undefined as unknown as Db,
      uri,
      promise: client.connect(),
    };
  }

  try {
    const client = await globalThis.__hhMongo.promise!;
    const db = client.db(CLOUD_DB_NAME);
    globalThis.__hhMongo = { client, db, uri };
    return db;
  } catch (err) {
    globalThis.__hhMongo = undefined;
    throw err;
  }
}

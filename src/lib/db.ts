import { config } from "dotenv";
import path from "path";
import dns from "dns";
import { MongoClient, type Db } from "mongodb";

// Load .env from project root (works even if cwd differs)
config({ path: path.resolve(process.cwd(), ".env") });

// Prefer public DNS so mongodb+srv SRV lookups succeed on some Windows networks
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("MONGODB_URI is required. Set your MongoDB Atlas connection string in .env");
}
if (/127\.0\.0\.1|localhost/i.test(uri)) {
  throw new Error("MONGODB_URI must point to MongoDB Atlas (cloud), not a local database");
}

/** Always use this Atlas database — never fall back to local laptop data */
export const CLOUD_DB_NAME = "harvest-hearth";

declare global {
  // eslint-disable-next-line no-var
  var __hhMongo: { client: MongoClient; db: Db; uri: string; promise?: Promise<MongoClient> } | undefined;
}

export async function getDb(): Promise<Db> {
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
    const client = new MongoClient(uri);
    globalThis.__hhMongo = {
      client,
      db: undefined as unknown as Db,
      uri,
      promise: client.connect(),
    };
  }

  const client = await globalThis.__hhMongo.promise!;
  const db = client.db(CLOUD_DB_NAME);
  globalThis.__hhMongo = { client, db, uri };
  return db;
}

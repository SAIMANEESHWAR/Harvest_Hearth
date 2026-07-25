import { config } from "dotenv";
config();

import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/harvest-hearth";

declare global {
  // eslint-disable-next-line no-var
  var __hhMongo: { client: MongoClient; db: Db; promise?: Promise<MongoClient> } | undefined;
}

export async function getDb(): Promise<Db> {
  if (globalThis.__hhMongo?.db) return globalThis.__hhMongo.db;

  if (!globalThis.__hhMongo) {
    const client = new MongoClient(uri);
    globalThis.__hhMongo = {
      client,
      db: undefined as unknown as Db,
      promise: client.connect(),
    };
  }

  const client = await globalThis.__hhMongo.promise!;
  const db = client.db();
  globalThis.__hhMongo = { client, db };
  return db;
}

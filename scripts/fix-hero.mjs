import dns from "dns";
import { config } from "dotenv";
import { MongoClient } from "mongodb";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
config();

const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 20000 });
await client.connect();
const db = client.db("harvest-hearth");
const r = await db.collection("site_settings").updateOne(
  { key: "main" },
  { $set: { heroAccent2: "Farm", heroMiddle: "from our", updatedAt: new Date() } },
);
const doc = await db.collection("site_settings").findOne(
  { key: "main" },
  { projection: { heroAccent1: 1, heroMiddle: 1, heroAccent2: 1, heroLine2: 1 } },
);
console.log("updated", r.modifiedCount, doc);
await client.close();

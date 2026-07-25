import dns from "dns";
import fs from "fs";
import path from "path";
import { MongoClient } from "mongodb";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const LOCAL = "mongodb://127.0.0.1:27017/harvest-hearth";
const ATLAS = process.env.MONGODB_URI;
if (!ATLAS) {
  console.error("Set MONGODB_URI in .env before running this script");
  process.exit(1);
}

function toDataUrl(imgPath) {
  if (!imgPath || typeof imgPath !== "string") return imgPath;
  if (imgPath.startsWith("data:") || imgPath.startsWith("http")) return imgPath;
  const rel = imgPath.replace(/^\/+/, "");
  const file = path.join(process.cwd(), "public", rel);
  if (!fs.existsSync(file)) {
    console.warn("missing file", file);
    return imgPath;
  }
  const buf = fs.readFileSync(file);
  const ext = path.extname(file).slice(1).toLowerCase();
  const mime =
    ext === "jpg" || ext === "jpeg"
      ? "image/jpeg"
      : ext === "png"
        ? "image/png"
        : ext === "webp"
          ? "image/webp"
          : "image/jpeg";
  return `data:${mime};base64,${buf.toString("base64")}`;
}

function embedImages(doc) {
  if (doc.image) doc.image = toDataUrl(doc.image);
  return doc;
}

const srcClient = new MongoClient(LOCAL);
const dstClient = new MongoClient(ATLAS, { serverSelectionTimeoutMS: 30000 });

await srcClient.connect();
await dstClient.connect();
const src = srcClient.db();
const dst = dstClient.db();

const cats = (await src.collection("categories").find({}).toArray()).map(embedImages);
await dst.collection("categories").deleteMany({});
if (cats.length) await dst.collection("categories").insertMany(cats);
console.log("categories", cats.length, "(images embedded in MongoDB)");

const products = (await src.collection("products").find({}).toArray()).map(embedImages);
await dst.collection("products").deleteMany({});
if (products.length) await dst.collection("products").insertMany(products);
console.log("products", products.length, "(images embedded in MongoDB)");

for (const name of ["admins", "users", "site_settings", "orders", "complaints"]) {
  const docs = await src.collection(name).find({}).toArray();
  await dst.collection(name).deleteMany({});
  if (docs.length) await dst.collection(name).insertMany(docs);
  else await dst.createCollection(name).catch(() => {});
  console.log(name, docs.length);
}

console.log("--- atlas ---");
for (const { name } of await dst.listCollections().toArray()) {
  const sample = await dst.collection(name).findOne({});
  const img = sample?.image
    ? String(sample.image).startsWith("data:")
      ? "base64-in-db"
      : String(sample.image).slice(0, 40)
    : "-";
  console.log(`${name}: ${await dst.collection(name).countDocuments()} img:${img}`);
}

await srcClient.close();
await dstClient.close();
console.log("done");

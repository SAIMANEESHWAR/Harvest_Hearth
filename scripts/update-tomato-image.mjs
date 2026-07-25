import dns from "dns";
import fs from "fs";
import { config } from "dotenv";
import { MongoClient } from "mongodb";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
config();

const file =
  "C:/Users/SAI/.cursor/projects/d-desktop-top-organic-groove/assets/tomatoes-product.png";
const buf = fs.readFileSync(file);
console.log("bytes", buf.length);

let dataUrl;
try {
  const sharp = (await import("sharp")).default;
  const out = await sharp(buf).resize(800, 800, { fit: "cover" }).jpeg({ quality: 78 }).toBuffer();
  console.log("jpeg", out.length);
  dataUrl = `data:image/jpeg;base64,${out.toString("base64")}`;
} catch {
  dataUrl = `data:image/png;base64,${buf.toString("base64")}`;
}

const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 20000 });
await client.connect();
const r = await client
  .db("harvest-hearth")
  .collection("products")
  .updateOne({ slug: "farm-fresh-tomatoes" }, { $set: { image: dataUrl, updatedAt: new Date() } });
console.log("tomato updated", r.modifiedCount);
await client.close();

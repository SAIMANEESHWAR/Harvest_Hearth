/**
 * Replace broken product image URLs in Atlas with verified Unsplash CDN URLs.
 * Usage: node scripts/fix-product-images.mjs
 */
import dns from "dns";
import { config } from "dotenv";
import { MongoClient } from "mongodb";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
config();

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI required");
  process.exit(1);
}

const img = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&h=800&q=80`;

/** Verified working Unsplash photo IDs (Range GET check) */
const replacements = {
  "farm-fresh-tomatoes": img("photo-1592924357228-91a4daadcfea"),
  "crisp-cucumbers": img("photo-1604977042946-1eecc30f269e"),
  papaya: img("photo-1526318472351-c75fcf070305"),
  "fresh-guava": img("photo-1759562443683-651a15a32f06"),
  pomegranate: img("photo-1541344999736-83eca272f6fc"),
  "coriander-bunch": img("photo-1776089770931-e422e57f760c"),
  "lettuce-heads": img("photo-1640958904159-51ae08bd3412"),
  "sweet-basil": img("photo-1748142459630-64c2797a21e2"),
  "rosemary-sprigs": img("photo-1761464644390-3e8615093ce7"),
  "green-peas": img("photo-1531857475897-48f2102b7566"),
  "bottle-gourd": img("photo-1505761123826-a3780a02233f"),
  "lady-finger-okra-": img("photo-1568640895956-e2bad65027b0"),
};

async function isOk(url) {
  try {
    const r = await fetch(url, {
      method: "GET",
      headers: { Range: "bytes=0-0" },
      redirect: "follow",
    });
    return r.ok || r.status === 206;
  } catch {
    return false;
  }
}

for (const [slug, url] of Object.entries(replacements)) {
  const ok = await isOk(url);
  console.log(ok ? "OK" : "FAIL", slug);
  if (!ok) {
    console.error("Aborting: replacement failed for", slug, url);
    process.exit(1);
  }
}

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 30000 });
await client.connect();
const col = client.db("harvest-hearth").collection("products");
const now = new Date();

let updated = 0;
for (const [slug, image] of Object.entries(replacements)) {
  const res = await col.updateOne(
    { slug },
    { $set: { image, updatedAt: now } },
  );
  if (res.matchedCount) {
    updated += 1;
    console.log("updated", slug);
  } else {
    console.warn("no product for slug", slug);
  }
}

console.log(`Updated ${updated} products`);
await client.close();

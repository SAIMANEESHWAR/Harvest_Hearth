import { createServerFn } from "@tanstack/react-start";
import { ObjectId, type WithId, type Document } from "mongodb";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import type { Category, Product } from "@/lib/types";
import { requireAdmin } from "@/api/auth";

function mapCategory(doc: WithId<Document>): Category {
  return {
    id: doc._id.toString(),
    slug: doc.slug,
    name: doc.name,
    image: doc.image,
    description: doc.description,
    sortOrder: doc.sortOrder ?? 0,
    active: doc.active !== false,
  };
}

function mapProduct(doc: WithId<Document>): Product {
  return {
    id: doc._id.toString(),
    slug: doc.slug,
    name: doc.name,
    category: doc.category,
    categoryName: doc.categoryName,
    unit: doc.unit,
    price: doc.price,
    originalPrice: doc.originalPrice ?? undefined,
    image: doc.image,
    description: doc.description,
    stock: doc.stock ?? 0,
    organic: doc.organic,
    seasonal: doc.seasonal,
    featured: doc.featured,
    bestSeller: doc.bestSeller,
    harvestDate: doc.harvestDate,
    storage: doc.storage,
    nutrition: doc.nutrition,
    active: doc.active !== false,
    costPrice: doc.costPrice,
  };
}

const slugify = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const getCategories = createServerFn({ method: "GET" })
  .validator(z.object({ includeInactive: z.boolean().optional() }).optional())
  .handler(async ({ data }) => {
    await ensureSeeded();
    const db = await getDb();
    const filter = data?.includeInactive ? {} : { active: { $ne: false } };
    const docs = await db.collection("categories").find(filter).sort({ sortOrder: 1 }).toArray();
    return docs.map(mapCategory);
  });

export const getProducts = createServerFn({ method: "GET" })
  .validator(
    z
      .object({
        category: z.string().optional(),
        includeInactive: z.boolean().optional(),
        q: z.string().optional(),
      })
      .optional(),
  )
  .handler(async ({ data }) => {
    await ensureSeeded();
    const db = await getDb();
    const filter: Record<string, unknown> = {};
    if (!data?.includeInactive) filter.active = { $ne: false };
    if (data?.category) filter.category = data.category;
    if (data?.q) {
      filter.$or = [
        { name: { $regex: data.q, $options: "i" } },
        { categoryName: { $regex: data.q, $options: "i" } },
        { description: { $regex: data.q, $options: "i" } },
      ];
    }
    const docs = await db.collection("products").find(filter).sort({ createdAt: -1 }).toArray();
    return docs.map(mapProduct);
  });

export const getProductBySlug = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string() }))
  .handler(async ({ data }) => {
    await ensureSeeded();
    const db = await getDb();
    const doc = await db.collection("products").findOne({ slug: data.slug, active: { $ne: false } });
    return doc ? mapProduct(doc) : null;
  });

export const getProductsByIds = createServerFn({ method: "GET" })
  .validator(z.object({ ids: z.array(z.string()) }))
  .handler(async ({ data }) => {
    await ensureSeeded();
    if (!data.ids.length) return [] as Product[];
    const db = await getDb();
    const oids = data.ids.filter((id) => ObjectId.isValid(id)).map((id) => new ObjectId(id));
    const docs = await db.collection("products").find({ _id: { $in: oids } }).toArray();
    return docs.map(mapProduct);
  });

const categoryInput = z.object({
  name: z.string().min(1),
  slug: z.string().optional(),
  image: z.string().min(1),
  description: z.string().default(""),
  sortOrder: z.number().default(0),
  active: z.boolean().default(true),
});

export const createCategory = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(categoryInput)
  .handler(async ({ data }) => {
    const db = await getDb();
    const slug = data.slug?.trim() || slugify(data.name);
    const now = new Date();
    const result = await db.collection("categories").insertOne({
      ...data,
      slug,
      createdAt: now,
      updatedAt: now,
    });
    return { id: result.insertedId.toString() };
  });

export const updateCategory = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(categoryInput.extend({ id: z.string() }))
  .handler(async ({ data }) => {
    const { id, ...rest } = data;
    const db = await getDb();
    const slug = rest.slug?.trim() || slugify(rest.name);
    await db.collection("categories").updateOne(
      { _id: new ObjectId(id) },
      { $set: { ...rest, slug, updatedAt: new Date() } },
    );
    // Keep product categoryName in sync when slug/name changes
    await db.collection("products").updateMany(
      { category: slug },
      { $set: { categoryName: rest.name } },
    );
    return { ok: true };
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const db = await getDb();
    const cat = await db.collection("categories").findOne({ _id: new ObjectId(data.id) });
    if (!cat) throw new Error("Category not found");
    const used = await db.collection("products").countDocuments({ category: cat.slug });
    if (used > 0) throw new Error(`Cannot delete: ${used} products use this category`);
    await db.collection("categories").deleteOne({ _id: new ObjectId(data.id) });
    return { ok: true };
  });

const productInput = z.object({
  name: z.string().min(1),
  slug: z.string().optional(),
  category: z.string().min(1),
  unit: z.string().min(1),
  price: z.number().positive(),
  originalPrice: z.number().positive().optional().nullable(),
  costPrice: z.number().min(0).optional().nullable(),
  image: z.string().min(1),
  description: z.string().default(""),
  stock: z.number().int().min(0).default(0),
  organic: z.boolean().optional(),
  seasonal: z.boolean().optional(),
  featured: z.boolean().optional(),
  bestSeller: z.boolean().optional(),
  harvestDate: z.string().optional(),
  storage: z.string().optional(),
  nutrition: z.string().optional(),
  active: z.boolean().default(true),
});

async function resolveCategoryName(slug: string) {
  const db = await getDb();
  const cat = await db.collection("categories").findOne({ slug });
  if (!cat) throw new Error("Category not found");
  return cat.name as string;
}

export const createProduct = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(productInput)
  .handler(async ({ data }) => {
    const db = await getDb();
    const categoryName = await resolveCategoryName(data.category);
    const slug = data.slug?.trim() || slugify(data.name);
    const now = new Date();
    const { originalPrice, costPrice, ...rest } = data;
    const result = await db.collection("products").insertOne({
      ...rest,
      slug,
      categoryName,
      originalPrice: originalPrice ?? undefined,
      costPrice: costPrice ?? undefined,
      createdAt: now,
      updatedAt: now,
    });
    return { id: result.insertedId.toString() };
  });

export const updateProduct = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(productInput.extend({ id: z.string() }))
  .handler(async ({ data }) => {
    const { id, originalPrice, costPrice, ...rest } = data;
    const db = await getDb();
    const categoryName = await resolveCategoryName(rest.category);
    const slug = rest.slug?.trim() || slugify(rest.name);
    await db.collection("products").updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          ...rest,
          slug,
          categoryName,
          originalPrice: originalPrice ?? undefined,
          costPrice: costPrice ?? undefined,
          updatedAt: new Date(),
        },
      },
    );
    return { ok: true };
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const db = await getDb();
    await db.collection("products").deleteOne({ _id: new ObjectId(data.id) });
    return { ok: true };
  });

export const getProductById = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const db = await getDb();
    const doc = await db.collection("products").findOne({ _id: new ObjectId(data.id) });
    return doc ? mapProduct(doc) : null;
  });

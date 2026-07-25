import { createServerFn } from "@tanstack/react-start";
import { ObjectId, type WithId, type Document } from "mongodb";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import type { BulkRequest, BulkRequestStatus } from "@/lib/types";
import { requireAdmin } from "@/api/auth";
import { getSiteSettings } from "@/api/site";

function mapBulkRequest(doc: WithId<Document>): BulkRequest {
  const items = (doc.items as string) || "";
  const quantity = (doc.quantity as string) || "";
  const notes = (doc.notes as string) || "";
  const legacyMessage = (doc.message as string) || "";
  const message =
    legacyMessage ||
    [items && `Items: ${items}`, quantity && `Quantity: ${quantity}`, notes && `Notes: ${notes}`]
      .filter(Boolean)
      .join("\n");

  return {
    id: doc._id.toString(),
    name: (doc.name as string) || "",
    phone: (doc.phone as string) || "",
    businessName: (doc.businessName as string) || "",
    items,
    quantity,
    deliveryArea: (doc.deliveryArea as string) || "",
    preferredDate: (doc.preferredDate as string) || "",
    notes,
    message,
    status: (doc.status as BulkRequestStatus) || "new",
    whatsappUrl: (doc.whatsappUrl as string) || "",
    createdAt: (doc.createdAt as Date).toISOString(),
    updatedAt: (doc.updatedAt as Date).toISOString(),
  };
}

const collectionName = "bulk_requests";

export const submitBulkRequest = createServerFn({ method: "POST" })
  .validator(
    z.object({
      name: z.string().min(2),
      phone: z.string().min(10),
      businessName: z.string().optional(),
      items: z.string().min(3),
      quantity: z.string().min(1),
      deliveryArea: z.string().min(2),
      preferredDate: z.string().optional(),
      notes: z.string().optional(),
    }),
  )
  .handler(async ({ data }) => {
    await ensureSeeded();
    const db = await getDb();
    const site = await getSiteSettings();
    const wa = site.whatsapp.replace(/\D/g, "");

    const name = data.name.trim();
    const phone = data.phone.trim();
    const businessName = data.businessName?.trim() || "";
    const items = data.items.trim();
    const quantity = data.quantity.trim();
    const deliveryArea = data.deliveryArea.trim();
    const preferredDate = data.preferredDate?.trim() || "";
    const notes = data.notes?.trim() || "";

    const message = [
      `Items: ${items}`,
      `Quantity: ${quantity}`,
      `Delivery area: ${deliveryArea}`,
      preferredDate ? `Preferred date: ${preferredDate}` : null,
      notes ? `Notes: ${notes}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    const text = [
      `*Bulk request — ${site.businessName}*`,
      "",
      `Name: ${name}`,
      `Phone: ${phone}`,
      businessName ? `Business: ${businessName}` : null,
      `Items: ${items}`,
      `Quantity: ${quantity}`,
      `Delivery area: ${deliveryArea}`,
      preferredDate ? `Preferred date: ${preferredDate}` : null,
      notes ? `Notes: ${notes}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    const whatsappUrl = `https://wa.me/${wa}?text=${encodeURIComponent(text)}`;
    const now = new Date();

    const result = await db.collection(collectionName).insertOne({
      name,
      phone,
      businessName,
      items,
      quantity,
      deliveryArea,
      preferredDate,
      notes,
      message,
      status: "new" as BulkRequestStatus,
      whatsappUrl,
      createdAt: now,
      updatedAt: now,
    });

    return {
      id: result.insertedId.toString(),
      whatsappUrl,
    };
  });

/** @deprecated Use submitBulkRequest */
export const submitComplaint = submitBulkRequest;

export const listBulkRequests = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .validator(
    z
      .object({
        status: z.enum(["new", "in_progress", "resolved"]).optional(),
        limit: z.number().optional(),
      })
      .optional(),
  )
  .handler(async ({ data }) => {
    const db = await getDb();
    const filter: Record<string, unknown> = {};
    if (data?.status) filter.status = data.status;

    const primary = await db
      .collection(collectionName)
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(data?.limit ?? 100)
      .toArray();

    // Include legacy complaint submissions if any remain
    const legacy = await db
      .collection("complaints")
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(data?.limit ?? 100)
      .toArray();

    const merged = [...primary, ...legacy]
      .sort(
        (a, b) =>
          new Date(b.createdAt as Date).getTime() - new Date(a.createdAt as Date).getTime(),
      )
      .slice(0, data?.limit ?? 100);

    return merged.map(mapBulkRequest);
  });

/** @deprecated Use listBulkRequests */
export const listComplaints = listBulkRequests;

export const updateBulkRequestStatus = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(
    z.object({
      id: z.string(),
      status: z.enum(["new", "in_progress", "resolved"]),
    }),
  )
  .handler(async ({ data }) => {
    const db = await getDb();
    const oid = new ObjectId(data.id);
    const patch = { $set: { status: data.status, updatedAt: new Date() } };
    const inBulk = await db.collection(collectionName).updateOne({ _id: oid }, patch);
    if (inBulk.matchedCount === 0) {
      await db.collection("complaints").updateOne({ _id: oid }, patch);
    }
    return { ok: true };
  });

/** @deprecated Use updateBulkRequestStatus */
export const updateComplaintStatus = updateBulkRequestStatus;

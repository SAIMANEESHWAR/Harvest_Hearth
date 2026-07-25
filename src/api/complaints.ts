import { createServerFn } from "@tanstack/react-start";
import { ObjectId, type WithId, type Document } from "mongodb";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import type { Complaint, ComplaintStatus } from "@/lib/types";
import { requireAdmin } from "@/api/auth";
import { getSiteSettings } from "@/api/site";

function mapComplaint(doc: WithId<Document>): Complaint {
  return {
    id: doc._id.toString(),
    name: doc.name as string,
    phone: doc.phone as string,
    message: doc.message as string,
    status: (doc.status as ComplaintStatus) || "new",
    whatsappUrl: (doc.whatsappUrl as string) || "",
    createdAt: (doc.createdAt as Date).toISOString(),
    updatedAt: (doc.updatedAt as Date).toISOString(),
  };
}

export const submitComplaint = createServerFn({ method: "POST" })
  .validator(
    z.object({
      name: z.string().min(2),
      phone: z.string().min(10),
      message: z.string().min(5),
    }),
  )
  .handler(async ({ data }) => {
    await ensureSeeded();
    const db = await getDb();
    const site = await getSiteSettings();
    const wa = site.whatsapp.replace(/\D/g, "");

    const text = [
      `*Complaint — ${site.businessName}*`,
      "",
      `Name: ${data.name.trim()}`,
      `Phone: ${data.phone.trim()}`,
      "",
      data.message.trim(),
    ].join("\n");

    const whatsappUrl = `https://wa.me/${wa}?text=${encodeURIComponent(text)}`;
    const now = new Date();

    const result = await db.collection("complaints").insertOne({
      name: data.name.trim(),
      phone: data.phone.trim(),
      message: data.message.trim(),
      status: "new" as ComplaintStatus,
      whatsappUrl,
      createdAt: now,
      updatedAt: now,
    });

    return {
      id: result.insertedId.toString(),
      whatsappUrl,
    };
  });

export const listComplaints = createServerFn({ method: "GET" })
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
    const docs = await db
      .collection("complaints")
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(data?.limit ?? 100)
      .toArray();
    return docs.map(mapComplaint);
  });

export const updateComplaintStatus = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(
    z.object({
      id: z.string(),
      status: z.enum(["new", "in_progress", "resolved"]),
    }),
  )
  .handler(async ({ data }) => {
    const db = await getDb();
    await db.collection("complaints").updateOne(
      { _id: new ObjectId(data.id) },
      { $set: { status: data.status, updatedAt: new Date() } },
    );
    return { ok: true };
  });

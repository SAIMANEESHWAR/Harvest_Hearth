import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { ObjectId, type WithId, type Document } from "mongodb";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import type { Order, OrderStatus } from "@/lib/types";
import { requireAdmin } from "@/api/auth";
import { getSiteSettings } from "@/api/site";

function mapOrder(doc: WithId<Document>): Order {
  return {
    id: doc._id.toString(),
    orderNumber: doc.orderNumber,
    customerName: doc.customerName,
    phone: doc.phone,
    email: doc.email,
    address: doc.address,
    city: doc.city,
    pincode: doc.pincode,
    notes: doc.notes,
    items: doc.items,
    subtotal: doc.subtotal,
    delivery: doc.delivery,
    total: doc.total,
    status: doc.status,
    whatsappSent: !!doc.whatsappSent,
    whatsappUrl: doc.whatsappUrl ?? "",
    createdAt: (doc.createdAt as Date).toISOString(),
    updatedAt: (doc.updatedAt as Date).toISOString(),
  };
}

function buildWhatsAppMessage(order: {
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  notes?: string;
  items: { name: string; quantity: number; unit: string; price: number }[];
  subtotal: number;
  delivery: number;
  total: number;
}) {
  const lines = [
    `*New order ${order.orderNumber}* — Harvest & Hearth`,
    "",
    `Customer: ${order.customerName}`,
    `Phone: ${order.phone}`,
    `Address: ${order.address}, ${order.city} ${order.pincode}`,
    order.notes ? `Notes: ${order.notes}` : null,
    "",
    "*Items*",
    ...order.items.map(
      (i) => `• ${i.quantity} × ${i.name} (${i.unit}) — ₹${i.price * i.quantity}`,
    ),
    "",
    `Subtotal: ₹${order.subtotal}`,
    `Delivery: ${order.delivery === 0 ? "Free" : `₹${order.delivery}`}`,
    `*Total: ₹${order.total}*`,
  ].filter(Boolean);
  return lines.join("\n");
}

async function whatsappNumber() {
  const fromEnv = process.env.WHATSAPP_NUMBER?.replace(/\D/g, "");
  if (fromEnv) return fromEnv;
  try {
    const site = await getSiteSettings();
    return site.whatsapp.replace(/\D/g, "");
  } catch {
    return "918555041701";
  }
}

async function waMeUrl(message: string) {
  const num = await whatsappNumber();
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

/** Optional Meta Cloud API push to business WhatsApp */
async function sendWhatsAppCloudApi(to: string, message: string) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId) return false;
  try {
    const res = await fetch(`https://graph.facebook.com/v19.0/${phoneId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: to.replace(/\D/g, ""),
        type: "text",
        text: { body: message },
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

const checkoutSchema = z.object({
  customerName: z.string().min(2),
  phone: z.string().min(10),
  email: z.string().email().optional().or(z.literal("")),
  address: z.string().min(5),
  city: z.string().min(2),
  pincode: z.string().min(4),
  notes: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string(),
        slug: z.string(),
        name: z.string(),
        unit: z.string(),
        price: z.number(),
        quantity: z.number().int().positive(),
        image: z.string(),
      }),
    )
    .min(1),
});

export const placeOrder = createServerFn({ method: "POST" })
  .validator(checkoutSchema)
  .handler(async ({ data }) => {
    await ensureSeeded();
    const db = await getDb();

    // Link order to logged-in customer when session cookie is present
    let linkedUserId: string | null = null;
    const raw = getCookie("hh_user_session");
    if (raw) {
      const parts = raw.split(".");
      if (parts.length === 3 && ObjectId.isValid(parts[0]) && Number(parts[1]) > Date.now()) {
        linkedUserId = parts[0];
      }
    }

    // Re-price from DB to prevent tampering
    const ids = data.items
      .map((i) => i.productId)
      .filter((id) => ObjectId.isValid(id))
      .map((id) => new ObjectId(id));
    const products = await db.collection("products").find({ _id: { $in: ids }, active: { $ne: false } }).toArray();
    const byId = new Map(products.map((p) => [p._id.toString(), p]));

    const items = data.items.map((item) => {
      const p = byId.get(item.productId);
      if (!p) throw new Error(`Product unavailable: ${item.name}`);
      if ((p.stock as number) < item.quantity) {
        throw new Error(`Insufficient stock for ${p.name}`);
      }
      return {
        productId: item.productId,
        slug: p.slug as string,
        name: p.name as string,
        unit: p.unit as string,
        price: p.price as number,
        quantity: item.quantity,
        image: (p.image as string) || item.image,
        costPrice: (p.costPrice as number) ?? Math.round((p.price as number) * 0.55),
      };
    });

    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const delivery = subtotal === 0 || subtotal >= 499 ? 0 : 49;
    const total = subtotal + delivery;
    const orderNumber = `HH-${Date.now().toString(36).toUpperCase()}`;
    const now = new Date();

    const messagePayload = {
      orderNumber,
      customerName: data.customerName,
      phone: data.phone,
      address: data.address,
      city: data.city,
      pincode: data.pincode,
      notes: data.notes,
      items,
      subtotal,
      delivery,
      total,
    };
    const message = buildWhatsAppMessage(messagePayload);
    const whatsappUrl = await waMeUrl(message);

    // Notify admin phone via Cloud API when configured; always keep wa.me for customer
    const cloudSent = await sendWhatsAppCloudApi(await whatsappNumber(), message);

    const result = await db.collection("orders").insertOne({
      orderNumber,
      userId: linkedUserId || undefined,
      customerName: data.customerName,
      phone: data.phone,
      email: data.email || undefined,
      address: data.address,
      city: data.city,
      pincode: data.pincode,
      notes: data.notes,
      items,
      subtotal,
      delivery,
      total,
      status: "pending" as OrderStatus,
      whatsappSent: cloudSent,
      whatsappUrl,
      whatsappMessage: message,
      createdAt: now,
      updatedAt: now,
    });

    // Clear account cart after successful order
    if (linkedUserId && ObjectId.isValid(linkedUserId)) {
      await db.collection("users").updateOne(
        { _id: new ObjectId(linkedUserId) },
        { $set: { cart: [], updatedAt: now } },
      );
    }

    // Decrement stock
    for (const item of items) {
      await db.collection("products").updateOne(
        { _id: new ObjectId(item.productId) },
        { $inc: { stock: -item.quantity } },
      );
    }

    return {
      id: result.insertedId.toString(),
      orderNumber,
      total,
      whatsappUrl,
      whatsappSent: cloudSent,
    };
  });

export const listOrders = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .validator(
    z
      .object({
        status: z.string().optional(),
        limit: z.number().optional(),
      })
      .optional(),
  )
  .handler(async ({ data }) => {
    const db = await getDb();
    const filter: Record<string, unknown> = {};
    if (data?.status) filter.status = data.status;
    const docs = await db
      .collection("orders")
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(data?.limit ?? 100)
      .toArray();
    return docs.map(mapOrder);
  });

export const getOrder = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const db = await getDb();
    const doc = await db.collection("orders").findOne({ _id: new ObjectId(data.id) });
    return doc ? mapOrder(doc) : null;
  });

export const updateOrderStatus = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(
    z.object({
      id: z.string(),
      status: z.enum([
        "pending",
        "confirmed",
        "preparing",
        "out_for_delivery",
        "delivered",
        "cancelled",
      ]),
    }),
  )
  .handler(async ({ data }) => {
    const db = await getDb();
    const existing = await db.collection("orders").findOne({ _id: new ObjectId(data.id) });
    if (!existing) throw new Error("Order not found");

    // Restore stock on cancel (once)
    if (data.status === "cancelled" && existing.status !== "cancelled") {
      for (const item of existing.items as { productId: string; quantity: number }[]) {
        if (ObjectId.isValid(item.productId)) {
          await db.collection("products").updateOne(
            { _id: new ObjectId(item.productId) },
            { $inc: { stock: item.quantity } },
          );
        }
      }
    }

    await db.collection("orders").updateOne(
      { _id: new ObjectId(data.id) },
      { $set: { status: data.status, updatedAt: new Date() } },
    );
    return { ok: true };
  });

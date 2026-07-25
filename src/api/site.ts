import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import type { SiteSettings } from "@/lib/types";
import { DEFAULT_SITE_SETTINGS } from "@/lib/site-defaults";
import { requireAdmin } from "@/api/auth";

function mapSettings(doc: Record<string, unknown> | null): SiteSettings {
  if (!doc) return { ...DEFAULT_SITE_SETTINGS, locations: [...DEFAULT_SITE_SETTINGS.locations] };
  return {
    businessName: (doc.businessName as string) || DEFAULT_SITE_SETTINGS.businessName,
    tagline: (doc.tagline as string) || DEFAULT_SITE_SETTINGS.tagline,
    whatsapp: (doc.whatsapp as string) || DEFAULT_SITE_SETTINGS.whatsapp,
    email: (doc.email as string) || DEFAULT_SITE_SETTINGS.email,
    heroEyebrow: (doc.heroEyebrow as string) || DEFAULT_SITE_SETTINGS.heroEyebrow,
    heroAccent1: (doc.heroAccent1 as string) || DEFAULT_SITE_SETTINGS.heroAccent1,
    heroMiddle: (doc.heroMiddle as string) || DEFAULT_SITE_SETTINGS.heroMiddle,
    heroAccent2: (doc.heroAccent2 as string) || DEFAULT_SITE_SETTINGS.heroAccent2,
    heroLine2: (doc.heroLine2 as string) || DEFAULT_SITE_SETTINGS.heroLine2,
    heroSubtitle: (doc.heroSubtitle as string) || DEFAULT_SITE_SETTINGS.heroSubtitle,
    storyHeading: (doc.storyHeading as string) || DEFAULT_SITE_SETTINGS.storyHeading,
    storyTeaser: (doc.storyTeaser as string) || DEFAULT_SITE_SETTINGS.storyTeaser,
    aboutIntro: (doc.aboutIntro as string) || DEFAULT_SITE_SETTINGS.aboutIntro,
    aboutBody1: (doc.aboutBody1 as string) || DEFAULT_SITE_SETTINGS.aboutBody1,
    aboutBody2: (doc.aboutBody2 as string) || DEFAULT_SITE_SETTINGS.aboutBody2,
    footerBlurb: (doc.footerBlurb as string) || DEFAULT_SITE_SETTINGS.footerBlurb,
    locations: Array.isArray(doc.locations) && doc.locations.length
      ? (doc.locations as SiteSettings["locations"])
      : [...DEFAULT_SITE_SETTINGS.locations],
  };
}

async function loadOrCreateSettings(): Promise<SiteSettings> {
  await ensureSeeded();
  const db = await getDb();
  const existing = await db.collection("site_settings").findOne({ key: "main" });
  if (existing) return mapSettings(existing as Record<string, unknown>);

  await db.collection("site_settings").insertOne({
    key: "main",
    ...DEFAULT_SITE_SETTINGS,
    updatedAt: new Date(),
  });
  return { ...DEFAULT_SITE_SETTINGS, locations: [...DEFAULT_SITE_SETTINGS.locations] };
}

export const getSiteSettings = createServerFn({ method: "GET" }).handler(async () => {
  return loadOrCreateSettings();
});

const locationSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  type: z.enum(["farm", "market"]),
  address: z.string().min(1),
  phone: z.string().min(1),
  hours: z.string().min(1),
});

const settingsSchema = z.object({
  businessName: z.string().min(1),
  tagline: z.string().min(1),
  whatsapp: z.string().min(8),
  email: z.string().email(),
  heroEyebrow: z.string(),
  heroAccent1: z.string(),
  heroMiddle: z.string(),
  heroAccent2: z.string(),
  heroLine2: z.string(),
  heroSubtitle: z.string(),
  storyHeading: z.string(),
  storyTeaser: z.string(),
  aboutIntro: z.string(),
  aboutBody1: z.string(),
  aboutBody2: z.string(),
  footerBlurb: z.string(),
  locations: z.array(locationSchema).min(1),
});

export const saveSiteSettings = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(settingsSchema)
  .handler(async ({ data }) => {
    await ensureSeeded();
    const db = await getDb();
    await db.collection("site_settings").updateOne(
      { key: "main" },
      { $set: { ...data, key: "main", updatedAt: new Date() } },
      { upsert: true },
    );
    return { ok: true as const, settings: data };
  });

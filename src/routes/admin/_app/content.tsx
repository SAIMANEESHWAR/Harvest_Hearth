import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Pencil, Save } from "lucide-react";
import { toast } from "sonner";
import { getSiteSettings, saveSiteSettings } from "@/api/site";
import type { SiteLocation, SiteSettings } from "@/lib/types";
import { useSite } from "@/store/site";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/_app/content")({
  loader: () => getSiteSettings(),
  component: SiteContentAdmin,
});

const fieldClass =
  "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-70 disabled:cursor-not-allowed disabled:bg-secondary/40";

function SiteContentAdmin() {
  const loaded = Route.useLoaderData();
  const setGlobal = useSite((s) => s.setSettings);
  const [form, setForm] = useState<SiteSettings>(loaded);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(loaded);
    setEditing(false);
  }, [loaded]);

  const set = (patch: Partial<SiteSettings>) => setForm((f) => ({ ...f, ...patch }));

  const updateLocation = (index: number, patch: Partial<SiteLocation>) => {
    setForm((f) => ({
      ...f,
      locations: f.locations.map((loc, i) => (i === index ? { ...loc, ...patch } : loc)),
    }));
  };

  const startEdit = () => {
    setForm(loaded);
    setEditing(true);
  };

  const cancelEdit = () => {
    setForm(loaded);
    setEditing(false);
  };

  const save = async () => {
    setSaving(true);
    try {
      const result = await saveSiteSettings({ data: form });
      setForm(result.settings);
      setGlobal(result.settings);
      setEditing(false);
      toast.success("Site content saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Site content</h1>
          <p className="text-muted-foreground mt-1">
            {editing
              ? "Editing unlocked — update fields, then click Save."
              : "Content is locked. Click Edit to make changes."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!editing ? (
            <button
              type="button"
              onClick={startEdit}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium hover:bg-secondary"
            >
              <Pencil className="h-4 w-4" /> Edit
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={cancelEdit}
                disabled={saving}
                className="rounded-full border border-border px-5 py-2.5 text-sm font-medium hover:bg-secondary disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void save()}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium disabled:opacity-60"
              >
                <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save"}
              </button>
            </>
          )}
        </div>
      </div>

      <div className={cn("space-y-6", !editing && "pointer-events-none")}>
        <section className="surface-card p-5 space-y-4">
          <h2 className="font-display text-xl">Business</h2>
          <Field label="Business name">
            <input
              className={fieldClass}
              value={form.businessName}
              onChange={(e) => set({ businessName: e.target.value })}
              disabled={!editing}
              required
            />
          </Field>
          <Field label="Tagline">
            <input
              className={fieldClass}
              value={form.tagline}
              onChange={(e) => set({ tagline: e.target.value })}
              disabled={!editing}
              required
            />
          </Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="WhatsApp (digits with country code)">
              <input
                className={fieldClass}
                value={form.whatsapp}
                onChange={(e) => set({ whatsapp: e.target.value.replace(/\D/g, "") })}
                disabled={!editing}
                required
              />
            </Field>
            <Field label="Email">
              <input
                type="email"
                className={fieldClass}
                value={form.email}
                onChange={(e) => set({ email: e.target.value })}
                disabled={!editing}
                required
              />
            </Field>
          </div>
          <Field label="Footer blurb">
            <textarea
              rows={2}
              className={fieldClass}
              value={form.footerBlurb}
              onChange={(e) => set({ footerBlurb: e.target.value })}
              disabled={!editing}
            />
          </Field>
        </section>

        <section className="surface-card p-5 space-y-4">
          <h2 className="font-display text-xl">Homepage hero</h2>
          <Field label="Eyebrow chip">
            <input
              className={fieldClass}
              value={form.heroEyebrow}
              onChange={(e) => set({ heroEyebrow: e.target.value })}
              disabled={!editing}
            />
          </Field>
          <div className="grid sm:grid-cols-3 gap-3">
            <Field label="Accent word 1">
              <input
                className={fieldClass}
                value={form.heroAccent1}
                onChange={(e) => set({ heroAccent1: e.target.value })}
                disabled={!editing}
              />
            </Field>
            <Field label="Middle text">
              <input
                className={fieldClass}
                value={form.heroMiddle}
                onChange={(e) => set({ heroMiddle: e.target.value })}
                disabled={!editing}
              />
            </Field>
            <Field label="Accent word 2">
              <input
                className={fieldClass}
                value={form.heroAccent2}
                onChange={(e) => set({ heroAccent2: e.target.value })}
                disabled={!editing}
              />
            </Field>
          </div>
          <Field label="Second line">
            <input
              className={fieldClass}
              value={form.heroLine2}
              onChange={(e) => set({ heroLine2: e.target.value })}
              disabled={!editing}
            />
          </Field>
          <Field label="Subtitle">
            <textarea
              rows={3}
              className={fieldClass}
              value={form.heroSubtitle}
              onChange={(e) => set({ heroSubtitle: e.target.value })}
              disabled={!editing}
            />
          </Field>
          <p className="text-xs text-muted-foreground">
            Preview: {form.heroAccent1} {form.heroMiddle} {form.heroAccent2} / {form.heroLine2}
          </p>
        </section>

        <section className="surface-card p-5 space-y-4">
          <h2 className="font-display text-xl">Story & about</h2>
          <Field label="Story heading">
            <input
              className={fieldClass}
              value={form.storyHeading}
              onChange={(e) => set({ storyHeading: e.target.value })}
              disabled={!editing}
            />
          </Field>
          <Field label="Homepage story teaser">
            <textarea
              rows={3}
              className={fieldClass}
              value={form.storyTeaser}
              onChange={(e) => set({ storyTeaser: e.target.value })}
              disabled={!editing}
            />
          </Field>
          <Field label="About intro">
            <textarea
              rows={3}
              className={fieldClass}
              value={form.aboutIntro}
              onChange={(e) => set({ aboutIntro: e.target.value })}
              disabled={!editing}
            />
          </Field>
          <Field label="About body 1">
            <textarea
              rows={3}
              className={fieldClass}
              value={form.aboutBody1}
              onChange={(e) => set({ aboutBody1: e.target.value })}
              disabled={!editing}
            />
          </Field>
          <Field label="About body 2">
            <textarea
              rows={3}
              className={fieldClass}
              value={form.aboutBody2}
              onChange={(e) => set({ aboutBody2: e.target.value })}
              disabled={!editing}
            />
          </Field>
        </section>

        <section className="surface-card p-5 space-y-4">
          <h2 className="font-display text-xl">Locations</h2>
          {form.locations.map((loc, index) => (
            <div key={loc.id} className="rounded-xl border border-border p-4 space-y-3">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">{loc.type}</div>
              <Field label="Name">
                <input
                  className={fieldClass}
                  value={loc.name}
                  onChange={(e) => updateLocation(index, { name: e.target.value })}
                  disabled={!editing}
                />
              </Field>
              <Field label="Address">
                <input
                  className={fieldClass}
                  value={loc.address}
                  onChange={(e) => updateLocation(index, { address: e.target.value })}
                  disabled={!editing}
                />
              </Field>
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label="Phone">
                  <input
                    className={fieldClass}
                    value={loc.phone}
                    onChange={(e) => updateLocation(index, { phone: e.target.value })}
                    disabled={!editing}
                  />
                </Field>
                <Field label="Hours">
                  <input
                    className={fieldClass}
                    value={loc.hours}
                    onChange={(e) => updateLocation(index, { hours: e.target.value })}
                    disabled={!editing}
                  />
                </Field>
              </div>
            </div>
          ))}
        </section>
      </div>

      {editing && (
        <div className="sticky bottom-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={cancelEdit}
            disabled={saving}
            className="rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium hover:bg-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void save()}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium disabled:opacity-60"
          >
            <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save"}
          </button>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}

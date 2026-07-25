import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from "@/api/catalog";
import { ImageUpload } from "@/components/admin/ImageUpload";
import type { Category } from "@/lib/types";

export const Route = createFileRoute("/admin/_app/categories")({
  loader: () => getCategories({ data: { includeInactive: true } }),
  component: AdminCategories,
});

const fieldClass =
  "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30";

function AdminCategories() {
  const categories = Route.useLoaderData();
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createCategory({
        data: {
          name,
          description,
          image,
          sortOrder: categories.length + 1,
          active: true,
        },
      });
      toast.success("Category added");
      setName("");
      setDescription("");
      setImage("");
      await router.invalidate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSaving(false);
    }
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await updateCategory({
        data: {
          id: editing.id,
          name: editing.name,
          slug: editing.slug,
          image: editing.image,
          description: editing.description,
          sortOrder: editing.sortOrder,
          active: editing.active,
        },
      });
      toast.success("Category saved");
      setEditing(null);
      await router.invalidate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (cat: Category) => {
    try {
      await updateCategory({
        data: {
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          image: cat.image,
          description: cat.description,
          sortOrder: cat.sortOrder,
          active: !cat.active,
        },
      });
      await router.invalidate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  };

  const remove = async (id: string, catName: string) => {
    if (!confirm(`Delete category “${catName}”?`)) return;
    try {
      await deleteCategory({ data: { id } });
      toast.success("Deleted");
      await router.invalidate();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl">Categories</h1>
        <p className="text-muted-foreground mt-1">
          Categories in MongoDB power shop filters. Edit or add — no static list.
        </p>
      </div>

      {editing && (
        <form onSubmit={saveEdit} className="surface-card p-5 space-y-3 relative">
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
          <h2 className="font-display text-xl">Edit category</h2>
          <input
            required
            value={editing.name}
            onChange={(e) => setEditing({ ...editing, name: e.target.value })}
            className={fieldClass}
            placeholder="Name"
          />
          <ImageUpload
            label="Category image"
            value={editing.image}
            onChange={(next) => setEditing({ ...editing, image: next })}
            required
          />
          <textarea
            rows={2}
            value={editing.description}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            className={fieldClass}
            placeholder="Description"
          />
          <input
            type="number"
            value={editing.sortOrder}
            onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })}
            className={fieldClass}
            placeholder="Sort order"
          />
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={editing.active}
              onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
            />
            Active / visible in shop
          </label>
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium"
          >
            {saving ? "Saving…" : "Save category"}
          </button>
        </form>
      )}

      <form onSubmit={add} className="surface-card p-5 space-y-3">
        <h2 className="font-display text-xl">Add category</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <input
            required
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={fieldClass}
          />
          <input
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={fieldClass}
          />
        </div>
        <ImageUpload label="Category image" value={image} onChange={setImage} required />
        <button
          type="submit"
          disabled={saving || !image}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium disabled:opacity-60"
        >
          <Plus className="h-4 w-4" /> Add category
        </button>
      </form>

      {categories.length === 0 ? (
        <div className="surface-card p-8 text-center text-muted-foreground">
          No categories in the database yet. Add one above.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <div key={c.id} className="surface-card overflow-hidden">
              <img src={c.image} alt="" className="h-32 w-full object-cover" />
              <div className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-display text-lg">{c.name}</div>
                    <div className="text-xs text-muted-foreground">/{c.slug}</div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setEditing(c)}
                      className="p-1.5 rounded-full hover:bg-secondary"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(c.id, c.name)}
                      className="p-1.5 rounded-full hover:bg-secondary text-terracotta"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">{c.description}</p>
                <button
                  type="button"
                  onClick={() => toggle(c)}
                  className="text-xs rounded-full border border-border px-3 py-1 hover:bg-secondary"
                >
                  {c.active ? "Active — click to hide" : "Hidden — click to show"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

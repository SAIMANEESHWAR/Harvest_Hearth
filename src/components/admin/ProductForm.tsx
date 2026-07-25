import { ImageUpload } from "@/components/admin/ImageUpload";

type CategoryOption = { slug: string; name: string; image: string };

export type ProductFormState = {
  name: string;
  category: string;
  unit: string;
  price: number;
  originalPrice: string | number;
  costPrice: string | number;
  image: string;
  description: string;
  stock: number;
  organic: boolean;
  seasonal: boolean;
  featured: boolean;
  bestSeller: boolean;
  active: boolean;
};

const inputClass =
  "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30";

export function ProductForm({
  form,
  set,
  categories,
  onSubmit,
  saving,
}: {
  form: ProductFormState;
  set: (p: Partial<ProductFormState>) => void;
  categories: CategoryOption[];
  onSubmit: (e: React.FormEvent) => void;
  saving: boolean;
}) {
  return (
    <form onSubmit={onSubmit} className="surface-card p-6 space-y-4">
      <label className="block space-y-1.5">
        <span className="text-sm font-medium">Name</span>
        <input
          required
          value={form.name}
          onChange={(e) => set({ name: e.target.value })}
          className={inputClass}
        />
      </label>
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Category</span>
          <select
            value={form.category}
            onChange={(e) => set({ category: e.target.value })}
            className={inputClass}
          >
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Unit</span>
          <input
            required
            value={form.unit}
            onChange={(e) => set({ unit: e.target.value })}
            className={inputClass}
          />
        </label>
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Price (₹)</span>
          <input
            type="number"
            required
            min={1}
            value={form.price}
            onChange={(e) => set({ price: Number(e.target.value) })}
            className={inputClass}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Compare-at (₹)</span>
          <input
            type="number"
            min={0}
            value={form.originalPrice}
            onChange={(e) => set({ originalPrice: e.target.value })}
            className={inputClass}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Cost price (₹)</span>
          <input
            type="number"
            min={0}
            value={form.costPrice}
            onChange={(e) => set({ costPrice: e.target.value })}
            className={inputClass}
            placeholder="Budget analysis"
          />
        </label>
      </div>
      <ImageUpload
        label="Product image"
        value={form.image}
        onChange={(image) => set({ image })}
        required
      />
      <label className="block space-y-1.5">
        <span className="text-sm font-medium">Description</span>
        <textarea
          rows={3}
          value={form.description}
          onChange={(e) => set({ description: e.target.value })}
          className={inputClass}
        />
      </label>
      <label className="block space-y-1.5">
        <span className="text-sm font-medium">Stock</span>
        <input
          type="number"
          min={0}
          value={form.stock}
          onChange={(e) => set({ stock: Number(e.target.value) })}
          className={inputClass}
        />
      </label>
      <div className="flex flex-wrap gap-4 text-sm">
        {(
          [
            ["organic", "Organic"],
            ["seasonal", "Seasonal"],
            ["featured", "Featured"],
            ["bestSeller", "Best seller"],
            ["active", "Active / visible"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form[key]}
              onChange={(e) => set({ [key]: e.target.checked })}
            />
            {label}
          </label>
        ))}
      </div>
      <button
        type="submit"
        disabled={saving}
        className="rounded-full bg-primary text-primary-foreground px-6 py-2.5 text-sm font-medium disabled:opacity-60"
      >
        {saving ? "Saving…" : "Save product"}
      </button>
    </form>
  );
}

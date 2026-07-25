import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ProductForm, type ProductFormState } from "@/components/admin/ProductForm";
import { AdminFormSkeleton } from "@/components/site/LoadingSkeletons";
import { createProduct, getCategories } from "@/api/catalog";

export const Route = createFileRoute("/admin/_app/products/new")({
  pendingComponent: AdminFormSkeleton,
  loader: () => getCategories({ data: { includeInactive: true } }),
  component: NewProduct,
});

function NewProduct() {
  const categories = Route.useLoaderData();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ProductFormState>({
    name: "",
    category: categories[0]?.slug ?? "",
    unit: "per kg",
    price: 100,
    originalPrice: "",
    costPrice: "",
    image: "",
    description: "",
    stock: 24,
    organic: true,
    seasonal: false,
    featured: false,
    bestSeller: false,
    active: true,
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createProduct({
        data: {
          name: form.name,
          category: form.category,
          unit: form.unit,
          price: Number(form.price),
          originalPrice: form.originalPrice === "" ? null : Number(form.originalPrice),
          costPrice: form.costPrice === "" ? null : Number(form.costPrice),
          image: form.image,
          description: form.description,
          stock: Number(form.stock),
          organic: form.organic,
          seasonal: form.seasonal,
          featured: form.featured,
          bestSeller: form.bestSeller,
          active: form.active,
        },
      });
      toast.success("Product created");
      navigate({ to: "/admin/products" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="font-display text-3xl">Add product</h1>
      <ProductForm
        form={form}
        set={(p) => setForm((f) => ({ ...f, ...p }))}
        categories={categories}
        onSubmit={submit}
        saving={saving}
      />
    </div>
  );
}

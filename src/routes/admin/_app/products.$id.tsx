import { createFileRoute, useNavigate, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ProductForm, type ProductFormState } from "@/components/admin/ProductForm";
import { AdminFormSkeleton } from "@/components/site/LoadingSkeletons";
import { getCategories, getProductById, updateProduct } from "@/api/catalog";

export const Route = createFileRoute("/admin/_app/products/$id")({
  pendingComponent: AdminFormSkeleton,
  loader: async ({ params }) => {
    const [product, categories] = await Promise.all([
      getProductById({ data: { id: params.id } }),
      getCategories({ data: { includeInactive: true } }),
    ]);
    if (!product) throw notFound();
    return { product, categories };
  },
  component: EditProduct,
});

function EditProduct() {
  const { product, categories } = Route.useLoaderData();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ProductFormState>({
    name: product.name,
    category: product.category,
    unit: product.unit,
    price: product.price,
    originalPrice: product.originalPrice ?? "",
    costPrice: product.costPrice ?? "",
    image: product.image,
    description: product.description,
    stock: product.stock,
    organic: !!product.organic,
    seasonal: !!product.seasonal,
    featured: !!product.featured,
    bestSeller: !!product.bestSeller,
    active: product.active,
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProduct({
        data: {
          id: product.id,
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
      toast.success("Product updated");
      navigate({ to: "/admin/products" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="font-display text-3xl">Edit product</h1>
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

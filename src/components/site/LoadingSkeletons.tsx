import { Skeleton } from "@/components/ui/skeleton";
import { SiteLayout } from "@/components/site/SiteLayout";
import { useRouterState } from "@tanstack/react-router";

export function ProductCardSkeleton() {
  return (
    <div className="surface-card overflow-hidden">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="p-3 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <div className="flex items-center justify-between pt-1">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-8 w-20 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid gap-5 grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function StorePageSkeleton() {
  return (
    <SiteLayout>
      <section className="container-farm py-10 space-y-6">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
        <Skeleton className="h-64 w-full rounded-2xl" />
      </section>
    </SiteLayout>
  );
}

export function ShopPageSkeleton() {
  return (
    <SiteLayout>
      <section className="container-farm py-10 space-y-8">
        <div className="space-y-3">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
          <div className="space-y-3">
            <Skeleton className="h-8 w-full rounded-full" />
            <Skeleton className="h-8 w-full rounded-full" />
            <Skeleton className="h-8 w-4/5 rounded-full" />
            <Skeleton className="h-8 w-3/4 rounded-full" />
          </div>
          <ProductGridSkeleton count={8} />
        </div>
      </section>
    </SiteLayout>
  );
}

export function ProductDetailSkeleton() {
  return (
    <SiteLayout>
      <section className="container-farm py-10">
        <div className="grid gap-8 lg:grid-cols-2">
          <Skeleton className="aspect-square w-full rounded-3xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-40 rounded-full" />
            <Skeleton className="h-12 w-4/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-12 w-44 rounded-full" />
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

export function HomeFeaturedSkeleton() {
  return (
    <SiteLayout>
      <section className="container-farm py-14 space-y-8">
        <div className="space-y-3">
          <Skeleton className="h-6 w-32 rounded-full" />
          <Skeleton className="h-10 w-64" />
        </div>
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="space-y-4">
            <Skeleton className="h-12 w-4/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <div className="flex gap-3 pt-2">
              <Skeleton className="h-11 w-36 rounded-full" />
              <Skeleton className="h-11 w-36 rounded-full" />
            </div>
          </div>
          <Skeleton className="min-h-[280px] w-full rounded-3xl" />
        </div>
        <ProductGridSkeleton count={4} />
      </section>
    </SiteLayout>
  );
}

export function AdminStatSkeleton() {
  return (
    <div className="surface-card p-5 space-y-3">
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-9 w-28" />
    </div>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-10 w-48" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <AdminStatSkeleton key={i} />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface-card p-5 space-y-4">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-8 w-32" />
        </div>
        <div className="surface-card p-5 space-y-4">
          <Skeleton className="h-6 w-40" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex justify-between gap-3">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-40" />
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="surface-card p-4 md:p-5 space-y-3">
            <div className="flex justify-between gap-3">
              <div className="space-y-2 flex-1">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-3 w-56" />
              </div>
              <Skeleton className="h-9 w-28 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminTableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between gap-3">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-10 w-32 rounded-full" />
      </div>
      <div className="surface-card overflow-hidden">
        <div className="border-b border-border p-3 flex gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-3 w-16" />
          ))}
        </div>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="border-b border-border last:border-0 p-3 flex items-center gap-4">
            <Skeleton className="h-12 w-12 rounded-lg" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-20 hidden sm:block" />
            <Skeleton className="h-4 w-16 ml-auto" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminFormSkeleton() {
  return (
    <div className="space-y-6 max-w-3xl">
      <Skeleton className="h-10 w-48" />
      <div className="surface-card p-5 space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-11 w-36 rounded-full" />
      </div>
    </div>
  );
}

/** Global pending UI while navigating between sections */
export function DefaultRoutePending() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  if (pathname.startsWith("/admin")) {
    if (pathname.includes("/products")) return <AdminTableSkeleton />;
    if (pathname.includes("/content")) return <AdminFormSkeleton />;
    return <AdminListSkeleton />;
  }

  if (pathname.startsWith("/shop")) return <ShopPageSkeleton />;
  if (pathname.startsWith("/product/")) return <ProductDetailSkeleton />;
  if (pathname === "/") return <HomeFeaturedSkeleton />;
  return <StorePageSkeleton />;
}

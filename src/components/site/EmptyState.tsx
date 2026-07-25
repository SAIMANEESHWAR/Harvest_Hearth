import { cn } from "@/lib/utils";

/** Open-source Animated Fluent Emojis (Microsoft / community), with a soft float animation */
const EMPTY_ASSETS = {
  products: "/empty/leafy-green.png",
  tomato: "/empty/tomato.png",
  orders: "/empty/package.png",
  cart: "/empty/cart.png",
  box: "/empty/box.png",
  clipboard: "/empty/clipboard.png",
  salad: "/empty/salad.png",
} as const;

export type EmptyKind = keyof typeof EMPTY_ASSETS;

type EmptyStateProps = {
  kind?: EmptyKind;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
};

export function EmptyState({
  kind = "products",
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  const src = EMPTY_ASSETS[kind] ?? EMPTY_ASSETS.products;

  return (
    <div
      className={cn(
        "surface-card flex flex-col items-center justify-center px-6 py-12 text-center",
        className,
      )}
    >
      <div className="relative mb-4">
        <span
          aria-hidden
          className="absolute inset-0 rounded-full bg-leaf/15 blur-2xl scale-125"
        />
        <img
          src={src}
          alt=""
          width={112}
          height={112}
          className="relative h-24 w-24 sm:h-28 sm:w-28 object-contain animate-empty-float drop-shadow-sm"
        />
      </div>
      <h3 className="font-display text-2xl sm:text-3xl">{title}</h3>
      {description ? (
        <p className="mt-2 max-w-md text-sm text-muted-foreground">{description}</p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export { EMPTY_ASSETS };

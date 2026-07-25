import { useRouterState } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

/** Thin top bar while navigating between sections */
export function NavigationProgress() {
  const isPending = useRouterState({
    select: (s) => s.status === "pending",
  });

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5 overflow-hidden",
        !isPending && "opacity-0",
      )}
    >
      <div
        className={cn(
          "h-full w-1/3 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]",
          isPending && "animate-nav-progress",
        )}
      />
    </div>
  );
}

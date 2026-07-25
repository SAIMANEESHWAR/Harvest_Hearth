import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { DefaultRoutePending } from "@/components/site/LoadingSkeletons";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    // Show skeletons as soon as navigation starts
    defaultPendingMs: 0,
    // Keep skeleton visible briefly so transitions don’t flash
    defaultPendingMinMs: 350,
    defaultPendingComponent: DefaultRoutePending,
  });

  return router;
};

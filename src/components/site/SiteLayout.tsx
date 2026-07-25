import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { WhatsAppFab } from "./WhatsAppFab";
import { NavigationProgress } from "./NavigationProgress";
import { AuthShopSync } from "@/lib/shop-actions";
import { SiteSettingsSync } from "./SiteSettingsSync";

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <NavigationProgress />
      <AuthShopSync />
      <SiteSettingsSync />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppFab />
    </div>
  );
}

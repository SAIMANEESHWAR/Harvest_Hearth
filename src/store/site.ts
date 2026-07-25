import { create } from "zustand";
import type { SiteSettings } from "@/lib/types";
import { DEFAULT_SITE_SETTINGS } from "@/lib/site-defaults";

type SiteState = {
  settings: SiteSettings;
  ready: boolean;
  setSettings: (settings: SiteSettings) => void;
};

export const useSite = create<SiteState>((set) => ({
  settings: { ...DEFAULT_SITE_SETTINGS, locations: [...DEFAULT_SITE_SETTINGS.locations] },
  ready: false,
  setSettings: (settings) => set({ settings, ready: true }),
}));

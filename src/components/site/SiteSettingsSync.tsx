import { useEffect } from "react";
import { getSiteSettings } from "@/api/site";
import { useSite } from "@/store/site";

export function SiteSettingsSync() {
  const setSettings = useSite((s) => s.setSettings);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const settings = await getSiteSettings();
        if (!cancelled) setSettings(settings);
      } catch {
        // keep defaults
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [setSettings]);

  return null;
}

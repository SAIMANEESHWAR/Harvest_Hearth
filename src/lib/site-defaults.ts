import type { SiteSettings } from "@/lib/types";

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  businessName: "Harvest & Hearth",
  tagline: "Fresh From Our Farm to Your Home",
  whatsapp: "918555041701",
  email: "hello@harvestandhearth.farm",
  heroEyebrow: "Naturally grown · Family farm",
  heroAccent1: "Fresh",
  heroMiddle: "from our",
  heroAccent2: "Farm",
  heroLine2: "to your home.",
  heroSubtitle:
    "Seasonal vegetables, tree-ripened fruits, hand-cut greens and pantry staples — picked at peak flavor and delivered within 24 hours of harvest.",
  storyHeading: "Three generations. One patch of soil.",
  storyTeaser:
    "What started as a two-acre kitchen garden is now a working organic farm feeding hundreds of families every week. We still grow in small batches, still harvest by hand, and still believe the best tomato is the one that never sees a truck.",
  aboutIntro:
    "For three generations, our family has grown food the way food should be grown: slowly, seasonally, and with respect for the soil — from our farm in Kottur Village, Thalamadugu Mandal, Adilabad District, Telangana.",
  aboutBody1:
    "We use natural composts, cover crops and crop rotation to keep soil alive and productive. No chemical pesticides, no synthetic fertilizers.",
  aboutBody2:
    "Every crop is harvested by hand, sorted the same morning, and packed for delivery within 24 hours. The result is produce that actually tastes like itself.",
  footerBlurb:
    "Family-run organic farm delivering seasonal produce and pantry staples across the city.",
  locations: [
    {
      id: "farm",
      name: "Our Farm",
      type: "farm",
      address: "Kottur Village, Thalamadugu Mandal, Adilabad District, Telangana",
      phone: "+91 85550 41701",
      hours: "Farm visits by appointment",
    },
    {
      id: "market",
      name: "Hyderabad Market — Tarnaka",
      type: "market",
      address: "Tarnaka, Hyderabad, Telangana",
      phone: "+91 85550 41701",
      hours: "Mon–Sun · 7:00 AM – 9:00 PM",
    },
  ],
};

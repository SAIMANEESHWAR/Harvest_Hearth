import { MessageCircle } from "lucide-react";
import { useSite } from "@/store/site";

export function WhatsAppFab() {
  const whatsapp = useSite((s) => s.settings.whatsapp);
  const chatUrl = `https://wa.me/${whatsapp}?text=${encodeURIComponent(
    "Hi! I'd like to ask about an order / fresh produce.",
  )}`;

  return (
    <a
      href={chatUrl}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-[#25D366] text-white pl-3.5 pr-4 py-3 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.45)] hover:brightness-105 transition"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="text-sm font-medium hidden sm:inline">WhatsApp</span>
    </a>
  );
}

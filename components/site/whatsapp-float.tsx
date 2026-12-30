import { MessageCircle } from "lucide-react";
import { WHATSAPP_DEFAULT_MESSAGE, whatsappUrl } from "@/lib/constants";
import { getSettings } from "@/lib/data/content";

export async function WhatsAppFloat() {
  const settings = await getSettings();
  const href = whatsappUrl(settings.site_contact.whatsapp, WHATSAPP_DEFAULT_MESSAGE);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com a Okwenda no WhatsApp"
      className="group fixed bottom-5 right-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#1FA855] text-white shadow-[0_18px_40px_-14px_rgba(31,168,85,0.8)] transition duration-300 ease-premium hover:-translate-y-0.5 hover:bg-[#178f47] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 sm:bottom-7 sm:right-7"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 rounded-full bg-[#1FA855]/50 motion-safe:animate-pulse-ring"
      />
      <MessageCircle className="h-6 w-6 transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
    </a>
  );
}

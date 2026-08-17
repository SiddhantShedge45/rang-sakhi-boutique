import { MessageCircle } from "lucide-react";
import { SITE } from "@/lib/site";

/**
 * Floating WhatsApp button. `raised` lifts it above a sticky purchase bar so it
 * never covers checkout or product actions.
 */
export function FloatingWhatsApp({ raised = false }: { raised?: boolean }) {
  return (
    <a
      href={SITE.whatsappUrl}
      target="_blank"
      rel="noreferrer noopener"
      aria-label="Chat with Rang Sakhi on WhatsApp"
      className={`fixed right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-whatsapp text-whatsapp-foreground shadow-lift transition-transform active:scale-95 md:bottom-6 ${
        raised
          ? "bottom-[calc(9.5rem+env(safe-area-inset-bottom))]"
          : "bottom-[calc(4.75rem+env(safe-area-inset-bottom))]"
      }`}
    >
      <MessageCircle className="h-6 w-6" aria-hidden="true" />
    </a>
  );
}

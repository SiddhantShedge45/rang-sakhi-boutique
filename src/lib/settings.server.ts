import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { PublicSettings } from "./settings.functions";

const FALLBACK: PublicSettings = {
  business_name: "Rang Sakhi",
  business_phone: "+91 9136898151",
  whatsapp_number: "919136898151",
  business_email: "",
  instagram_url: "https://instagram.com/rang_sakhee",
  upi_id: "",
  upi_qr_url: null,
  delivery_charge: 60,
  free_delivery_above: 999,
};

export async function readSettings(): Promise<PublicSettings> {
  const { data } = await supabaseAdmin
    .from("admin_settings")
    .select(
      "business_name,business_phone,whatsapp_number,business_email,instagram_url,upi_id,upi_qr_url,delivery_charge,free_delivery_above",
    )
    .eq("id", true)
    .maybeSingle();
  if (!data) return FALLBACK;
  return {
    ...data,
    delivery_charge: Number(data.delivery_charge),
    free_delivery_above: Number(data.free_delivery_above),
  } as PublicSettings;
}

export function deliveryFor(subtotal: number, settings: PublicSettings): number {
  if (subtotal <= 0) return 0;
  return subtotal >= settings.free_delivery_above ? 0 : settings.delivery_charge;
}

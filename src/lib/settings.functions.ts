import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export type PublicSettings = {
  business_name: string;
  business_phone: string;
  whatsapp_number: string;
  business_email: string;
  instagram_url: string;
  upi_id: string;
  upi_qr_url: string | null;
  delivery_charge: number;
  free_delivery_above: number;
};

const settingsSchema = z.object({
  business_name: z.string().trim().min(1).max(80),
  business_phone: z.string().trim().max(30),
  whatsapp_number: z
    .string()
    .trim()
    .regex(/^[0-9]{8,15}$/, "Digits only, including country code"),
  business_email: z.string().trim().max(160).optional().or(z.literal("")),
  instagram_url: z.string().trim().max(200).optional().or(z.literal("")),
  upi_id: z.string().trim().max(120).optional().or(z.literal("")),
  delivery_charge: z.number().min(0).max(10000),
  free_delivery_above: z.number().min(0).max(1000000),
});

export const getSettings = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublicSettings> => {
    const { readSettings } = await import("./settings.server");
    return readSettings();
  },
);

export const settingsQueryOptions = queryOptions({
  queryKey: ["settings"],
  queryFn: () => getSettings(),
  staleTime: 60 * 1000,
});

export const updateSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => settingsSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { assertAdmin } = await import("./admin.server");
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("admin_settings")
      .update({
        business_name: data.business_name,
        business_phone: data.business_phone,
        whatsapp_number: data.whatsapp_number,
        business_email: data.business_email || "",
        instagram_url: data.instagram_url || "",
        upi_id: data.upi_id || "",
        delivery_charge: data.delivery_charge,
        free_delivery_above: data.free_delivery_above,
      })
      .eq("id", true);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const uploadUpiQr = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ base64: z.string().min(10), contentType: z.string().min(3).max(40) }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { assertAdmin, storeImage } = await import("./admin.server");
    await assertAdmin(context.supabase, context.userId);
    const url = await storeImage("upi-qr", data.base64, data.contentType, "qr");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("admin_settings")
      .update({ upi_qr_url: url })
      .eq("id", true);
    if (error) throw new Error(error.message);
    return { url };
  });

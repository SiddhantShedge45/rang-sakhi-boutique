import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const imageSchema = z.object({
  base64: z.string().min(10),
  contentType: z.string().min(3).max(40),
});

const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  categoryId: z.string().uuid(),
  price: z.number().min(0).max(1000000),
  compareAtPrice: z.number().min(0).max(1000000).nullable().optional(),
  description: z.string().trim().max(4000).optional().or(z.literal("")),
  stock: z.number().int().min(0).max(100000),
  featured: z.boolean(),
  specialOffer: z.boolean(),
  isCustomizable: z.boolean().optional(),
  isActive: z.boolean().optional(),
  /** Existing image URLs kept, in display order (first = primary). */
  images: z.array(z.string().max(500)).max(8),
  /** Newly picked images appended in order. */
  newImages: z.array(imageSchema).max(8).optional(),
});

export type AdminProductInput = z.infer<typeof productSchema>;

export const bootstrapAdmin = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({ username: z.string().trim().min(2).max(40), password: z.string().min(3).max(72) })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const { createFirstAdmin } = await import("./admin-bootstrap.server");
    return createFirstAdmin(data.username, data.password);
  });

export const adminDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { assertAdmin } = await import("./admin.server");
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const [{ data: products }, { data: categories }, { data: orders }] = await Promise.all([
      supabaseAdmin.from("products").select("id,category_id,is_active"),
      supabaseAdmin.from("categories").select("id,slug,name"),
      supabaseAdmin.from("orders").select("id,order_status,payment_status,total,created_at"),
    ]);

    const catBySlug = Object.fromEntries((categories ?? []).map((c) => [c.slug, c.id]));
    const countIn = (slug: string) =>
      (products ?? []).filter((p) => p.category_id === catBySlug[slug]).length;

    return {
      totalProducts: (products ?? []).length,
      activeProducts: (products ?? []).filter((p) => p.is_active).length,
      rangSakhi: countIn("rang-sakhi"),
      goanDresses: countIn("goan-dresses"),
      blouseStitching: countIn("blouse-stitching"),
      totalOrders: (orders ?? []).length,
      pendingOrders: (orders ?? []).filter((o) => o.order_status === "pending").length,
      confirmedOrders: (orders ?? []).filter((o) => o.order_status === "confirmed").length,
      pendingVerification: (orders ?? []).filter((o) => o.payment_status === "pending_verification")
        .length,
      revenue: (orders ?? [])
        .filter((o) => o.payment_status === "paid")
        .reduce((sum, o) => sum + Number(o.total), 0),
    };
  });

export const adminListProducts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { assertAdmin } = await import("./admin.server");
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: products, error }, { data: categories }] = await Promise.all([
      supabaseAdmin
        .from("products")
        .select(
          "id,name,slug,price,compare_at_price,description,images,stock,featured,special_offer,is_customizable,is_active,category_id,created_at",
        )
        .order("created_at", { ascending: false }),
      supabaseAdmin.from("categories").select("id,name,slug").order("sort_order"),
    ]);
    if (error) throw new Error(error.message);
    return {
      products: (products ?? []).map((p) => ({
        ...p,
        price: Number(p.price),
        compare_at_price: p.compare_at_price === null ? null : Number(p.compare_at_price),
        images: (p.images ?? []) as string[],
      })),
      categories: categories ?? [],
    };
  });

export const adminSaveProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ id: z.string().uuid().nullable().optional(), product: productSchema }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { assertAdmin, storeImage, uniqueSlug } = await import("./admin.server");
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const input = data.product;

    const uploaded: string[] = [];
    for (const image of input.newImages ?? []) {
      uploaded.push(
        await storeImage("product-images", image.base64, image.contentType, "products"),
      );
    }
    const images = [...input.images, ...uploaded].slice(0, 8);

    const row = {
      name: input.name,
      category_id: input.categoryId,
      price: input.price,
      compare_at_price: input.compareAtPrice ?? null,
      description: input.description || "",
      stock: input.stock,
      featured: input.featured,
      special_offer: input.specialOffer,
      is_customizable: input.isCustomizable ?? false,
      is_active: input.isActive ?? true,
      images,
    };

    if (data.id) {
      const { error } = await supabaseAdmin.from("products").update(row).eq("id", data.id);
      if (error) throw new Error(error.message);
      return { id: data.id };
    }

    const slug = await uniqueSlug(input.name);
    const { data: created, error } = await supabaseAdmin
      .from("products")
      .insert({ ...row, slug })
      .select("id")
      .single();
    if (error || !created) throw new Error(error?.message ?? "Could not save the product.");
    return { id: created.id };
  });

export const adminToggleProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ id: z.string().uuid(), isActive: z.boolean() }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { assertAdmin } = await import("./admin.server");
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("products")
      .update({ is_active: data.isActive })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Soft-deletes when the product appears in past orders so history stays intact. */
export const adminDeleteProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { assertAdmin } = await import("./admin.server");
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: used } = await supabaseAdmin
      .from("order_items")
      .select("id")
      .eq("product_id", data.id)
      .limit(1)
      .maybeSingle();
    if (used) {
      const { error } = await supabaseAdmin
        .from("products")
        .update({ is_active: false })
        .eq("id", data.id);
      if (error) throw new Error(error.message);
      return { softDeleted: true };
    }
    const { error } = await supabaseAdmin.from("products").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { softDeleted: false };
  });

export const adminListOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { assertAdmin } = await import("./admin.server");
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("orders")
      .select(
        "id,order_number,customer_name,phone,email,city,total,payment_method,payment_status,order_status,source,created_at",
      )
      .order("created_at", { ascending: false })
      .limit(300);
    if (error) throw new Error(error.message);
    return (data ?? []).map((o) => ({ ...o, total: Number(o.total) }));
  });

export const adminGetOrder = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { assertAdmin } = await import("./admin.server");
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: order, error }, { data: items }] = await Promise.all([
      supabaseAdmin.from("orders").select("*").eq("id", data.id).maybeSingle(),
      supabaseAdmin.from("order_items").select("*").eq("order_id", data.id),
    ]);
    if (error) throw new Error(error.message);
    if (!order) throw new Error("Order not found.");
    return {
      order: {
        ...order,
        total: Number(order.total),
        subtotal: Number(order.subtotal),
        delivery_charge: Number(order.delivery_charge),
      },
      items: (items ?? []).map((i) => ({
        ...i,
        unit_price: Number(i.unit_price),
        line_total: Number(i.line_total),
      })),
    };
  });

export const adminUpdateOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        orderStatus: z
          .enum(["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"])
          .optional(),
        paymentStatus: z.enum(["pending", "pending_verification", "paid", "failed"]).optional(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { assertAdmin } = await import("./admin.server");
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const patch: { order_status?: string; payment_status?: string } = {};
    if (data.orderStatus) patch.order_status = data.orderStatus;
    if (data.paymentStatus) patch.payment_status = data.paymentStatus;
    if (Object.keys(patch).length === 0) return { ok: true };
    const { error } = await supabaseAdmin.from("orders").update(patch).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";

const lineSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().min(1).max(99),
});

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\s-]{10,15}$/, "Enter a valid mobile number"),
  email: z.string().trim().email().max(160).optional().or(z.literal("")),
  address: z.string().trim().min(5).max(400),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pincode: z
    .string()
    .trim()
    .regex(/^[0-9]{6}$/, "Enter a valid 6 digit pincode"),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  paymentMethod: z.enum(["cod", "online", "qr", "whatsapp"]),
  upiReference: z.string().trim().max(60).optional().or(z.literal("")),
  items: z.array(lineSchema).min(1).max(50),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => checkoutSchema.parse(data))
  .handler(async ({ data }) => {
    const { priceCart, newOrderNumber, createRazorpayOrder, sendOrderEmails } =
      await import("./orders.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { resolveRequestUser } = await import("./orders.server");
    const userId = await resolveRequestUser(getRequestHeader("authorization") ?? null);

    const priced = await priceCart(data.items);
    const orderNumber = newOrderNumber();
    const isOnline = data.paymentMethod === "online";
    const isQr = data.paymentMethod === "qr";
    const isWhatsApp = data.paymentMethod === "whatsapp";

    const paymentStatus = isQr ? "pending_verification" : "pending";
    const orderStatus = isOnline || isQr || isWhatsApp ? "pending" : "confirmed";

    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .insert({
        order_number: orderNumber,
        customer_name: data.customerName,
        phone: data.phone,
        email: data.email || null,
        address: data.address,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        notes: data.notes || null,
        subtotal: priced.subtotal,
        delivery_charge: priced.delivery,
        total: priced.total,
        payment_method: data.paymentMethod,
        payment_status: paymentStatus,
        order_status: orderStatus,
        user_id: userId,
        upi_reference: data.upiReference || null,
        source: isWhatsApp ? "whatsapp" : "web",
      })
      .select("id,order_number")
      .single();
    if (error || !order) throw new Error(error?.message ?? "Could not create the order.");

    const { error: itemsError } = await supabaseAdmin
      .from("order_items")
      .insert(priced.items.map((item) => ({ ...item, order_id: order.id })));
    if (itemsError) throw new Error(itemsError.message);

    if (isQr) {
      await supabaseAdmin.from("payment_transactions").insert({
        order_id: order.id,
        provider: "upi_qr",
        reference: data.upiReference || null,
        amount: priced.total,
        status: "pending_verification",
      });
    }

    if (isOnline) {
      const razorpay = await createRazorpayOrder(priced.total, orderNumber);
      await supabaseAdmin
        .from("orders")
        .update({ razorpay_order_id: razorpay.razorpayOrderId })
        .eq("id", order.id);
      return {
        orderId: order.id,
        orderNumber,
        total: priced.total,
        subtotal: priced.subtotal,
        delivery: priced.delivery,
        paymentMethod: "online" as const,
        items: priced.items.map((i) => ({
          name: i.product_name,
          quantity: i.quantity,
          price: i.unit_price,
        })),
        razorpay: {
          orderId: razorpay.razorpayOrderId,
          amount: razorpay.amount,
          keyId: razorpay.keyId,
        },
      };
    }

    await sendOrderEmails(
      {
        order_number: orderNumber,
        customer_name: data.customerName,
        phone: data.phone,
        email: data.email || null,
        address: data.address,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        subtotal: priced.subtotal,
        delivery_charge: priced.delivery,
        total: priced.total,
        payment_method: data.paymentMethod,
        payment_status: paymentStatus,
      },
      priced.items,
    );

    return {
      orderId: order.id,
      orderNumber,
      total: priced.total,
      subtotal: priced.subtotal,
      delivery: priced.delivery,
      paymentMethod: data.paymentMethod,
      items: priced.items.map((i) => ({
        name: i.product_name,
        quantity: i.quantity,
        price: i.unit_price,
      })),
      razorpay: null,
    };
  });

export const verifyPayment = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        orderId: z.string().uuid(),
        razorpayOrderId: z.string().min(4).max(80),
        razorpayPaymentId: z.string().min(4).max(80),
        razorpaySignature: z.string().min(8).max(200),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const { verifyRazorpaySignature, sendOrderEmails } = await import("./orders.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("id", data.orderId)
      .maybeSingle();
    if (error || !order) throw new Error("Order not found.");
    if (order.razorpay_order_id !== data.razorpayOrderId)
      throw new Error("Payment does not match this order.");

    const valid = verifyRazorpaySignature(
      data.razorpayOrderId,
      data.razorpayPaymentId,
      data.razorpaySignature,
    );
    if (!valid) {
      await supabaseAdmin.from("orders").update({ payment_status: "failed" }).eq("id", order.id);
      throw new Error("Payment could not be verified. Please try again.");
    }

    if (order.payment_status !== "paid") {
      await supabaseAdmin
        .from("orders")
        .update({
          payment_status: "paid",
          order_status: "confirmed",
          razorpay_payment_id: data.razorpayPaymentId,
        })
        .eq("id", order.id);

      const { data: items } = await supabaseAdmin
        .from("order_items")
        .select("product_id,product_name,product_slug,image_url,unit_price,quantity,line_total")
        .eq("order_id", order.id);

      await sendOrderEmails(
        {
          order_number: order.order_number,
          customer_name: order.customer_name,
          phone: order.phone,
          email: order.email,
          address: order.address,
          city: order.city,
          state: order.state,
          pincode: order.pincode,
          subtotal: Number(order.subtotal),
          delivery_charge: Number(order.delivery_charge),
          total: Number(order.total),
          payment_method: "online",
          payment_status: "paid",
        },
        (items ?? []).map((i) => ({
          product_id: i.product_id ?? "",
          product_name: i.product_name,
          product_slug: i.product_slug ?? "",
          image_url: i.image_url,
          unit_price: Number(i.unit_price),
          quantity: i.quantity,
          line_total: Number(i.line_total),
        })),
      );
    }

    return { ok: true, orderNumber: order.order_number };
  });

export const getOrderSummary = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ orderId: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order } = await supabaseAdmin
      .from("orders")
      .select(
        "id,order_number,customer_name,phone,address,city,state,pincode,subtotal,delivery_charge,total,payment_method,payment_status,order_status,created_at",
      )
      .eq("id", data.orderId)
      .maybeSingle();
    if (!order) return null;
    const { data: items } = await supabaseAdmin
      .from("order_items")
      .select("product_name,unit_price,quantity,line_total,image_url")
      .eq("order_id", order.id);
    return { order, items: items ?? [] };
  });

export const sendEnquiry = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        name: z.string().trim().min(2).max(80),
        phone: z
          .string()
          .trim()
          .regex(/^[0-9+\s-]{10,15}$/, "Enter a valid mobile number"),
        email: z.string().trim().email().max(160).optional().or(z.literal("")),
        message: z.string().trim().min(5).max(1000),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const { sendEnquiryEmail } = await import("./orders.server");
    await sendEnquiryEmail({ ...data, email: data.email || undefined });
    return { ok: true };
  });

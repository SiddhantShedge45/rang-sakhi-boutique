import { createHmac, timingSafeEqual } from "node:crypto";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { formatINR, SITE } from "./site";
import { readSettings, deliveryFor } from "./settings.server";

export type CheckoutLine = { productId: string; quantity: number };

export type PricedOrder = {
  items: {
    product_id: string;
    product_name: string;
    product_slug: string;
    image_url: string | null;
    unit_price: number;
    quantity: number;
    line_total: number;
  }[];
  subtotal: number;
  delivery: number;
  total: number;
};

/** Prices are always resolved from the database — never trusted from the client. */
export async function priceCart(lines: CheckoutLine[]): Promise<PricedOrder> {
  const ids = [...new Set(lines.map((l) => l.productId))];
  if (ids.length === 0) throw new Error("Your cart is empty.");
  const { data, error } = await supabaseAdmin
    .from("products")
    .select("id,name,slug,price,images,is_active")
    .in("id", ids)
    .eq("is_active", true);
  if (error) throw new Error(error.message);

  const items = lines.map((line) => {
    const product = (data ?? []).find((p) => p.id === line.productId);
    if (!product) throw new Error("One of the products is no longer available.");
    const quantity = Math.max(1, Math.min(99, Math.floor(line.quantity)));
    const unit = Number(product.price);
    return {
      product_id: product.id,
      product_name: product.name,
      product_slug: product.slug,
      image_url: (product.images as string[] | null)?.[0] ?? null,
      unit_price: unit,
      quantity,
      line_total: unit * quantity,
    };
  });

  const subtotal = items.reduce((sum, i) => sum + i.line_total, 0);
  const settings = await readSettings();
  const delivery = deliveryFor(subtotal, settings);
  return { items, subtotal, delivery, total: subtotal + delivery };
}

export function newOrderNumber(): string {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `RS-${stamp}-${rand}`;
}

export async function createRazorpayOrder(amountInRupees: number, receipt: string) {
  const keyId = process.env["RAZORPAY_KEY_ID"];
  const keySecret = process.env["RAZORPAY_KEY_SECRET"];
  if (!keyId || !keySecret) {
    throw new Error("Online payment is not configured yet. Please choose Cash on Delivery.");
  }
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
    },
    body: JSON.stringify({
      amount: Math.round(amountInRupees * 100),
      currency: "INR",
      receipt,
      payment_capture: 1,
    }),
  });
  if (!response.ok) {
    const body = await response.text();
    console.error(`Razorpay order failed [${response.status}]: ${body}`);
    throw new Error("Could not start the payment. Please try again.");
  }
  const order = (await response.json()) as { id: string; amount: number };
  return { razorpayOrderId: order.id, amount: order.amount, keyId };
}

export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string,
): boolean {
  const keySecret = process.env["RAZORPAY_KEY_SECRET"];
  if (!keySecret) return false;
  const expected = createHmac("sha256", keySecret).update(`${orderId}|${paymentId}`).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature || "");
  return a.length === b.length && timingSafeEqual(a, b);
}

type EmailOrder = {
  order_number: string;
  customer_name: string;
  phone: string;
  email: string | null;
  address: string;
  city: string;
  state: string;
  pincode: string;
  subtotal: number;
  delivery_charge: number;
  total: number;
  payment_method: string;
  payment_status: string;
};

function orderEmailHtml(order: EmailOrder, items: PricedOrder["items"]): string {
  const rows = items
    .map(
      (i) => `<tr>
        <td style="padding:10px 0;border-bottom:1px solid #eee2d2;font-size:14px;color:#3b2020">${i.product_name}<br/><span style="color:#8a7060">Qty ${i.quantity}</span></td>
        <td style="padding:10px 0;border-bottom:1px solid #eee2d2;text-align:right;font-size:14px;color:#3b2020">${formatINR(i.line_total)}</td>
      </tr>`,
    )
    .join("");
  return `<!doctype html><html><body style="margin:0;background:#fbf7ef;font-family:Segoe UI,Helvetica,Arial,sans-serif">
  <div style="max-width:560px;margin:0 auto;padding:24px 16px">
    <div style="background:#5c1a28;color:#fdf6e9;padding:20px;border-radius:14px 14px 0 0;text-align:center">
      <div style="font-size:22px;letter-spacing:1px">RANG SAKHI</div>
      <div style="font-size:12px;opacity:.85;margin-top:4px">Tradition Made Beautiful</div>
    </div>
    <div style="background:#ffffff;padding:22px;border:1px solid #eee2d2;border-top:none;border-radius:0 0 14px 14px">
      <h1 style="font-size:18px;color:#5c1a28;margin:0 0 6px">Order ${order.order_number}</h1>
      <p style="font-size:14px;color:#6b5348;margin:0 0 18px">Thank you for shopping with Rang Sakhi.</p>
      <table style="width:100%;border-collapse:collapse">${rows}</table>
      <table style="width:100%;margin-top:14px;font-size:14px;color:#3b2020">
        <tr><td>Subtotal</td><td style="text-align:right">${formatINR(order.subtotal)}</td></tr>
        <tr><td>Delivery</td><td style="text-align:right">${formatINR(order.delivery_charge)}</td></tr>
        <tr><td style="padding-top:8px;font-weight:700;color:#5c1a28">Total</td><td style="padding-top:8px;text-align:right;font-weight:700;color:#5c1a28">${formatINR(order.total)}</td></tr>
      </table>
      <p style="font-size:14px;color:#3b2020;margin-top:18px"><strong>Payment:</strong> ${order.payment_method === "cod" ? "Cash on Delivery" : "Online (Paid)"} — ${order.payment_status}</p>
      <p style="font-size:14px;color:#3b2020;line-height:1.6"><strong>Shipping address</strong><br/>${order.customer_name}<br/>${order.address}<br/>${order.city}, ${order.state} - ${order.pincode}<br/>${order.phone}</p>
      <p style="font-size:13px;color:#6b5348;margin-top:20px">Questions? WhatsApp us at ${SITE.phone}.</p>
    </div>
  </div></body></html>`;
}

async function sendEmail(to: string, subject: string, html: string) {
  const apiKey = process.env["RESEND_API_KEY"];
  if (!apiKey) {
    console.warn("RESEND_API_KEY is not configured; skipping email send.");
    return;
  }
  const from = process.env["EMAIL_FROM"] || "Rang Sakhi <onboarding@resend.dev>";
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ from, to: [to], subject, html }),
  });
  if (!response.ok) {
    console.error(`Resend failed [${response.status}]: ${await response.text()}`);
  }
}

export async function sendOrderEmails(order: EmailOrder, items: PricedOrder["items"]) {
  const html = orderEmailHtml(order, items);
  const business = process.env["BUSINESS_EMAIL"];
  try {
    if (order.email) {
      await sendEmail(order.email, `Rang Sakhi — Order ${order.order_number} confirmed`, html);
    }
    if (business) {
      await sendEmail(
        business,
        `New order ${order.order_number} — ${formatINR(order.total)}`,
        html,
      );
    }
  } catch (error) {
    console.error("Order email failed", error);
  }
}

export async function sendEnquiryEmail(input: {
  name: string;
  phone: string;
  email?: string | undefined;
  message: string;
}) {
  const business = process.env["BUSINESS_EMAIL"];
  if (!business) {
    console.warn("BUSINESS_EMAIL is not configured; enquiry not emailed.");
    return;
  }
  const html = `<!doctype html><html><body style="font-family:Segoe UI,Arial,sans-serif;background:#fbf7ef;padding:20px">
    <div style="max-width:520px;margin:auto;background:#fff;border:1px solid #eee2d2;border-radius:14px;padding:20px">
      <h1 style="color:#5c1a28;font-size:18px;margin:0 0 12px">New enquiry — Rang Sakhi</h1>
      <p style="font-size:14px;color:#3b2020"><strong>Name:</strong> ${input.name}<br/>
      <strong>Phone:</strong> ${input.phone}<br/>
      <strong>Email:</strong> ${input.email || "-"}</p>
      <p style="font-size:14px;color:#3b2020;white-space:pre-wrap">${input.message}</p>
    </div></body></html>`;
  await sendEmail(business, `New enquiry from ${input.name}`, html);
}

/** Resolves the signed-in customer from the request bearer token, if any. */
export async function resolveRequestUser(authorization: string | null): Promise<string | null> {
  const token = authorization?.replace(/^Bearer\s+/i, "").trim();
  if (!token) return null;
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) return null;
  return data.user.id;
}

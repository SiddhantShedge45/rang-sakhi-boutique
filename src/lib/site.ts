export const SITE = {
  name: "Rang Sakhi",
  tagline: "Tradition Made Beautiful",
  phone: "+91 9136898151",
  phoneHref: "tel:+919136898151",
  whatsappNumber: "919136898151",
  whatsappUrl: "https://wa.me/919136898151",
  instagramHandle: "@rang_sakhee",
  instagramUrl: "https://instagram.com/rang_sakhee",
  deliveryCharge: 60,
  freeDeliveryAbove: 999,
} as const;

export const CATEGORY_SLUGS = ["rang-sakhi", "goan-dresses", "blouse-stitching"] as const;
export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export function formatINR(value: number): string {
  return `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value)}`;
}

export function waLink(message: string): string {
  return `${SITE.whatsappUrl}?text=${encodeURIComponent(message)}`;
}

export function siteOrigin(): string {
  if (typeof window !== "undefined") return window.location.origin;
  return "https://rangsakhi.lovable.app";
}

export function productWhatsAppMessage(params: {
  name: string;
  price: number;
  slug: string;
  customizable?: boolean;
}): string {
  const lines = [
    "Hello Rang Sakhi,",
    "",
    "I am interested in:",
    params.name,
    "",
    `Price: ${formatINR(params.price)}`,
    "",
    `Product: ${siteOrigin()}/product/${params.slug}`,
    "",
  ];
  if (params.customizable) {
    lines.push("I would like to discuss customization.", "");
  }
  lines.push("Please share more details.", "", "Thank you.");
  return lines.join("\n");
}

export function cartWhatsAppMessage(params: {
  items: { name: string; quantity: number; price: number }[];
  subtotal: number;
  delivery: number;
  total: number;
  customerName?: string;
  phone?: string;
  address?: string;
}): string {
  const lines = [
    "Hello Rang Sakhi,",
    "",
    "I would like to place an order.",
    "",
    "Order Details:",
    "",
  ];
  for (const item of params.items) {
    lines.push(`${item.name} × ${item.quantity}`, formatINR(item.price * item.quantity), "");
  }
  lines.push(
    `Subtotal: ${formatINR(params.subtotal)}`,
    `Delivery: ${formatINR(params.delivery)}`,
    `Total: ${formatINR(params.total)}`,
    "",
    `Customer Name: ${params.customerName || "-"}`,
    `Phone: ${params.phone || "-"}`,
    `Delivery Address: ${params.address || "-"}`,
    "",
    "Thank you.",
  );
  return lines.join("\n");
}

export function deliveryChargeFor(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= SITE.freeDeliveryAbove ? 0 : SITE.deliveryCharge;
}

import { useEffect, useState } from "react";
import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useSuspenseQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useCart } from "@/lib/cart";
import { formatINR } from "@/lib/site";
import { placeOrder } from "@/lib/orders.functions";
import { settingsQueryOptions } from "@/lib/settings.functions";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/checkout")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth", search: { redirect: "/checkout" } });
  },
  head: () => ({
    meta: [
      { title: "Checkout — Rang Sakhi" },
      {
        name: "description",
        content: "Guest checkout with Cash on Delivery or secure online payment.",
      },
      { property: "og:title", content: "Checkout — Rang Sakhi" },
      {
        property: "og:description",
        content: "Guest checkout with Cash on Delivery or secure online payment.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal, delivery, total, clear, hydrated } = useCart();
  const submitOrder = useServerFn(placeOrder);
  const { data: paymentSettings } = useSuspenseQuery(settingsQueryOptions);
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "qr">("cod");

  useEffect(() => {
    if (hydrated && items.length === 0 && !submitting) void navigate({ to: "/cart" });
  }, [hydrated, items.length, submitting, navigate]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSubmitting(true);
    try {
      const result = await submitOrder({
        data: {
          customerName: String(form.get("customerName") ?? ""),
          phone: String(form.get("phone") ?? ""),
          email: String(form.get("email") ?? ""),
          address: String(form.get("address") ?? ""),
          city: String(form.get("city") ?? ""),
          state: String(form.get("state") ?? ""),
          pincode: String(form.get("pincode") ?? ""),
          notes: String(form.get("notes") ?? ""),
          paymentMethod,
          items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
        },
      });

      clear();
      void navigate({ to: "/order-success", search: { order: result.orderNumber } });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not place your order.");
      setSubmitting(false);
    }
  }

  return (
    <Layout>
      <form onSubmit={onSubmit} className="container-page py-6 lg:flex lg:items-start lg:gap-8">
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-2xl text-primary md:text-3xl">Checkout</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            No account needed — just your delivery details.
          </p>

          <div className="mt-5 space-y-4 rounded-xl border border-border bg-card p-4">
            <div>
              <Label htmlFor="customerName">Full name</Label>
              <Input
                id="customerName"
                name="customerName"
                required
                maxLength={80}
                className="mt-1.5 h-12"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="phone">Mobile number</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  inputMode="tel"
                  className="mt-1.5 h-12"
                />
              </div>
              <div>
                <Label htmlFor="email">Email (optional)</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  maxLength={160}
                  className="mt-1.5 h-12"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                name="address"
                required
                maxLength={400}
                rows={3}
                className="mt-1.5"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="city">City</Label>
                <Input id="city" name="city" required maxLength={80} className="mt-1.5 h-12" />
              </div>
              <div>
                <Label htmlFor="state">State</Label>
                <Input id="state" name="state" required maxLength={80} className="mt-1.5 h-12" />
              </div>
              <div>
                <Label htmlFor="pincode">Pincode</Label>
                <Input
                  id="pincode"
                  name="pincode"
                  required
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  className="mt-1.5 h-12"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="notes">Order notes (optional)</Label>
              <Textarea id="notes" name="notes" maxLength={500} rows={2} className="mt-1.5" />
            </div>
          </div>

          <fieldset className="mt-5 rounded-xl border border-border bg-card p-4">
            <legend className="px-1 font-display text-lg text-primary">Payment Method</legend>
            <RadioGroup
              value={paymentMethod}
              onValueChange={(value) => setPaymentMethod(value as "cod" | "qr")}
              className="mt-2 space-y-2"
            >
              <div className="flex items-start gap-3 rounded-lg border border-border p-3">
                <RadioGroupItem value="cod" id="pay-cod" className="mt-1" />
                <Label htmlFor="pay-cod" className="block font-normal">
                  <span className="block font-semibold">Cash on Delivery</span>
                  <span className="block text-sm text-muted-foreground">
                    Pay in cash when your order arrives.
                  </span>
                </Label>
              </div>
              <div className="flex items-start gap-3 rounded-lg border border-border p-3">
                <RadioGroupItem value="qr" id="pay-online" className="mt-1" />
                <Label htmlFor="pay-online" className="block font-normal">
                  <span className="block font-semibold">UPI / Online Payment</span>
                  <span className="block text-sm text-muted-foreground">
                    Pay using the UPI details below.
                  </span>
                </Label>
              </div>
            </RadioGroup>
            {paymentMethod === "qr" && (
              <div className="mt-4 rounded-xl border border-gold/40 bg-[#fffaf0] p-4 text-center">
                <h2 className="font-display text-lg text-primary">Pay using UPI</h2>
                {paymentSettings.upi_qr_url && paymentSettings.upi_id ? (
                  <>
                    <img
                      src={paymentSettings.upi_qr_url}
                      alt="UPI payment QR code"
                      className="mx-auto mt-3 max-h-56 w-auto max-w-full rounded-lg border border-border bg-white p-2"
                    />
                    <p className="mt-3 text-sm text-muted-foreground">Scan to pay securely</p>
                    <p className="mt-1 break-all text-sm font-semibold text-primary">
                      UPI ID: {paymentSettings.upi_id}
                    </p>
                    <p className="mt-3 text-sm text-muted-foreground">
                      After completing payment, place your order.
                    </p>
                  </>
                ) : (
                  <p className="mt-3 text-sm text-muted-foreground">
                    Online payment is currently unavailable. Please choose Cash on Delivery.
                  </p>
                )}
              </div>
            )}
          </fieldset>
        </div>

        <aside className="mt-6 w-full rounded-xl border border-border bg-card p-4 shadow-soft lg:mt-0 lg:w-80 lg:shrink-0">
          <h2 className="font-display text-lg text-primary">Order Summary</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {items.map((item) => (
              <li key={item.productId} className="flex justify-between gap-3">
                <span className="min-w-0 truncate">
                  {item.name} × {item.quantity}
                </span>
                <span className="shrink-0 font-medium">
                  {formatINR(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-2 border-t border-border pt-3 text-sm">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{formatINR(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Delivery</dt>
              <dd>{delivery === 0 ? "Free" : formatINR(delivery)}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-2 text-base">
              <dt className="font-semibold">Total</dt>
              <dd className="font-bold text-primary">{formatINR(total)}</dd>
            </div>
          </dl>
          <Button
            type="submit"
            size="lg"
            className="mt-4 w-full"
            disabled={
              submitting ||
              items.length === 0 ||
              (paymentMethod === "qr" && (!paymentSettings.upi_qr_url || !paymentSettings.upi_id))
            }
          >
            {submitting ? "Placing order..." : "Place Order"}
          </Button>
          <Button asChild variant="ghost" size="lg" className="mt-2 w-full">
            <Link to="/cart">Back to cart</Link>
          </Button>
        </aside>
      </form>
    </Layout>
  );
}

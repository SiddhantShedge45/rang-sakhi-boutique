import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2, MessageCircle, ShoppingBag } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { cartWhatsAppMessage, formatINR, SITE, waLink } from "@/lib/site";
import rangoliImage from "@/assets/hero-rang-sakhi.png";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Cart — Rang Sakhi" },
      {
        name: "description",
        content: "Review your Rang Sakhi cart and checkout with Cash on Delivery or UPI.",
      },
      { property: "og:title", content: "Your Cart — Rang Sakhi" },
      { property: "og:description", content: "Review your items and place your order." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { items, subtotal, delivery, total, setQuantity, removeItem, hydrated } = useCart();

  if (hydrated && items.length === 0) {
    return (
      <Layout>
        <div className="container-page flex flex-col items-center py-20 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-accent text-primary">
            <ShoppingBag className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="mt-5 font-display text-2xl text-primary">Your cart is empty</h1>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Add handmade products, Goan dresses or a stitching service to get started.
          </p>
          <Button asChild size="lg" className="mt-6">
            <Link to="/shop">Continue Shopping</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container-page py-6">
        <h1 className="font-display text-2xl text-primary md:text-3xl">Your Cart</h1>

        <div className="mt-5 lg:flex lg:items-start lg:gap-8">
          <ul className="min-w-0 flex-1 space-y-3">
            {items.map((item) => (
              <li
                key={item.productId}
                className="flex gap-3 rounded-xl border border-border bg-card p-3"
              >
                <Link to="/product/$slug" params={{ slug: item.slug }} className="shrink-0">
                  <img
                    src={item.image ?? rangoliImage}
                    alt={item.name}
                    loading="lazy"
                    width={88}
                    height={88}
                    className="h-22 w-22 rounded-lg object-cover"
                    style={{ width: 88, height: 88 }}
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link to="/product/$slug" params={{ slug: item.slug }}>
                    <h2 className="line-clamp-2 text-sm font-semibold">{item.name}</h2>
                  </Link>
                  <p className="mt-1 text-sm font-bold text-primary">{formatINR(item.price)}</p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-center rounded-lg border border-border">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.name}`}
                        onClick={() => setQuantity(item.productId, item.quantity - 1)}
                        className="grid h-11 w-11 place-items-center text-primary"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.name}`}
                        onClick={() => setQuantity(item.productId, item.quantity + 1)}
                        className="grid h-11 w-11 place-items-center text-primary"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Remove ${item.name} from cart`}
                      className="grid h-11 w-11 place-items-center rounded-lg text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="mt-6 w-full rounded-xl border border-border bg-card p-4 shadow-soft lg:mt-0 lg:w-80 lg:shrink-0">
            <h2 className="font-display text-lg text-primary">Order Summary</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd className="font-medium">{formatINR(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Delivery Charge</dt>
                <dd className="font-medium">{delivery === 0 ? "Free" : formatINR(delivery)}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base">
                <dt className="font-semibold">Total</dt>
                <dd className="font-bold text-primary">{formatINR(total)}</dd>
              </div>
            </dl>
            {delivery > 0 && (
              <p className="mt-2 text-xs text-muted-foreground">
                Free delivery on orders above {formatINR(SITE.freeDeliveryAbove)}.
              </p>
            )}
            <div className="mt-4 space-y-2">
              <Button asChild size="lg" className="w-full">
                <Link to="/checkout">Proceed to Checkout</Link>
              </Button>
              <Button asChild size="lg" variant="whatsapp" className="w-full">
                <a
                  href={waLink(cartWhatsAppMessage({ items, subtotal, delivery, total }))}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" /> Order Cart on WhatsApp
                </a>
              </Button>
              <Button asChild size="lg" variant="ghost" className="w-full">
                <Link to="/shop">Continue Shopping</Link>
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </Layout>
  );
}

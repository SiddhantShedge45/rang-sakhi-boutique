import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { SITE, waLink } from "@/lib/site";

export const Route = createFileRoute("/order-success")({
  validateSearch: (search: Record<string, unknown>) => ({
    order: typeof search["order"] === "string" ? search["order"] : "",
  }),
  head: () => ({
    meta: [
      { title: "Order Confirmed — Rang Sakhi" },
      {
        name: "description",
        content: "Thank you for ordering from Rang Sakhi. We will confirm your order shortly.",
      },
      { property: "og:title", content: "Order Confirmed — Rang Sakhi" },
      { property: "og:description", content: "Thank you for your order." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrderSuccessPage,
});

function OrderSuccessPage() {
  const { order } = Route.useSearch();

  return (
    <Layout>
      <div className="container-page flex flex-col items-center py-16 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-accent text-primary">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-display text-3xl text-primary">Thank you for your order!</h1>
        {order && (
          <p className="mt-2 text-sm text-muted-foreground">
            Your order number is <span className="font-semibold text-foreground">{order}</span>
          </p>
        )}
        <p className="mt-3 max-w-sm text-sm text-muted-foreground">
          We will contact you on WhatsApp shortly to confirm the details and delivery date.
        </p>
        <div className="mt-6 flex w-full max-w-xs flex-col gap-2">
          <Button asChild size="lg" variant="whatsapp">
            <a
              href={waLink(
                `Hello ${SITE.name},\n\nI just placed order ${order || "(number pending)"}.\n\nPlease confirm.\n\nThank you.`,
              )}
              target="_blank"
              rel="noreferrer noopener"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> Confirm on WhatsApp
            </a>
          </Button>
          <Button asChild size="lg" variant="outlineGold">
            <Link to="/shop">Continue Shopping</Link>
          </Button>
        </div>
      </div>
    </Layout>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/Layout";
import { ProductBrowser } from "@/components/ProductBrowser";
import { catalogQueryOptions } from "@/lib/catalog.functions";

export const Route = createFileRoute("/goan-dresses")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  head: () => ({
    meta: [
      { title: "Women's Goan Dresses — Rang Sakhi" },
      {
        name: "description",
        content:
          "Comfortable and elegant women's Goan dresses from Rang Sakhi — floral, printed, premium cotton and festive wear with Cash on Delivery and UPI.",
      },
      { property: "og:title", content: "Women's Goan Dresses — Rang Sakhi" },
      {
        property: "og:description",
        content: "Floral, printed, cotton and festive Goan dresses for women.",
      },
    ],
  }),
  component: () => (
    <Layout>
      <ProductBrowser
        fixedCategory="goan-dresses"
        title="Goan Dresses"
        intro="Light, comfortable and elegant dresses for everyday wear and festive days."
      />
    </Layout>
  ),
});

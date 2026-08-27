import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/Layout";
import { ProductBrowser } from "@/components/ProductBrowser";
import { catalogQueryOptions } from "@/lib/catalog.functions";

export const Route = createFileRoute("/shop")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  head: () => ({
    meta: [
      { title: "Shop All Products — Rang Sakhi" },
      {
        name: "description",
        content:
          "Browse all Rang Sakhi products: handmade aasan and festive decor, women's Goan dresses and custom blouse stitching. Filter by category, price and more.",
      },
      { property: "og:title", content: "Shop All Products — Rang Sakhi" },
      {
        property: "og:description",
        content: "Handmade decor, Goan dresses and custom blouse stitching.",
      },
    ],
  }),
  component: () => (
    <Layout>
      <ProductBrowser
        title="Shop All Products"
        intro="Handmade festive products, women's Goan dresses and custom blouse stitching — all in one place."
      />
    </Layout>
  ),
});

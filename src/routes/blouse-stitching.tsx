import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/Layout";
import { ProductBrowser } from "@/components/ProductBrowser";
import { catalogQueryOptions } from "@/lib/catalog.functions";

export const Route = createFileRoute("/blouse-stitching")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  head: () => ({
    meta: [
      { title: "Custom Blouse Stitching & Designs — Rang Sakhi" },
      {
        name: "description",
        content:
          "Simple, designer, embroidery and bridal blouse stitching by Rang Sakhi — stitched to your measurements with direct WhatsApp support.",
      },
      { property: "og:title", content: "Custom Blouse Stitching — Rang Sakhi" },
      {
        property: "og:description",
        content: "Simple, designer, embroidery and premium bridal blouse stitching.",
      },
    ],
  }),
  component: () => (
    <Layout>
      <ProductBrowser
        fixedCategory="blouse-stitching"
        title="Blouse Stitching"
        intro="Simple, designer, embroidery and bridal blouses stitched to your measurements. Message us on WhatsApp to discuss your design."
      />
    </Layout>
  ),
});

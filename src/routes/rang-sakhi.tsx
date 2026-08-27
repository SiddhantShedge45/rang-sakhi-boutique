import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/Layout";
import { ProductBrowser } from "@/components/ProductBrowser";
import { catalogQueryOptions } from "@/lib/catalog.functions";

export const Route = createFileRoute("/rang-sakhi")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  head: () => ({
    meta: [
      { title: "Handmade Aasan & Festive Decor — Rang Sakhi" },
      {
        name: "description",
        content:
          "Handmade aasan combos, decorative and festive products made with care by Rang Sakhi. Perfect for puja, celebrations and traditional home decoration.",
      },
      { property: "og:title", content: "Handmade Aasan & Festive Decor — Rang Sakhi" },
      {
        property: "og:description",
        content: "Handmade aasan, decorative and festive products made with care.",
      },
    ],
  }),
  component: () => (
    <Layout>
      <ProductBrowser
        fixedCategory="rang-sakhi"
        title="Rang Sakhi Handmade"
        intro="Handmade aasan, decorative and festive products — made with care for puja, celebrations and traditional home decoration."
      />
    </Layout>
  ),
});

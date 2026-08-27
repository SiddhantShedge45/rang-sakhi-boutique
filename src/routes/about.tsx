import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, Scissors, Sparkles } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Rang Sakhi — Family-Run Indian Boutique" },
      {
        name: "description",
        content:
          "Rang Sakhi is a small family-run business creating handmade traditional products, Goan dresses and custom blouse stitching with love.",
      },
      { property: "og:title", content: "About Rang Sakhi — Family-Run Indian Boutique" },
      {
        property: "og:description",
        content:
          "Handmade traditional products, Goan dresses and custom blouse stitching, made by hand with love.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const VALUES = [
  {
    icon: Heart,
    title: "Made With Love",
    text: "Every piece is created by hand in our small family workshop.",
  },
  {
    icon: Sparkles,
    title: "Traditional Roots",
    text: "Designs inspired by festive Indian craft and Goan colour.",
  },
  {
    icon: Scissors,
    title: "Custom Fit",
    text: "Blouse stitching tailored precisely to your measurements.",
  },
];

function AboutPage() {
  return (
    <Layout>
      <section className="motif-bg border-b border-border py-10">
        <div className="container-page">
          <h1 className="font-display text-3xl text-primary md:text-4xl">Our Story</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Rang Sakhi began at a family dining table — a few handmade aasans, a sewing machine and
            a wish to bring traditional Indian craft to more homes. Today we create handmade festive
            products, colourful Goan dresses and custom-stitched blouses, all made in small batches
            so every order stays personal.
          </p>
        </div>
      </section>

      <section className="container-page py-8">
        <div className="grid gap-4 sm:grid-cols-3">
          {VALUES.map((value) => (
            <div key={value.title} className="rounded-xl border border-border bg-card p-4">
              <value.icon className="h-6 w-6 text-gold" aria-hidden="true" />
              <h2 className="mt-3 font-display text-lg text-primary">{value.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{value.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-xl border border-border bg-accent/30 p-5 text-center">
          <h2 className="font-display text-xl text-primary">Have something special in mind?</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Message us on WhatsApp and we will help you customise it.
          </p>
          <div className="mt-4 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link to="/shop">Browse Products</Link>
            </Button>
            <Button asChild variant="whatsapp" size="lg">
              <a href={SITE.whatsappUrl} target="_blank" rel="noreferrer noopener">
                WhatsApp Us
              </a>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
}

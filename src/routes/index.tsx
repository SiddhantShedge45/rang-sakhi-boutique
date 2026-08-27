import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Heart, Scissors, Sparkles, MessageCircle, Instagram, ArrowRight } from "lucide-react";
import { Layout } from "@/components/Layout";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { catalogQueryOptions } from "@/lib/catalog.functions";
import { SITE, waLink } from "@/lib/site";
import heroImage from "@/assets/hero-rang-sakhi.jpg";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  head: () => ({
    meta: [
      { title: "Rang Sakhi — Handmade Products, Goan Dresses & Blouse Stitching" },
      {
        name: "description",
        content:
          "Shop handmade aasan & festive decor, women's Goan dresses and custom blouse stitching from Rang Sakhi. Cash on Delivery, UPI and WhatsApp ordering.",
      },
      { property: "og:title", content: "Rang Sakhi — Tradition Made Beautiful" },
      {
        property: "og:description",
        content:
          "Handmade products, Goan fashion & custom stitching — made with love by a family-run business.",
      },
    ],
  }),
  component: HomePage,
});

const CATEGORY_LINKS = [
  {
    to: "/rang-sakhi",
    name: "Rang Sakhi",
    note: "Handmade & festive",
    image: "/images/handmade-aasan-combo.jpg",
  },
  {
    to: "/goan-dresses",
    name: "Goan Dresses",
    note: "Women's fashion",
    image: "/images/goan-dress.jpg",
  },
  {
    to: "/blouse-stitching",
    name: "Blouse Stitching",
    note: "Custom stitching",
    image: "/images/blouse-stitching.jpg",
  },
] as const;

const REASONS = [
  { icon: Heart, title: "Handmade with Love", text: "Every piece is made by our own family." },
  { icon: Scissors, title: "Custom Designs", text: "Stitching tailored to your measurements." },
  { icon: Sparkles, title: "Quality Products", text: "Carefully chosen fabrics and finishing." },
  {
    icon: MessageCircle,
    title: "Direct WhatsApp Support",
    text: "Talk to us before and after ordering.",
  },
] as const;

function HomePage() {
  const { data } = useSuspenseQuery(catalogQueryOptions);
  const featured = data.products.filter((p) => p.featured).slice(0, 6);

  return (
    <Layout>
      <p className="bg-primary px-4 py-2 text-center text-[13px] font-medium text-primary-foreground">
        Special Festive Collection –{" "}
        <Link to="/shop" className="underline underline-offset-2">
          Shop Now
        </Link>
      </p>

      <section className="relative overflow-hidden border-b border-border">
        <img
          src={heroImage}
          alt="Rang Sakhi handmade and festive collection"
          width={1200}
          height={912}
          className="absolute inset-0 h-full w-full object-cover object-right opacity-70 md:opacity-100"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/20" />
        <div className="container-page relative py-10 md:py-20">
          <div className="max-w-md">
            <span className="inline-block rounded-full border border-gold/60 bg-card/70 px-3 py-1 text-[11px] font-semibold tracking-widest text-primary uppercase">
              Family-run boutique
            </span>
            <h1 className="mt-4 font-display text-4xl leading-[1.1] text-primary md:text-6xl">
              Tradition Made Beautiful
            </h1>
            <p className="mt-3 text-[15px] text-foreground/80 md:text-lg">
              Handmade products, Goan fashion & custom stitching — made with love.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" variant="hero" className="w-full sm:w-auto">
                <Link to="/shop">
                  Shop Now <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="whatsapp" className="w-full sm:w-auto">
                <a href={SITE.whatsappUrl} target="_blank" rel="noreferrer noopener">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp Us
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section id="categories" className="container-page scroll-mt-20 py-10">
        <h2 className="font-display text-2xl text-primary md:text-3xl">Shop by Category</h2>
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6">
          {CATEGORY_LINKS.map((cat, index) => (
            <Link
              key={cat.to}
              to={cat.to}
              className={`group overflow-hidden rounded-xl border border-border bg-card shadow-soft ${
                index === 2 ? "col-span-2 md:col-span-1" : ""
              }`}
            >
              <span
                className={`block overflow-hidden bg-muted ${index === 2 ? "aspect-[2/1] md:aspect-[4/5]" : "aspect-[4/5]"}`}
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  width={512}
                  height={640}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </span>
              <span className="block px-3 py-3">
                <span className="block font-display text-base text-foreground">{cat.name}</span>
                <span className="block text-xs text-muted-foreground">{cat.note}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page py-4">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-2xl text-primary md:text-3xl">Featured Products</h2>
          <Link
            to="/shop"
            className="shrink-0 text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            View all
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="motif-bg mt-10 border-y border-border bg-secondary/60 py-10">
        <div className="container-page">
          <h2 className="font-display text-2xl text-primary md:text-3xl">Why Choose Rang Sakhi</h2>
          <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {REASONS.map((reason) => {
              const Icon = reason.icon;
              return (
                <li
                  key={reason.title}
                  className="flex items-start gap-3 rounded-xl border border-border bg-card p-4"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{reason.title}</span>
                    <span className="block text-sm text-muted-foreground">{reason.text}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="container-page py-10 text-center">
        <h2 className="font-display text-2xl text-primary md:text-3xl">Follow Rang Sakhi</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          New handmade pieces, dresses and stitching designs — first on Instagram.
        </p>
        <Button asChild variant="outlineGold" size="lg" className="mt-4">
          <a href={SITE.instagramUrl} target="_blank" rel="noreferrer noopener">
            <Instagram className="h-4 w-4" aria-hidden="true" /> {SITE.instagramHandle}
          </a>
        </Button>
      </section>

      <section className="container-page pb-4">
        <div className="rounded-2xl border border-gold/50 bg-card p-6 text-center shadow-soft">
          <h2 className="font-display text-xl text-primary md:text-2xl">
            Have a custom requirement?
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">Talk to us directly on WhatsApp.</p>
          <Button asChild variant="whatsapp" size="lg" className="mt-4 w-full sm:w-auto">
            <a
              href={waLink(
                "Hello Rang Sakhi,\n\nI have a custom requirement.\n\nPlease guide me.\n\nThank you.",
              )}
              target="_blank"
              rel="noreferrer noopener"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> Chat on WhatsApp
            </a>
          </Button>
        </div>
      </section>
    </Layout>
  );
}

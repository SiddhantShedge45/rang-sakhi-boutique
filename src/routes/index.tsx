import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import type { CSSProperties } from "react";
import { Heart, Scissors, Sparkles, MessageCircle, Instagram, ArrowRight } from "lucide-react";
import { Layout } from "@/components/Layout";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { catalogQueryOptions } from "@/lib/catalog.functions";
import { SITE, waLink } from "@/lib/site";
import rangoliImage from "@/assets/hero-rang-sakhi.png";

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

// Restore this list and the section below when more customer-facing categories launch.
// const CATEGORY_LINKS = [
//   {
//     to: "/rang-sakhi",
//     name: "Rang Sakhi",
//     note: "Handmade & festive",
//     image: rangoliImage,
//   },
//   // {
//   //   to: "/goan-dresses",
//   //   name: "Goan Dresses",
//   //   note: "Women's fashion",
//   //   image: "/images/goan-dress.jpg",
//   // },
//   // {
//   //   to: "/blouse-stitching",
//   //   name: "Blouse Stitching",
//   //   note: "Custom stitching",
//   //   image: "/images/blouse-stitching.jpg",
//   // },
// ] as const;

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

      <section
        className="relative overflow-hidden border-b border-border bg-[#fffaf0] bg-[length:100%_100%,cover] bg-[position:center,right_center] bg-no-repeat [background-image:linear-gradient(to_bottom,rgba(255,250,240,0.98)_0%,rgba(255,250,240,0.93)_35%,rgba(255,250,240,0.78)_62%,rgba(255,250,240,0.52)_100%),var(--hero-image)] md:bg-none md:min-h-[35rem]"
        style={{ "--hero-image": `url(${rangoliImage})` } as CSSProperties}
      >
        <div className="absolute right-0 bottom-0 z-0 hidden h-[48%] w-full overflow-hidden sm:h-[52%] md:inset-y-0 md:block md:h-full md:w-[78%]">
          <img
            src={rangoliImage}
            alt="Handmade Rang Sakhi decorative Aasan designs with festive diyas and marigolds"
            width={1024}
            height={1024}
            className="h-full w-full origin-right-bottom scale-[1.35] object-cover object-right-bottom sm:scale-[1.25] md:origin-right-center md:scale-[1.3] md:object-right"
          />
        </div>
        <div className="absolute inset-0 z-0 hidden bg-gradient-to-r from-[#fffaf0] via-[#fffaf0]/95 via-40% to-[#fffaf0]/0 md:block" />
        <div className="container-page relative z-10 hidden min-h-[35rem] items-center py-10 md:flex">
          <div className="max-w-xl">
            <span className="inline-block rounded-full border border-gold/60 bg-card px-3 py-1 text-[11px] font-semibold tracking-[0.2em] text-primary uppercase">
              Handmade • Traditional • Unique
            </span>
            <h1 className="mt-5 max-w-lg font-display text-4xl leading-[1.05] text-primary md:text-5xl lg:text-6xl">
              Colours of Tradition,
              <br />
              Made by Hand
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-7 text-foreground/75 md:text-base lg:text-lg">
              Handcrafted Rangoli designs that bring colour, tradition and beauty to every
              celebration.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" variant="hero" className="w-full sm:w-auto">
                <Link to="/shop">
                  Explore Rangoli <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="whatsapp" className="w-full sm:w-auto">
                <a href={SITE.whatsappUrl} target="_blank" rel="noreferrer noopener">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp Us
                </a>
              </Button>
            </div>
            <p className="mt-5 text-xs font-medium tracking-wide text-muted-foreground">
              Made with care <span className="text-gold">•</span> Unique designs{" "}
              <span className="text-gold">•</span> Crafted for every occasion
            </p>
          </div>
        </div>

        <div className="relative z-10 md:hidden">
          <div className="px-4 pt-8 pb-6 sm:px-6 sm:pt-10 sm:pb-7">
            <span className="inline-block rounded-full border border-gold/60 bg-card px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-primary uppercase sm:text-[11px]">
              Handmade • Traditional • Unique
            </span>
            <h1 className="mt-5 max-w-lg font-display text-4xl leading-[1.05] text-primary sm:text-5xl">
              Colours of Tradition,
              <br />
              Made by Hand
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-7 text-foreground/75 sm:text-base">
              Handcrafted Rangoli designs that bring colour, tradition and beauty to every
              celebration.
            </p>
            <div className="mt-6 flex flex-col gap-4">
              <Button asChild size="lg" variant="hero" className="w-full">
                <Link to="/shop">
                  Explore Rangoli <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="whatsapp" className="w-full">
                <a href={SITE.whatsappUrl} target="_blank" rel="noreferrer noopener">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp Us
                </a>
              </Button>
            </div>
            <div className="mt-5 grid grid-cols-3 items-stretch gap-2 px-1 pb-5 text-center text-[11px] leading-tight font-medium tracking-wide text-muted-foreground">
              <span className="flex min-h-16 items-center justify-center rounded-lg border border-gold/40 bg-[#fffaf0]/90 px-2 py-2 shadow-sm">
                Made with care
              </span>
              <span className="flex min-h-16 items-center justify-center rounded-lg border border-gold/40 bg-[#fffaf0]/90 px-2 py-2 shadow-sm">
                Unique designs
              </span>
              <span className="flex min-h-16 items-center justify-center rounded-lg border border-gold/40 bg-[#fffaf0]/90 px-2 py-2 shadow-sm">
                Crafted for every occasion
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Restore the Shop by Category section when more customer-facing categories launch. */}
      {/*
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
      */}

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

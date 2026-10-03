import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, Sparkles } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";
import rangoliImage from "@/assets/hero-rang-sakhi.png";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Rang Sakhi — Handmade Rangoli" },
      {
        name: "description",
        content:
          "Rang Sakhi creates colourful handmade Rangoli designs inspired by Indian traditions, festive celebrations and the joy of decorating our homes.",
      },
      { property: "og:title", content: "About Rang Sakhi — Handmade Rangoli" },
      {
        property: "og:description",
        content: "Handmade Rangoli designs created with colour, tradition and care.",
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
    text: "Every Rangoli is thoughtfully handcrafted with care, creativity and attention to detail.",
  },
  {
    icon: Sparkles,
    title: "Inspired By Tradition",
    text: "Traditional Indian patterns, festive colours and timeless designs inspire our creations.",
  },
  {
    icon: Sparkles,
    title: "Made For Celebrations",
    text: "Beautiful handmade designs created to add colour, warmth and joy to your special occasions.",
  },
];

function AboutPage() {
  return (
    <Layout>
      <section className="motif-bg border-b border-border py-10 md:py-14">
        <div className="container-page grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(18rem,0.8fr)] md:gap-12">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
              Handmade • Traditional • Colourful • Personal
            </p>
            <h1 className="mt-3 font-display text-3xl text-primary md:text-5xl">Our Story</h1>
            <div className="mt-5 max-w-2xl space-y-4 leading-7 text-muted-foreground">
              <p>
                Rang Sakhi was born from a love for colour, creativity and the timeless beauty of
                Indian traditions. What began with a passion for creating beautiful handmade
                Rangoli designs has grown into a small creative journey focused on bringing
                traditional artistry into modern homes.
              </p>
              <p>
                Each Rangoli is thoughtfully designed and handcrafted with care, inspired by Indian
                festive traditions, vibrant colours and the joy of decorating our homes for special
                occasions.
              </p>
              <p>
                At Rang Sakhi, we believe that handmade art carries something special — the time,
                creativity and personal touch behind every piece. Our goal is to make traditional
                beauty easy to bring into your celebrations, one design at a time.
              </p>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-sm overflow-hidden rounded-2xl border border-gold/40 bg-[#fffaf0] p-3 shadow-soft">
            <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full border border-gold/40" />
            <img
              src={rangoliImage}
              alt="Colourful handmade Rangoli designs by Rang Sakhi"
              className="relative aspect-square w-full rounded-xl object-cover object-right"
            />
            <p className="px-2 pb-1 pt-3 text-center text-xs font-medium tracking-wide text-primary">
              Handmade with colour and care
            </p>
          </div>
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

        <div className="mt-8 rounded-xl border border-gold/30 bg-accent/30 p-5 text-center">
          <h2 className="font-display text-xl text-primary">Bring Rang Sakhi home</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Explore handmade designs created for colourful celebrations.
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

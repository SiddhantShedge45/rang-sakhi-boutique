import { useState } from "react";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Minus, Plus, MessageCircle, ShoppingBag, ChevronRight } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ProductCard";
import { catalogQueryOptions, productQueryOptions } from "@/lib/catalog.functions";
import { useCart } from "@/lib/cart";
import { formatINR, productWhatsAppMessage, waLink } from "@/lib/site";
import rangoliImage from "@/assets/hero-rang-sakhi.png";

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ context, params }) => {
    const product = await context.queryClient.ensureQueryData(productQueryOptions(params.slug));
    if (!product) throw notFound();
    void context.queryClient.ensureQueryData(catalogQueryOptions);
    return { product };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Product unavailable — Rang Sakhi" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { product } = loaderData;
    const description = product.description.slice(0, 155);
    return {
      meta: [
        { title: `${product.name} — ${formatINR(product.price)} | Rang Sakhi` },
        { name: "description", content: description },
        { property: "og:title", content: `${product.name} — Rang Sakhi` },
        { property: "og:description", content: description },
        { property: "product:price:amount", content: String(product.price) },
        { property: "product:price:currency", content: "INR" },
      ],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const { data: product } = useSuspenseQuery(productQueryOptions(slug));
  const { data: catalog } = useSuspenseQuery(catalogQueryOptions);
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  if (!product) return null;

  const images = product.images.length > 0 ? product.images : [rangoliImage];
  const related = catalog.products
    .filter((p) => p.category?.slug === product.category?.slug && p.id !== product.id)
    .slice(0, 4);

  const add = () => {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: images[0] ?? null,
      },
      quantity,
    );
    toast.success("Added to cart", { description: `${product.name} × ${quantity}` });
  };

  return (
    <Layout stickyBar>
      <div className="container-page py-4">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1 text-xs text-muted-foreground"
        >
          <Link to="/shop" className="hover:text-primary">
            Shop
          </Link>
          <ChevronRight className="h-3 w-3" aria-hidden="true" />
          <span className="truncate">{product.category?.name}</span>
        </nav>

        <div className="mt-3 md:grid md:grid-cols-2 md:gap-10">
          <div>
            <div className="overflow-hidden rounded-xl border border-border bg-muted">
              <div className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto">
                {images.map((image, index) => (
                  <img
                    key={image + index}
                    src={image}
                    alt={`${product.name} photo ${index + 1}`}
                    width={1024}
                    height={1024}
                    className="aspect-square w-full shrink-0 snap-center object-cover"
                  />
                ))}
              </div>
            </div>
            {images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto">
                {images.map((image, index) => (
                  <button
                    key={image + index}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={`View photo ${index + 1}`}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-md border-2 ${
                      activeImage === index ? "border-primary" : "border-transparent"
                    }`}
                  >
                    <img src={image} alt="" loading="lazy" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 md:mt-0">
            <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
              {product.category?.name}
            </p>
            <h1 className="mt-1 font-display text-2xl text-foreground md:text-4xl">
              {product.name}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className="text-2xl font-bold text-primary">{formatINR(product.price)}</span>
              {product.compare_at_price && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatINR(Number(product.compare_at_price))}
                </span>
              )}
              {product.special_offer && (
                <span className="rounded-full bg-saffron px-2.5 py-1 text-[11px] font-bold text-saffron-foreground uppercase">
                  Special Offer
                </span>
              )}
            </div>

            <p className="mt-4 text-[15px] leading-relaxed text-foreground/85">
              {product.description}
            </p>

            <div className="mt-6 flex items-center gap-4">
              <span className="text-sm font-medium">Quantity</span>
              <div className="flex items-center rounded-lg border border-border">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="grid h-11 w-11 place-items-center text-primary"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span aria-live="polite" className="w-10 text-center text-base font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  aria-label="Increase quantity"
                  className="grid h-11 w-11 place-items-center text-primary"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-6 hidden gap-3 md:flex md:flex-wrap">
              <Button size="lg" onClick={add}>
                <ShoppingBag className="h-4 w-4" aria-hidden="true" /> Add to Cart
              </Button>
              <Button
                size="lg"
                variant="gold"
                onClick={() => {
                  add();
                  void navigate({ to: "/checkout" });
                }}
              >
                Buy Now
              </Button>
              <Button asChild size="lg" variant="whatsapp">
                <a
                  href={waLink(
                    productWhatsAppMessage({
                      name: product.name,
                      price: product.price,
                      slug: product.slug,
                      customizable: product.is_customizable,
                    }),
                  )}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" /> Order on WhatsApp
                </a>
              </Button>
            </div>

            <div className="mt-6 md:hidden">
              <Button asChild size="lg" variant="whatsapp" className="w-full">
                <a
                  href={waLink(
                    productWhatsAppMessage({
                      name: product.name,
                      price: product.price,
                      slug: product.slug,
                      customizable: product.is_customizable,
                    }),
                  )}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" /> Order on WhatsApp
                </a>
              </Button>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-xl text-primary md:text-2xl">You may also like</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-6">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky mobile purchase bar */}
      <div className="fixed inset-x-0 bottom-[calc(56px+env(safe-area-inset-bottom))] z-30 grid grid-cols-2 gap-2 border-t border-border bg-background/97 p-3 backdrop-blur md:hidden">
        <Button size="lg" variant="outlineGold" onClick={add}>
          Add to Cart
        </Button>
        <Button
          size="lg"
          onClick={() => {
            add();
            void navigate({ to: "/checkout" });
          }}
        >
          Buy Now
        </Button>
      </div>
    </Layout>
  );
}

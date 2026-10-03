import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/lib/cart";
import { formatINR } from "@/lib/site";
import type { Product } from "@/lib/catalog.functions";
import rangoliImage from "@/assets/hero-rang-sakhi.png";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-soft">
      <Link
        to="/product/$slug"
        params={{ slug: product.slug }}
        className="relative block aspect-square overflow-hidden bg-muted"
      >
        <img
          src={product.images[0] ?? rangoliImage}
          alt={product.name}
          loading="lazy"
          width={512}
          height={512}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {product.special_offer && (
          <span className="absolute top-2 left-2 rounded-full bg-saffron px-2.5 py-1 text-[10px] font-bold tracking-wide text-saffron-foreground uppercase">
            Special Offer
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <Link to="/product/$slug" params={{ slug: product.slug }} className="min-w-0">
          <h3 className="line-clamp-2 font-display text-[15px] leading-snug text-foreground">
            {product.name}
          </h3>
        </Link>
        <p className="mt-auto flex items-baseline gap-2">
          <span className="text-base font-bold text-primary">{formatINR(product.price)}</span>
          {product.compare_at_price && (
            <span className="text-xs text-muted-foreground line-through">
              {formatINR(Number(product.compare_at_price))}
            </span>
          )}
        </p>
        <Button
          size="sm"
          className="h-11 w-full"
          onClick={() => {
            addItem({
              productId: product.id,
              slug: product.slug,
              name: product.name,
              price: product.price,
              image: product.images[0] ?? rangoliImage,
            });
            toast.success("Added to cart", { description: product.name });
          }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> Add to Cart
        </Button>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <Skeleton className="aspect-square w-full" />
      <div className="space-y-2 p-3">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-11 w-full" />
      </div>
    </div>
  );
}

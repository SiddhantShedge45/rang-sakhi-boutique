import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { catalogQueryOptions } from "@/lib/catalog.functions";
import { formatINR } from "@/lib/site";
import rangoliImage from "@/assets/hero-rang-sakhi.png";

export function SearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [term, setTerm] = useState("");
  const { data, isLoading } = useQuery({ ...catalogQueryOptions, enabled: open });

  const results = useMemo(() => {
    const query = term.trim().toLowerCase();
    if (!query) return [];
    return (data?.products ?? [])
      .filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          (p.category?.name ?? "").toLowerCase().includes(query),
      )
      .slice(0, 12);
  }, [data, term]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-0 flex h-[100dvh] max-w-full translate-y-0 flex-col gap-0 rounded-none p-0 sm:top-[10%] sm:h-auto sm:max-h-[70vh] sm:max-w-lg sm:rounded-xl">
        <DialogHeader className="border-b px-4 py-3 text-left">
          <DialogTitle className="font-display text-lg text-primary">Search products</DialogTitle>
        </DialogHeader>
        <div className="border-b p-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              autoFocus
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="h-12 pl-9"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {isLoading && (
            <div className="space-y-2 p-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          )}
          {!isLoading && term.trim() && results.length === 0 && (
            <p className="p-6 text-center text-sm text-muted-foreground">
              No products found for “{term.trim()}”. Try another word.
            </p>
          )}
          {!term.trim() && (
            <p className="p-6 text-center text-sm text-muted-foreground">
              Search aasan, dresses, blouse stitching and more.
            </p>
          )}
          <ul>
            {results.map((product) => (
              <li key={product.id}>
                <Link
                  to="/product/$slug"
                  params={{ slug: product.slug }}
                  onClick={() => onOpenChange(false)}
                  className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-accent"
                >
                  <img
                    src={product.images[0] ?? rangoliImage}
                    alt={product.name}
                    loading="lazy"
                    width={56}
                    height={56}
                    className="h-14 w-14 shrink-0 rounded-md object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{product.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {product.category?.name}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold text-primary">
                    {formatINR(product.price)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
}

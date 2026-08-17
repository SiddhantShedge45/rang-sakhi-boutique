import { useMemo, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SlidersHorizontal, Search } from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DrawerClose,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { ProductCard } from "@/components/ProductCard";
import { catalogQueryOptions, type Product } from "@/lib/catalog.functions";
import { formatINR } from "@/lib/site";

type Sort = "featured" | "price-asc" | "price-desc" | "newest";

export function ProductBrowser({
  fixedCategory,
  title,
  intro,
}: {
  fixedCategory?: string;
  title: string;
  intro?: string;
}) {
  const { data } = useSuspenseQuery(catalogQueryOptions);
  const [term, setTerm] = useState("");
  const [category, setCategory] = useState<string>(fixedCategory ?? "all");
  const [sort, setSort] = useState<Sort>("featured");
  const maxPrice = useMemo(
    () => Math.max(1000, ...data.products.map((p) => p.price)),
    [data.products],
  );
  const [priceCap, setPriceCap] = useState<number>(maxPrice);

  const products = useMemo(() => {
    const query = term.trim().toLowerCase();
    let list: Product[] = data.products.filter((p) => {
      if (category !== "all" && p.category?.slug !== category) return false;
      if (p.price > priceCap) return false;
      if (query && !`${p.name} ${p.description}`.toLowerCase().includes(query)) return false;
      return true;
    });
    list = [...list].sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "newest") return b.created_at.localeCompare(a.created_at);
      return Number(b.featured) - Number(a.featured) || a.price - b.price;
    });
    return list;
  }, [data.products, term, category, priceCap, sort]);

  const filters = (
    <div className="space-y-6">
      {!fixedCategory && (
        <fieldset>
          <legend className="text-sm font-semibold">Category</legend>
          <RadioGroup value={category} onValueChange={setCategory} className="mt-3 space-y-2">
            {[{ slug: "all", name: "All products" }, ...data.categories].map((cat) => (
              <div key={cat.slug} className="flex items-center gap-3">
                <RadioGroupItem value={cat.slug} id={`cat-${cat.slug}`} />
                <Label htmlFor={`cat-${cat.slug}`} className="py-1.5 text-base font-normal">
                  {cat.name}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </fieldset>
      )}
      <fieldset>
        <legend className="text-sm font-semibold">Maximum price: {formatINR(priceCap)}</legend>
        <Slider
          className="mt-4"
          min={99}
          max={maxPrice}
          step={50}
          value={[priceCap]}
          onValueChange={([value]) => setPriceCap(value ?? maxPrice)}
          aria-label="Maximum price"
        />
      </fieldset>
      <fieldset>
        <legend className="text-sm font-semibold">Sort by</legend>
        <RadioGroup
          value={sort}
          onValueChange={(v) => setSort(v as Sort)}
          className="mt-3 space-y-2"
        >
          {[
            { value: "featured", label: "Featured" },
            { value: "price-asc", label: "Price: Low to High" },
            { value: "price-desc", label: "Price: High to Low" },
            { value: "newest", label: "Newest" },
          ].map((option) => (
            <div key={option.value} className="flex items-center gap-3">
              <RadioGroupItem value={option.value} id={`sort-${option.value}`} />
              <Label htmlFor={`sort-${option.value}`} className="py-1.5 text-base font-normal">
                {option.label}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </fieldset>
    </div>
  );

  return (
    <div className="container-page py-6">
      <header>
        <h1 className="font-display text-2xl text-primary md:text-3xl">{title}</h1>
        {intro && <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{intro}</p>}
      </header>

      <div className="mt-5 flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search products..."
            aria-label="Search products"
            className="h-12 pl-9"
          />
        </div>
        <Drawer>
          <DrawerTrigger asChild>
            <Button variant="outlineGold" size="lg" className="h-12 shrink-0 lg:hidden">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> Filter
            </Button>
          </DrawerTrigger>
          <DrawerContent className="max-h-[85vh]">
            <DrawerHeader className="text-left">
              <DrawerTitle className="font-display text-xl text-primary">Filter & Sort</DrawerTitle>
            </DrawerHeader>
            <div className="overflow-y-auto px-4 pb-2">{filters}</div>
            <div className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              <DrawerClose asChild>
                <Button size="lg" className="w-full">
                  Show {products.length} products
                </Button>
              </DrawerClose>
            </div>
          </DrawerContent>
        </Drawer>
      </div>

      <div className="mt-6 lg:flex lg:gap-8">
        <aside className="hidden w-64 shrink-0 lg:block">
          <h2 className="mb-4 font-display text-lg text-primary">Filter & Sort</h2>
          {filters}
        </aside>
        <div className="min-w-0 flex-1">
          {products.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
              No products match your filters. Try clearing the search or raising the price.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

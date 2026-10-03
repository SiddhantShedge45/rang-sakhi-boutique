import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compare_at_price: number | null;
  images: string[];
  stock: number;
  featured: boolean;
  special_offer: boolean;
  is_customizable: boolean;
  created_at: string;
  category: { name: string; slug: string } | null;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
};

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`)
          h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

const PRODUCT_FIELDS =
  "id,name,slug,description,price,compare_at_price,images,stock,featured,special_offer,is_customizable,created_at,category:categories(name,slug)";

// Temporarily expose only the Rang Sakhi category to customers.
const CUSTOMER_VISIBLE_CATEGORY_SLUGS = ["rang-sakhi"] as const;

export const listCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = publicClient();
  const [{ data: categories, error: catError }, { data: products, error: prodError }] =
    await Promise.all([
      supabase.from("categories").select("id,name,slug,tagline,description").order("sort_order"),
      supabase.from("products").select(PRODUCT_FIELDS).eq("is_active", true).order("created_at"),
    ]);
  if (catError) throw new Error(catError.message);
  if (prodError) throw new Error(prodError.message);
  return {
    categories: (categories ?? []).filter((category) =>
      CUSTOMER_VISIBLE_CATEGORY_SLUGS.includes(category.slug as (typeof CUSTOMER_VISIBLE_CATEGORY_SLUGS)[number]),
    ) as Category[],
    products: ((products ?? []) as unknown as Product[])
      .filter((product) =>
        CUSTOMER_VISIBLE_CATEGORY_SLUGS.includes(
          product.category?.slug as (typeof CUSTOMER_VISIBLE_CATEGORY_SLUGS)[number],
        ),
      )
      .map((p) => ({
        ...p,
        price: Number(p.price),
      })),
  };
});

export const getProduct = createServerFn({ method: "GET" })
  .inputValidator((data: { slug: string }) => ({ slug: String(data.slug).slice(0, 120) }))
  .handler(async ({ data }) => {
    const supabase = publicClient();
    const { data: product, error } = await supabase
      .from("products")
      .select(PRODUCT_FIELDS)
      .eq("slug", data.slug)
      .eq("is_active", true)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!product) return null;
    return { ...(product as unknown as Product), price: Number(product.price) };
  });

export const catalogQueryOptions = queryOptions({
  queryKey: ["catalog"],
  queryFn: () => listCatalog(),
  staleTime: 5 * 60 * 1000,
});

export const productQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["product", slug],
    queryFn: () => getProduct({ data: { slug } }),
    staleTime: 5 * 60 * 1000,
  });

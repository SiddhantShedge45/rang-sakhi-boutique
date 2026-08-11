
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  tagline text,
  description text,
  image_url text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Categories are publicly readable" ON public.categories FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  description text NOT NULL DEFAULT '',
  price numeric(10,2) NOT NULL,
  compare_at_price numeric(10,2),
  images text[] NOT NULL DEFAULT '{}',
  stock int NOT NULL DEFAULT 10,
  featured boolean NOT NULL DEFAULT false,
  special_offer boolean NOT NULL DEFAULT false,
  is_customizable boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.products TO anon, authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Active products are publicly readable" ON public.products FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE INDEX products_category_idx ON public.products(category_id);

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$
LANGUAGE plpgsql SET search_path = public;
CREATE TRIGGER products_set_updated_at BEFORE UPDATE ON public.products
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE,
  customer_name text NOT NULL,
  phone text NOT NULL,
  email text,
  address text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  pincode text NOT NULL,
  notes text,
  subtotal numeric(10,2) NOT NULL,
  delivery_charge numeric(10,2) NOT NULL DEFAULT 0,
  total numeric(10,2) NOT NULL,
  payment_method text NOT NULL DEFAULT 'cod',
  payment_status text NOT NULL DEFAULT 'pending',
  order_status text NOT NULL DEFAULT 'pending',
  razorpay_order_id text,
  razorpay_payment_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  product_slug text,
  image_url text,
  unit_price numeric(10,2) NOT NULL,
  quantity int NOT NULL,
  line_total numeric(10,2) NOT NULL
);
GRANT ALL ON public.order_items TO service_role;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
CREATE INDEX order_items_order_idx ON public.order_items(order_id);

INSERT INTO public.categories (name, slug, tagline, description, sort_order) VALUES
  ('Rang Sakhi', 'rang-sakhi', 'Handmade & festive', 'Handmade aasan, decorative and festive products made with care.', 1),
  ('Goan Dresses', 'goan-dresses', 'Women''s fashion', 'Comfortable and elegant Goan dresses for everyday and festive wear.', 2),
  ('Blouse Stitching', 'blouse-stitching', 'Custom stitching', 'Simple, designer, embroidery and bridal blouse stitching made to your measurements.', 3);

INSERT INTO public.products (name, slug, category_id, description, price, compare_at_price, images, featured, special_offer, is_customizable)
SELECT 'Handmade Aasan Combo', 'handmade-aasan-combo', c.id,
  'Beautiful handmade decorative aasan combo suitable for festive occasions, traditional home decoration and पूजा/celebration setups. Made with care by Rang Sakhi.',
  299, 499, ARRAY['/images/handmade-aasan-combo.jpg'], true, true, false
FROM public.categories c WHERE c.slug = 'rang-sakhi';

INSERT INTO public.products (name, slug, category_id, description, price, images, featured, special_offer, is_customizable)
SELECT * FROM (
  SELECT 'Festive Decorative Aasan' AS name, 'festive-decorative-aasan' AS slug, c.id AS category_id,
    'A festive handmade decorative aasan that adds warmth to your celebration corner. Made with care by Rang Sakhi.' AS description,
    399::numeric AS price, ARRAY['/images/handmade-aasan-combo.jpg'] AS images, true AS featured, false AS special_offer, false AS is_customizable
  FROM public.categories c WHERE c.slug = 'rang-sakhi'
  UNION ALL
  SELECT 'Traditional Puja Aasan', 'traditional-puja-aasan', c.id,
    'Traditional handmade puja aasan for daily prayer and festive setups. Made with care by Rang Sakhi.',
    499, ARRAY['/images/handmade-aasan-combo.jpg'], false, false, false
  FROM public.categories c WHERE c.slug = 'rang-sakhi'
  UNION ALL
  SELECT 'Floral Goan Dress', 'floral-goan-dress', c.id,
    'Light and breezy floral Goan dress, comfortable for everyday wear.',
    799, ARRAY['/images/goan-dress.jpg'], true, false, false
  FROM public.categories c WHERE c.slug = 'goan-dresses'
  UNION ALL
  SELECT 'Traditional Printed Goan Dress', 'traditional-printed-goan-dress', c.id,
    'Traditional printed Goan dress with a classic silhouette and soft fabric.',
    899, ARRAY['/images/goan-dress.jpg'], false, false, false
  FROM public.categories c WHERE c.slug = 'goan-dresses'
  UNION ALL
  SELECT 'Premium Cotton Goan Dress', 'premium-cotton-goan-dress', c.id,
    'Premium cotton Goan dress, breathable and easy to care for.',
    999, ARRAY['/images/goan-dress.jpg'], true, false, false
  FROM public.categories c WHERE c.slug = 'goan-dresses'
  UNION ALL
  SELECT 'Festive Women''s Dress', 'festive-womens-dress', c.id,
    'Festive women''s dress with a rich finish, perfect for celebrations.',
    1199, ARRAY['/images/goan-dress.jpg'], false, false, false
  FROM public.categories c WHERE c.slug = 'goan-dresses'
  UNION ALL
  SELECT 'Simple Blouse Stitching', 'simple-blouse-stitching', c.id,
    'Neat and well-finished simple blouse stitching, tailored to your measurements.',
    399, ARRAY['/images/blouse-stitching.jpg'], true, false, true
  FROM public.categories c WHERE c.slug = 'blouse-stitching'
  UNION ALL
  SELECT 'Designer Blouse Stitching', 'designer-blouse-stitching', c.id,
    'Designer blouse stitching with your choice of neck, sleeve and back design.',
    599, ARRAY['/images/blouse-stitching.jpg'], false, false, true
  FROM public.categories c WHERE c.slug = 'blouse-stitching'
  UNION ALL
  SELECT 'Embroidery Blouse', 'embroidery-blouse', c.id,
    'Hand-finished embroidery blouse with detailed thread work.',
    799, ARRAY['/images/blouse-stitching.jpg'], true, false, true
  FROM public.categories c WHERE c.slug = 'blouse-stitching'
  UNION ALL
  SELECT 'Premium Bridal Blouse', 'premium-bridal-blouse', c.id,
    'Premium bridal blouse with rich detailing, stitched to your exact measurements.',
    1499, ARRAY['/images/blouse-stitching.jpg'], false, false, true
  FROM public.categories c WHERE c.slug = 'blouse-stitching'
) s;

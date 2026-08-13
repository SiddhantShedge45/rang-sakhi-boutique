-- roles
create type public.app_role as enum ('admin','customer');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "Users can read their own roles" on public.user_roles
for select to authenticated using (auth.uid() = user_id);
create policy "Admins can read all roles" on public.user_roles
for select to authenticated using (public.has_role(auth.uid(),'admin'));

-- profiles
create table public.profiles (
  id uuid primary key,
  full_name text not null default '',
  phone text not null default '',
  email text,
  address text not null default '',
  city text not null default '',
  state text not null default '',
  pincode text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create policy "Users can view own profile" on public.profiles
for select to authenticated using (auth.uid() = id);
create policy "Admins can view all profiles" on public.profiles
for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "Users can insert own profile" on public.profiles
for insert to authenticated with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles
for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.update_updated_at_column();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone, email)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'full_name',''),
          coalesce(new.raw_user_meta_data->>'phone',''),
          new.email)
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role) values (new.id,'customer')
  on conflict do nothing;
  return new;
end; $$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- settings
create table public.admin_settings (
  id boolean primary key default true,
  business_name text not null default 'Rang Sakhi',
  business_phone text not null default '+91 9136898151',
  whatsapp_number text not null default '919136898151',
  business_email text not null default '',
  instagram_url text not null default 'https://instagram.com/rang_sakhee',
  upi_id text not null default '',
  upi_qr_url text,
  delivery_charge numeric not null default 60,
  free_delivery_above numeric not null default 999,
  updated_at timestamptz not null default now(),
  constraint admin_settings_singleton check (id)
);
grant select on public.admin_settings to anon, authenticated;
grant all on public.admin_settings to service_role;
grant insert, update on public.admin_settings to authenticated;
alter table public.admin_settings enable row level security;

create policy "Settings are publicly readable" on public.admin_settings
for select to anon, authenticated using (true);
create policy "Admins can insert settings" on public.admin_settings
for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "Admins can update settings" on public.admin_settings
for update to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create trigger admin_settings_set_updated_at before update on public.admin_settings
for each row execute function public.update_updated_at_column();

insert into public.admin_settings (id) values (true);

-- orders extensions
alter table public.orders
  add column if not exists user_id uuid,
  add column if not exists upi_reference text,
  add column if not exists source text not null default 'web',
  add column if not exists updated_at timestamptz not null default now();

create index if not exists orders_user_id_idx on public.orders (user_id);

create trigger orders_set_updated_at before update on public.orders
for each row execute function public.update_updated_at_column();

grant select on public.orders to authenticated;
grant select, insert, update, delete on public.orders to authenticated;
grant select, insert, update, delete on public.order_items to authenticated;

create policy "Customers view own orders" on public.orders
for select to authenticated using (auth.uid() = user_id);
create policy "Admins view all orders" on public.orders
for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "Admins update orders" on public.orders
for update to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create policy "Customers view own order items" on public.order_items
for select to authenticated using (
  exists (select 1 from public.orders o where o.id = order_items.order_id and o.user_id = auth.uid())
);
create policy "Admins view all order items" on public.order_items
for select to authenticated using (public.has_role(auth.uid(),'admin'));

-- admin product management
grant select, insert, update, delete on public.products to authenticated;
grant select, insert, update, delete on public.categories to authenticated;

create policy "Admins read all products" on public.products
for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "Admins insert products" on public.products
for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "Admins update products" on public.products
for update to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "Admins delete products" on public.products
for delete to authenticated using (public.has_role(auth.uid(),'admin'));

-- payment transactions
create table public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  provider text not null,
  reference text,
  amount numeric not null,
  status text not null default 'pending',
  raw jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.payment_transactions to authenticated;
grant all on public.payment_transactions to service_role;
alter table public.payment_transactions enable row level security;

create policy "Admins view transactions" on public.payment_transactions
for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "Customers view own transactions" on public.payment_transactions
for select to authenticated using (
  exists (select 1 from public.orders o where o.id = payment_transactions.order_id and o.user_id = auth.uid())
);

create trigger payment_transactions_set_updated_at before update on public.payment_transactions
for each row execute function public.update_updated_at_column();
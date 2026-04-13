-- Using built-in gen_random_uuid() for UUID generation (requires no extension in Postgres 13+)


-- ─── RESTAURANTS ──────────────────────────────────────
create table restaurants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  phone text,
  gst_number text,
  logo_url text,
  currency text default 'INR',
  created_at timestamptz default now()
);

-- ─── PROFILES ─────────────────────────────────────────
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  restaurant_id uuid references restaurants(id),
  full_name text,
  role text check (role in ('owner','manager','waiter','kitchen')) default 'owner',
  avatar_url text,
  created_at timestamptz default now()
);

-- ─── TABLES ───────────────────────────────────────────
create table restaurant_tables (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid references restaurants(id) on delete cascade,
  table_number int not null,
  capacity int default 4,
  status text check (status in ('free','active','billed')) default 'free',
  section text default 'Main',
  created_at timestamptz default now()
);

-- ─── MENU CATEGORIES ──────────────────────────────────
create table menu_categories (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid references restaurants(id) on delete cascade,
  name text not null,
  display_order int default 0,
  icon text,
  created_at timestamptz default now()
);

-- ─── MENU ITEMS ───────────────────────────────────────
create table menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid references restaurants(id) on delete cascade,
  category_id uuid references menu_categories(id),
  name text not null,
  description text,
  price numeric(10,2) not null,
  tax_rate numeric(5,2) default 5.00,
  is_available boolean default true,
  is_veg boolean default true,
  image_url text,
  created_at timestamptz default now()
);

-- ─── ORDERS ───────────────────────────────────────────
create table orders (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid references restaurants(id) on delete cascade,
  table_id uuid references restaurant_tables(id),
  waiter_id uuid references profiles(id),
  status text check (status in ('pending','preparing','ready','served','billed','cancelled')) default 'pending',
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── ORDER ITEMS ──────────────────────────────────────
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  menu_item_id uuid references menu_items(id),
  quantity int not null default 1,
  unit_price numeric(10,2) not null,
  notes text,
  status text check (status in ('pending','preparing','ready','served')) default 'pending',
  created_at timestamptz default now()
);

-- ─── BILLS ────────────────────────────────────────────
create table bills (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid references restaurants(id) on delete cascade,
  order_id uuid references orders(id),
  table_id uuid references restaurant_tables(id),
  bill_number text,
  subtotal numeric(10,2) not null,
  tax_amount numeric(10,2) not null,
  discount_amount numeric(10,2) default 0,
  total numeric(10,2) not null,
  payment_method text check (payment_method in ('cash','upi','card','split')) default 'cash',
  customer_phone text,
  customer_name text,
  is_receipt_sent boolean default false,
  created_at timestamptz default now()
);

-- ─── INVENTORY ────────────────────────────────────────
create table inventory (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid references restaurants(id) on delete cascade,
  item_name text not null,
  quantity numeric(10,2) not null default 0,
  unit text default 'units',
  min_quantity numeric(10,2) default 0,
  cost_per_unit numeric(10,2),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── CUSTOMERS / CRM ──────────────────────────────────
create table customers (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid references restaurants(id) on delete cascade,
  phone text not null,
  name text,
  email text,
  total_visits int default 0,
  loyalty_points int default 0,
  total_spent numeric(12,2) default 0,
  last_visit timestamptz,
  created_at timestamptz default now()
);

-- ─── RLS POLICIES ─────────────────────────────────────
alter table restaurants enable row level security;
alter table profiles enable row level security;
alter table restaurant_tables enable row level security;
alter table menu_categories enable row level security;
alter table menu_items enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table bills enable row level security;
alter table inventory enable row level security;
alter table customers enable row level security;

-- Profiles: users see their own profile
create policy "profiles_own" on profiles for all using (auth.uid() = id);

-- Restaurant data: members of the restaurant can see it
create policy "restaurant_members" on restaurants for all
  using (id in (select restaurant_id from profiles where id = auth.uid()));

create policy "tables_restaurant" on restaurant_tables for all
  using (restaurant_id in (select restaurant_id from profiles where id = auth.uid()));

create policy "menu_cat_restaurant" on menu_categories for all
  using (restaurant_id in (select restaurant_id from profiles where id = auth.uid()));

create policy "menu_items_restaurant" on menu_items for all
  using (restaurant_id in (select restaurant_id from profiles where id = auth.uid()));

create policy "orders_restaurant" on orders for all
  using (restaurant_id in (select restaurant_id from profiles where id = auth.uid()));

create policy "order_items_restaurant" on order_items for all
  using (order_id in (select id from orders where restaurant_id in
    (select restaurant_id from profiles where id = auth.uid())));

create policy "bills_restaurant" on bills for all
  using (restaurant_id in (select restaurant_id from profiles where id = auth.uid()));

create policy "inventory_restaurant" on inventory for all
  using (restaurant_id in (select restaurant_id from profiles where id = auth.uid()));

create policy "customers_restaurant" on customers for all
  using (restaurant_id in (select restaurant_id from profiles where id = auth.uid()));

-- ─── TRIGGERS ─────────────────────────────────────────
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, full_name, role)
  values (new.id, new.raw_user_meta_data->>'full_name', 'owner');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger orders_updated_at before update on orders
  for each row execute procedure update_updated_at();

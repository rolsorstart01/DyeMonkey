-- Dye Monkey: orders, fulfilment and admin backend.
-- Run once in the Supabase SQL editor (or `supabase db push`).
--
-- Security model: every table has Row Level Security ON and NO policies for the
-- `anon` / `authenticated` roles, so the public Supabase API cannot read or write
-- anything. Only the Express server, using the service-role key (kept server side),
-- can touch this data. The admin panel talks to the Express server, never to Supabase.


-- ---------- Types ----------
do $$ begin
  create type dm_order_status as enum
    ('pending','paid','packed','shipped','delivered','cancelled','refunded','returned');
exception when duplicate_object then null; end $$;

do $$ begin
  create type dm_payment_status as enum
    ('created','paid','failed','partially_refunded','refunded');
exception when duplicate_object then null; end $$;

-- ---------- Customers ----------
create table if not exists dm_customers (
  id           uuid primary key default gen_random_uuid(),
  email        text not null unique,
  name         text,
  phone        text,
  address      text,
  city         text,
  state        text,
  pincode      text,
  tags         text[] not null default '{}',
  notes        text,
  marketing_opt_in boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ---------- Orders ----------
create sequence if not exists dm_order_number_seq start 1001;

create table if not exists dm_orders (
  id                  uuid primary key default gen_random_uuid(),
  order_number        text not null unique default ('DM-' || nextval('dm_order_number_seq')),
  customer_id         uuid references dm_customers(id) on delete set null,
  customer_name       text not null,
  customer_email      text not null,
  customer_phone      text,
  shipping_address    text not null,
  shipping_city       text,
  shipping_state      text,
  pincode             text,
  gift_note           text,
  subtotal            integer not null check (subtotal >= 0),      -- rupees
  discount            integer not null default 0 check (discount >= 0),
  shipping_fee        integer not null default 0 check (shipping_fee >= 0),
  total               integer not null check (total >= 0),
  refunded_amount     integer not null default 0 check (refunded_amount >= 0),
  coupon_code         text,
  status              dm_order_status not null default 'pending',
  payment_status      dm_payment_status not null default 'created',
  razorpay_order_id   text unique,
  razorpay_payment_id text,
  paid_at             timestamptz,
  courier             text,
  tracking_number     text,
  tracking_url        text,
  shiprocket_order_id text,
  shiprocket_shipment_id text,
  packed_at           timestamptz,
  shipped_at          timestamptz,
  delivered_at        timestamptz,
  cancelled_at        timestamptz,
  priority            boolean not null default false,
  tags                text[] not null default '{}',
  source              text not null default 'website',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index if not exists dm_orders_status_idx   on dm_orders (status, created_at desc);
create index if not exists dm_orders_created_idx  on dm_orders (created_at desc);
create index if not exists dm_orders_email_idx    on dm_orders (lower(customer_email));
create index if not exists dm_orders_customer_idx on dm_orders (customer_id);

create table if not exists dm_order_items (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references dm_orders(id) on delete cascade,
  product_id  text not null,
  name        text not null,
  description text,
  image       text,
  unit_price  integer not null check (unit_price >= 0),
  quantity    integer not null check (quantity between 1 and 10),
  line_total  integer not null check (line_total >= 0)
);
create index if not exists dm_order_items_order_idx   on dm_order_items (order_id);
create index if not exists dm_order_items_product_idx on dm_order_items (product_id);

-- Timeline: status changes, internal notes, emails sent, shipping updates.
create table if not exists dm_order_events (
  id          bigint generated always as identity primary key,
  order_id    uuid not null references dm_orders(id) on delete cascade,
  kind        text not null,            -- status | note | shipping | email | refund | payment | system
  from_status dm_order_status,
  to_status   dm_order_status,
  message     text,
  actor       text not null default 'system',
  created_at  timestamptz not null default now()
);
create index if not exists dm_order_events_order_idx on dm_order_events (order_id, created_at);

create table if not exists dm_refunds (
  id                 uuid primary key default gen_random_uuid(),
  order_id           uuid not null references dm_orders(id) on delete cascade,
  amount             integer not null check (amount > 0),
  reason             text,
  razorpay_refund_id text,
  status             text not null default 'processed',
  restock            boolean not null default false,
  actor              text not null default 'admin',
  created_at         timestamptz not null default now()
);
create index if not exists dm_refunds_order_idx on dm_refunds (order_id);

-- ---------- Inventory (overrides on top of src/data/products.js) ----------
-- A row only exists for products the admin has touched. Missing row = catalogue
-- defaults (catalogue price, unlimited stock, visible).
create table if not exists dm_inventory (
  product_id          text primary key,
  price_override      integer check (price_override is null or price_override >= 0),
  compare_at_price    integer check (compare_at_price is null or compare_at_price >= 0),
  stock               integer check (stock is null or stock >= 0),  -- null = untracked
  low_stock_threshold integer not null default 2 check (low_stock_threshold >= 0),
  hidden              boolean not null default false,
  featured            boolean not null default false,
  updated_at          timestamptz not null default now()
);

-- ---------- Coupons ----------
create table if not exists dm_coupons (
  code          text primary key check (code = upper(code)),
  description   text,
  kind          text not null check (kind in ('percent','flat')),
  value         integer not null check (value > 0),
  min_subtotal  integer not null default 0,
  max_discount  integer,
  free_shipping boolean not null default false,
  usage_limit   integer,
  used_count    integer not null default 0,
  starts_at     timestamptz,
  ends_at       timestamptz,
  active        boolean not null default true,
  created_at    timestamptz not null default now(),
  check (kind <> 'percent' or value <= 100)
);

-- ---------- Store settings (key/value) ----------
create table if not exists dm_settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);
insert into dm_settings (key, value) values
  ('store', jsonb_build_object(
     'business_name','Dye Monkey',
     'email','',
     'phone','',
     'address','',
     'gstin','',
     'invoice_prefix','INV-',
     'invoice_footer','Thank you for choosing hand-dyed. Every piece is one of a kind.')),
  ('shipping', jsonb_build_object(
     'flat_fee',0,
     'free_above',0,
     'default_courier','Delhivery',
     'pickup_location','Primary',
     'pickup_pincode','',
     'package_weight_kg',0.5,
     'package_length_cm',30,
     'package_breadth_cm',25,
     'package_height_cm',5)),
  ('notifications', jsonb_build_object(
     'email_on_paid',true,
     'email_on_shipped',true,
     'email_on_delivered',false))
on conflict (key) do nothing;

-- ---------- Audit log ----------
create table if not exists dm_audit_log (
  id         bigint generated always as identity primary key,
  actor      text not null,
  action     text not null,
  entity     text,
  entity_id  text,
  details    jsonb,
  ip         text,
  created_at timestamptz not null default now()
);
create index if not exists dm_audit_created_idx on dm_audit_log (created_at desc);

-- ---------- updated_at triggers ----------
create or replace function dm_touch_updated_at() returns trigger
language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists dm_orders_touch on dm_orders;
create trigger dm_orders_touch before update on dm_orders
  for each row execute function dm_touch_updated_at();
drop trigger if exists dm_customers_touch on dm_customers;
create trigger dm_customers_touch before update on dm_customers
  for each row execute function dm_touch_updated_at();
drop trigger if exists dm_inventory_touch on dm_inventory;
create trigger dm_inventory_touch before update on dm_inventory
  for each row execute function dm_touch_updated_at();

-- ---------- Mark an order paid (atomic, idempotent) ----------
-- Called by the server after it has verified Razorpay's signature (or from the
-- webhook). Decrements tracked stock, counts the coupon use and logs the event.
-- Returns the order row. Calling it twice for the same order does nothing new.
create or replace function dm_mark_order_paid(p_razorpay_order_id text, p_payment_id text)
returns dm_orders
language plpgsql security definer set search_path = public as $$
declare o dm_orders;
begin
  select * into o from dm_orders where razorpay_order_id = p_razorpay_order_id for update;
  if not found then raise exception 'order % not found', p_razorpay_order_id; end if;
  if o.payment_status <> 'created' and o.payment_status <> 'failed' then
    return o;  -- already processed
  end if;

  update dm_orders
     set status = 'paid', payment_status = 'paid',
         razorpay_payment_id = p_payment_id, paid_at = now()
   where id = o.id
  returning * into o;

  -- stock: only for tracked products; never below zero
  update dm_inventory inv
     set stock = greatest(0, inv.stock - it.qty)
    from (select product_id, sum(quantity) qty from dm_order_items
           where order_id = o.id group by product_id) it
   where inv.product_id = it.product_id and inv.stock is not null;

  if o.coupon_code is not null then
    update dm_coupons set used_count = used_count + 1 where code = o.coupon_code;
  end if;

  insert into dm_order_events (order_id, kind, from_status, to_status, message, actor)
  values (o.id, 'payment', 'pending', 'paid', 'Payment ' || p_payment_id || ' captured', 'razorpay');
  return o;
end $$;

-- ---------- Restock items of an order (used on cancel / refund with restock) ----------
create or replace function dm_restock_order(p_order_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update dm_inventory inv
     set stock = inv.stock + it.qty
    from (select product_id, sum(quantity) qty from dm_order_items
           where order_id = p_order_id group by product_id) it
   where inv.product_id = it.product_id and inv.stock is not null;
end $$;

-- ---------- Reporting views ----------
create or replace view dm_customer_stats with (security_invoker = on) as
select c.*,
       count(o.id) filter (where o.payment_status <> 'created' and o.payment_status <> 'failed') as orders_count,
       coalesce(sum(o.total - o.refunded_amount) filter (where o.payment_status <> 'created' and o.payment_status <> 'failed'),0) as lifetime_value,
       max(o.created_at) as last_order_at
  from dm_customers c
  left join dm_orders o on o.customer_id = c.id
 group by c.id;

-- ---------- Lock everything down ----------
alter table dm_customers   enable row level security;
alter table dm_orders      enable row level security;
alter table dm_order_items enable row level security;
alter table dm_order_events enable row level security;
alter table dm_refunds     enable row level security;
alter table dm_inventory   enable row level security;
alter table dm_coupons     enable row level security;
alter table dm_settings    enable row level security;
alter table dm_audit_log   enable row level security;

revoke all on dm_customers, dm_orders, dm_order_items, dm_order_events, dm_refunds,
              dm_inventory, dm_coupons, dm_settings, dm_audit_log, dm_customer_stats
  from anon, authenticated;
revoke execute on function dm_mark_order_paid(text, text) from public, anon, authenticated;
revoke execute on function dm_restock_order(uuid)        from public, anon, authenticated;
grant  execute on function dm_mark_order_paid(text, text) to service_role;
grant  execute on function dm_restock_order(uuid)        to service_role;

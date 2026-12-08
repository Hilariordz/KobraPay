begin;

-- Older orders have no verified owner.
alter table public.orders
  add column owner_id uuid references auth.users(id);

create index orders_owner_created_at_idx
  on public.orders (owner_id, created_at desc);

-- Orders are written through the server. Each signed-in user may read their own.
alter table public.orders enable row level security;
revoke all privileges on table public.orders from public, anon, authenticated;
grant select on table public.orders to authenticated;

create policy orders_owner_read_limit on public.orders
  as restrictive for select to authenticated
  using (owner_id = (select auth.uid()));

create policy orders_owner_read on public.orders
  for select to authenticated
  using (owner_id = (select auth.uid()));

commit;

begin;

create function public.limit_order_creation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.owner_id is null then
    return new;
  end if;

  -- Serialize this merchant's inserts before reading the rolling window.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.owner_id::text, 0));
  if exists (
    select 1 from public.orders
    where owner_id = new.owner_id
      and created_at > statement_timestamp() - interval '1 minute'
    limit 1 offset 19
  ) then
    raise exception using errcode = 'PT429', message = 'Order creation rate limit reached';
  end if;
  return new;
end;
$$;

create trigger orders_limit_creation
before insert on public.orders
for each row execute function public.limit_order_creation();

commit;

begin;

alter table public.orders add column pey_transaction_id text;
create unique index orders_pey_transaction_id_key
  on public.orders (pey_transaction_id)
  where pey_transaction_id is not null;

commit;

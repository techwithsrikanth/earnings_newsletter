alter table subscribers
  add column if not exists wants_company_alerts boolean not null default true,
  add column if not exists wants_daily_digest boolean not null default false,
  add column if not exists digest_limit integer not null default 5;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'subscribers_digest_limit_range'
  ) then
    alter table subscribers
      add constraint subscribers_digest_limit_range
      check (digest_limit between 1 and 15);
  end if;
end $$;

create table if not exists daily_digest_runs (
  id uuid primary key default gen_random_uuid(),
  digest_date date not null unique,
  status text not null check (status in ('skipped', 'sent', 'failed')),
  item_count integer not null default 0,
  recipient_count integer not null default 0,
  last_error text,
  created_at timestamptz not null default now()
);

create index if not exists subscribers_daily_digest_idx on subscribers (wants_daily_digest);

alter table daily_digest_runs enable row level security;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'daily_digest_runs'
      and policyname = 'Service role can manage daily digest runs'
  ) then
    create policy "Service role can manage daily digest runs"
      on daily_digest_runs for all
      using (auth.role() = 'service_role')
      with check (auth.role() = 'service_role');
  end if;
end $$;

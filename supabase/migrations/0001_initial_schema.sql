create extension if not exists "pgcrypto";

create table if not exists subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  companies_followed text[] not null default '{}',
  wants_company_alerts boolean not null default true,
  wants_daily_digest boolean not null default false,
  digest_limit integer not null default 5 check (digest_limit between 1 and 15),
  created_at timestamptz not null default now()
);

create table if not exists emails_sent (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  quarter text not null,
  timestamp timestamptz not null default now(),
  email_html text not null,
  summary_json jsonb not null,
  unique (company, quarter)
);

create table if not exists raw_documents (
  id uuid primary key default gen_random_uuid(),
  company_id text not null,
  quarter text not null,
  kind text not null,
  url text not null,
  title text not null,
  text text not null,
  content_type text,
  fetched_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists pipeline_runs (
  id uuid primary key default gen_random_uuid(),
  company_id text not null,
  quarter text,
  status text not null check (status in ('queued', 'processing', 'sent', 'skipped', 'failed')),
  message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists subscription_report_jobs (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  company_ids text[] not null default '{}',
  status text not null check (status in ('queued', 'processing', 'sent', 'failed')),
  attempts integer not null default 0,
  run_after timestamptz not null default now(),
  last_error text,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists daily_digest_runs (
  id uuid primary key default gen_random_uuid(),
  digest_date date not null unique,
  status text not null check (status in ('skipped', 'sent', 'failed')),
  item_count integer not null default 0,
  recipient_count integer not null default 0,
  last_error text,
  created_at timestamptz not null default now()
);

create index if not exists subscribers_companies_followed_idx on subscribers using gin (companies_followed);
create index if not exists emails_sent_timestamp_idx on emails_sent (timestamp desc);
create index if not exists raw_documents_company_quarter_idx on raw_documents (company_id, quarter);
create index if not exists pipeline_runs_updated_at_idx on pipeline_runs (updated_at desc);
create index if not exists subscription_report_jobs_status_idx on subscription_report_jobs (status, run_after);
create index if not exists subscribers_daily_digest_idx on subscribers (wants_daily_digest);

alter table subscribers enable row level security;
alter table emails_sent enable row level security;
alter table raw_documents enable row level security;
alter table pipeline_runs enable row level security;
alter table subscription_report_jobs enable row level security;
alter table daily_digest_runs enable row level security;

create policy "Subscribers can insert their own email"
  on subscribers for insert
  with check (true);

create policy "Service role can manage subscribers"
  on subscribers for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

create policy "Service role can manage emails"
  on emails_sent for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

create policy "Service role can manage raw documents"
  on raw_documents for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

create policy "Service role can manage pipeline runs"
  on pipeline_runs for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

create policy "Service role can manage subscription report jobs"
  on subscription_report_jobs for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

create policy "Service role can manage daily digest runs"
  on daily_digest_runs for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

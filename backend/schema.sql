create table assets (
  id uuid primary key default gen_random_uuid(),
  symbol text not null unique,
  name text not null,
  asset_type text not null check (asset_type in ('stock', 'mf', 'etf')),
  exchange text check (exchange in ('NSE', 'BSE', 'NASDAQ', 'NYSE', 'OTHER')),
  category text,
  sub_category text,
  amc text,
  currency text not null default 'INR',
  isin text,
  yahoo_symbol text,
  amfi_scheme_code text
);

create table portfolios (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('groww', 'indmoney')),
  imported_at timestamptz default now()
);

create table holdings (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references portfolios(id) on delete cascade,
  asset_id uuid not null references assets(id),
  quantity numeric not null,
  avg_cost numeric not null,
  current_price numeric,
  current_value numeric,
  gain_loss numeric,
  unique(portfolio_id, asset_id)
);

create table transactions (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references portfolios(id) on delete cascade,
  asset_id uuid not null references assets(id),
  type text not null check (type in ('buy', 'sell')),
  quantity numeric not null,
  price numeric not null,
  date date not null
);

create table portfolio_summary (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null unique references portfolios(id) on delete cascade,
  total_invested numeric not null,
  total_current_value numeric not null,
  xirr numeric,
  computed_at timestamptz default now()
);

create table ai_insights (
  id uuid primary key default gen_random_uuid(),
  prompt_hash text not null unique,
  response text not null,
  created_at timestamptz default now()
);

create table price_quotes (
  id uuid primary key default gen_random_uuid(),
  asset_id uuid not null unique references assets(id) on delete cascade,
  price numeric not null,
  prev_close numeric,
  day_change_pct numeric,
  source text,
  as_of timestamptz default now()
);

create table recommendations (
  id uuid primary key default gen_random_uuid(),
  asset_id uuid not null references assets(id) on delete cascade,
  action text not null check (action in ('buy', 'sell', 'hold')),
  rationale text not null,
  confidence numeric,
  created_at timestamptz default now()
);

create index on holdings(portfolio_id);
create index on holdings(asset_id);
create index on transactions(portfolio_id);
create index on ai_insights(prompt_hash);
create index on price_quotes(asset_id);
create index on recommendations(asset_id);

-- Migration for existing databases (run if tables already created):
-- alter table assets add column if not exists isin text;
-- alter table assets add column if not exists yahoo_symbol text;
-- alter table assets add column if not exists amfi_scheme_code text;

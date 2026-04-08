-- Documents table — run this in Supabase SQL editor
create table if not exists public.documents (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  file_path   text not null,
  file_size   bigint,
  doc_type    text,
  language    text,
  pages       int default 1,
  confidence  float,
  fraud_flag  boolean default false,
  fields      jsonb,
  images      int default 0,
  tables      int default 0,
  created_at  timestamptz default now()
);

-- RLS
alter table public.documents enable row level security;

create policy "Users can view own documents"
  on public.documents for select
  using (auth.uid() = user_id);

create policy "Users can insert own documents"
  on public.documents for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own documents"
  on public.documents for delete
  using (auth.uid() = user_id);

-- Index for fast user queries
create index documents_user_id_idx on public.documents(user_id);
create index documents_created_at_idx on public.documents(created_at desc);

-- Rich case format (firm interview packs with questions, exhibits, context)
alter table public.cases
  add column if not exists industry text,
  add column if not exists secondary_type text,
  add column if not exists format text,
  add column if not exists source_url text,
  add column if not exists case_data jsonb default '{}'::jsonb;

create index if not exists idx_cases_firm on public.cases (firm);
create index if not exists idx_cases_type on public.cases (type);
create index if not exists idx_cases_format on public.cases (format);

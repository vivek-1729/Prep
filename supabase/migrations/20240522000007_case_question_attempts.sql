-- Per-device question practice progress (no login required).
create table if not exists public.case_question_attempts (
  device_id text not null,
  case_id text not null references public.cases (id) on delete cascade,
  question_number smallint not null check (question_number > 0),
  last_mode text not null check (last_mode in ('submit', 'ask', 'hint')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (device_id, case_id, question_number)
);

create index if not exists idx_case_question_attempts_device_updated
  on public.case_question_attempts (device_id, updated_at desc);

alter table public.case_question_attempts enable row level security;

create policy "case_question_attempts_anon_select"
  on public.case_question_attempts for select to anon using (true);

create policy "case_question_attempts_anon_insert"
  on public.case_question_attempts for insert to anon with check (true);

create policy "case_question_attempts_anon_update"
  on public.case_question_attempts for update to anon using (true) with check (true);

create policy "case_question_attempts_auth_select"
  on public.case_question_attempts for select to authenticated using (true);

create policy "case_question_attempts_auth_insert"
  on public.case_question_attempts for insert to authenticated with check (true);

create policy "case_question_attempts_auth_update"
  on public.case_question_attempts for update to authenticated using (true) with check (true);

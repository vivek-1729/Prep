alter table public.cases enable row level security;
alter table public.market_sizing_questions enable row level security;
alter table public.framework_builder_prompts enable row level security;
alter table public.case_math_problems enable row level security;
alter table public.brainstorming_questions enable row level security;
alter table public.written_cases enable row level security;
alter table public.case_sessions enable row level security;
alter table public.fit_responses enable row level security;
alter table public.math_scores enable row level security;
alter table public.frameworks_progress enable row level security;
alter table public.practice_sessions enable row level security;

-- Content: readable by any authenticated user
create policy "content_read_cases" on public.cases for select to authenticated using (true);
create policy "content_read_market_sizing" on public.market_sizing_questions for select to authenticated using (true);
create policy "content_read_framework_builder" on public.framework_builder_prompts for select to authenticated using (true);
create policy "content_read_case_math" on public.case_math_problems for select to authenticated using (true);
create policy "content_read_brainstorming" on public.brainstorming_questions for select to authenticated using (true);
create policy "content_read_written_cases" on public.written_cases for select to authenticated using (true);

-- User tables: own rows only
create policy "case_sessions_select" on public.case_sessions for select to authenticated using (auth.uid() = user_id);
create policy "case_sessions_insert" on public.case_sessions for insert to authenticated with check (auth.uid() = user_id);
create policy "case_sessions_update" on public.case_sessions for update to authenticated using (auth.uid() = user_id);

create policy "fit_responses_select" on public.fit_responses for select to authenticated using (auth.uid() = user_id);
create policy "fit_responses_insert" on public.fit_responses for insert to authenticated with check (auth.uid() = user_id);

create policy "math_scores_select" on public.math_scores for select to authenticated using (auth.uid() = user_id);
create policy "math_scores_insert" on public.math_scores for insert to authenticated with check (auth.uid() = user_id);

create policy "frameworks_progress_select" on public.frameworks_progress for select to authenticated using (auth.uid() = user_id);
create policy "frameworks_progress_insert" on public.frameworks_progress for insert to authenticated with check (auth.uid() = user_id);
create policy "frameworks_progress_update" on public.frameworks_progress for update to authenticated using (auth.uid() = user_id);

create policy "practice_sessions_select" on public.practice_sessions for select to authenticated using (auth.uid() = user_id);
create policy "practice_sessions_insert" on public.practice_sessions for insert to authenticated with check (auth.uid() = user_id);

-- Open read access for content banks via anon key (no login required).
-- User progress tables remain authenticated-only; app skips writes without a session.

create policy "content_read_cases_anon"
  on public.cases for select to anon using (true);

create policy "content_read_market_sizing_anon"
  on public.market_sizing_questions for select to anon using (true);

create policy "content_read_framework_builder_anon"
  on public.framework_builder_prompts for select to anon using (true);

create policy "content_read_case_math_anon"
  on public.case_math_problems for select to anon using (true);

create policy "content_read_brainstorming_anon"
  on public.brainstorming_questions for select to anon using (true);

create policy "content_read_written_cases_anon"
  on public.written_cases for select to anon using (true);

create policy "content_read_theory_quiz_anon"
  on public.theory_quiz_questions for select to anon using (active = true);

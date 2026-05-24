alter table public.theory_quiz_questions enable row level security;
alter table public.framework_quiz_attempts enable row level security;

create policy "content_read_theory_quiz"
  on public.theory_quiz_questions for select to authenticated using (active = true);

create policy "framework_quiz_attempts_select"
  on public.framework_quiz_attempts for select to authenticated using (auth.uid() = user_id);

create policy "framework_quiz_attempts_insert"
  on public.framework_quiz_attempts for insert to authenticated with check (auth.uid() = user_id);

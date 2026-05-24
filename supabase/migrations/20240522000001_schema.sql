-- Content banks (shared, seeded from content/*.json)
create table if not exists public.cases (
  id text primary key,
  title text not null,
  firm text,
  source text,
  type text,
  difficulty smallint check (difficulty between 1 and 3),
  opening_prompt text,
  exhibits jsonb default '[]'::jsonb,
  framework_hint text,
  sample_answer text
);

create table if not exists public.market_sizing_questions (
  id text primary key,
  question text not null,
  approach text,
  key_anchoring_facts text
);

create table if not exists public.framework_builder_prompts (
  id text primary key,
  source text,
  industry text,
  type text,
  opening_prompt text not null
);

create table if not exists public.case_math_problems (
  id text primary key,
  type text,
  prompt text not null,
  given_data text,
  correct_answer text,
  worked_solution text
);

create table if not exists public.brainstorming_questions (
  id text primary key,
  question text not null,
  industry text,
  suggested_buckets text
);

create table if not exists public.written_cases (
  id text primary key,
  title text not null,
  source text,
  exhibit_text text,
  questions jsonb default '[]'::jsonb,
  sample_answer text
);

-- User progress
create table if not exists public.case_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  mode text not null,
  case_id text references public.cases (id) on delete set null,
  transcript jsonb default '[]'::jsonb,
  feedback text,
  duration_seconds integer
);

create table if not exists public.fit_responses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  firm text not null,
  question text not null,
  response_text text not null,
  ai_feedback text,
  created_at timestamptz not null default now()
);

create table if not exists public.math_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  problem_type text,
  correct boolean not null,
  time_taken_seconds integer
);

create table if not exists public.frameworks_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  framework_id text not null,
  marked_learned boolean not null default false,
  last_visited_at timestamptz,
  primary key (user_id, framework_id)
);

create table if not exists public.practice_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise_type text not null,
  source_id text,
  prompt_used text,
  response_text text,
  ai_feedback text,
  created_at timestamptz not null default now()
);

create index if not exists idx_case_sessions_user on public.case_sessions (user_id, created_at desc);
create index if not exists idx_math_scores_user on public.math_scores (user_id, created_at desc);
create index if not exists idx_fit_responses_user on public.fit_responses (user_id, created_at desc);
create index if not exists idx_practice_sessions_user on public.practice_sessions (user_id, created_at desc);

# Case Prep

MBB consulting interview prep — personal, gated workspace.

## Case content (modular)

Add `content/your-firm-cases.json` (same shape as `mckinsey-cases.json`). Run:

```bash
npm run cases:validate   # 8 cases from mckinsey + bain-bcg packs
npm run seed             # after Supabase migration 003
```

## Structure

```
content/                 # JSON shells — fill over time
  lib/                   # normalize-case.js, load-cases.js
  *-cases.json           # firm case packs (auto-discovered)
supabase/
  migrations/            # Schema + RLS
  functions/ai-proxy/    # Streaming OpenAI (auth required)
scripts/seed-content.mjs # Load content/*.json into Supabase
web/                     # Vite + React → deploy to Vercel (root: web)
```

## Phase 2 setup

### 1. Create Supabase project

1. [supabase.com](https://supabase.com) → New project
2. **Authentication → Providers → Email**: enable Email, disable confirm email (magic link only) if you want instant login
3. **Authentication → URL configuration**: add `http://localhost:5173` and your Vercel URL to redirect allow list

### 2. Run migrations

With [Supabase CLI](https://supabase.com/docs/guides/cli):

```bash
supabase link --project-ref YOUR_REF
supabase db push
```

Or paste `supabase/migrations/*.sql` into the SQL editor in order.

### 3. Deploy `ai-proxy` edge function

```bash
supabase secrets set OPENAI_API_KEY=sk-...
supabase secrets set OPENAI_MODEL=gpt-4o-mini
supabase secrets set ALLOWED_EMAIL=you@example.com
supabase functions deploy ai-proxy
```

`SUPABASE_URL` and `SUPABASE_ANON_KEY` are injected automatically for edge functions.

### 4. Seed content banks

```bash
cp web/.env.example web/.env.local   # fill Supabase + allowed email
# Or put OPENAI_API_KEY + Supabase keys in repo root .env.local (scripts load both)
export SUPABASE_URL=...
export SUPABASE_SERVICE_ROLE_KEY=...
npm run seed
npm run quiz:generate   # 10 questions × 22 theory modules → DB + content/generated/
```

### 5. Configure the web app

`web/.env.local`:

```
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_ALLOWED_EMAIL=you@example.com
VITE_CASE_GOAL=25
```

### 6. Run locally

```bash
cd web && npm install && npm run dev
```

Sign in with the magic link at `VITE_ALLOWED_EMAIL`. AI calls go to `ai-proxy` (not the browser).

Without Supabase, `npm run dev` still works: theory + quizzes from generated snapshots; coach uses `/api/chat` with `OPENAI_API_KEY` in `.env.local`.

**Talk mode** (Practice → toggle): requires `DEEPGRAM_API_KEY` in repo root `.env` / `.env.local` or `web/.env.local`. Uses `/api/voice/stt` and `/api/voice/tts` (VAD in browser, keys server-side).

### 7. Deploy Vercel

- **Root directory:** `web`
- **Env vars:** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_ALLOWED_EMAIL`, `VITE_CASE_GOAL`
- Optional on Vercel if not using Supabase ai-proxy: `OPENAI_API_KEY` for `/api/chat`

## What Phase 2 adds

- Magic link auth (single allowed email)
- All progress saved: math, practice, fit, cases, theory visits / learned
- Progress popover in nav (cases, frameworks, math sparkline, fit counts)
- Case counter pill wired to distinct completed cases
- Content banks in Supabase (with local JSON fallback)
- `ai-proxy` — OpenAI key only on Supabase
- Framework quizzes — generated via `npm run quiz:generate` (OpenAI) → `theory_quiz_questions` table

## Scripts

| Command | Description |
|---------|-------------|
| `cd web && npm run dev` | Frontend |
| `npm run seed` | Seed content tables (service role) |
| `supabase functions deploy ai-proxy` | Deploy AI proxy |

## Phases

| Phase | Status |
|-------|--------|
| 1 | UI shell, design, local content |
| 2 | Supabase auth + persistence + ai-proxy |
| 3 | Content fill, PEI drill, written case |
| 4 | Voice (Deepgram) — talk mode in Free Case + practice drills |

The original prototype is `consulting-prep.jsx` (superseded).

# Content shell

## Case files (modular)

Drop firm case packs as `*-cases.json` (array of case objects). The loader merges all sources listed in `cases.sources.json`.

**Current sources:**
- `mckinsey-cases.json` — McKinsey official (interviewer-led)
- `bain-bcg-cases.json` — Bain + BCG official (candidate-led)
- `cases.json` — optional legacy/simple entries

**Validate locally:**
```bash
npm run cases:validate
```

**Case object format** (see `content/lib/normalize-case.js`):

| Field | Required | Notes |
|-------|----------|-------|
| `id` | yes | Unique slug, e.g. `mckinsey-beautify` |
| `title` | yes | Display name |
| `firm` | yes | McKinsey, Bain, BCG, … |
| `opening_prompt` | yes | What interviewer reads first |
| `format` | recommended | `interviewer_led` or `candidate_led` |
| `type` | recommended | profitability, market_entry, … |
| `difficulty` | recommended | 1–3 |
| `questions` | recommended | Array of structured questions |
| `key_context` | optional | Bullets revealed gradually |
| `exhibit_url` | per question | Auto-indexed as exhibits |
| `source_url` | optional | Link to official case page |

Adding a new firm: create `deloitte-cases.json` with the same shape — no code changes.

## Theory modules

One JSON per module in `content/theory/` (auto-loaded by the app).

- **Full content:** `profitability.json` (`placeholder: false`)
- **Outline shells:** all other modules — trees, lists, steps, compare blocks (`placeholder: true`)
- Regenerate shells: `npm run theory:shells`

| Section | Module ids |
|---------|------------|
| Core Frameworks (12) | profitability, market-sizing, market-entry, ma, pricing, growth, competitive, operations, porter, three-cs, four-ps, new-product |
| Case Meta-Skills (5) | opening, communication, curveballs, synthesis, interviewer-led |
| Firm Formats (5) | mckinsey-style, bcg-style, bain-style, written-cases, online-assessments |

## Practice manifest

`content/practice/manifest.js` — sectioned landing copy (Core Drills / Structured / Simulation).

## Other banks

| Path | Target count |
|------|----------------|
| `theory/*.json` | 22 modules |
| `fit/*.json` | 64 questions |
| `market_sizing.json` | 50–75 |
| `framework_builder.json` | 50–100 |
| `case_math.json` | varies |
| `brainstorming.json` | 40–50 |
| `written_cases.json` | 5–8 |

Seed Supabase: `npm run seed` (requires service role key).

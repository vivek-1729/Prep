/** Practice modules — shell copy; wire behavior in web/src/features/practice */

export const PRACTICE_SECTIONS = [
  {
    id: 'drills',
    title: 'Core Drills',
    subtitle: 'Build speed and accuracy before full cases.',
    items: [
      {
        id: 'math',
        icon: '◆',
        title: 'Mental Math Drills',
        desc: 'Percentages, large multiplication, CAGR, break-even — timed per question.',
        shell: {
          overview:
            'MBB cases expect you to do arithmetic out loud without a calculator. This module randomizes the problem types you see mid-case.',
          howItWorks: [
            'Random problem each round (%, change, multiply, divide, CAGR, break-even)',
            'Elapsed timer per question — not a countdown',
            'Instant check with tolerance on CAGR estimates',
            'Scores saved when Supabase is connected',
          ],
          tips: [
            'Round aggressively, then adjust — interviewers care about structure more than the third decimal',
            'Verbalize units (“million cups per year”) as you calculate',
            'Sanity-check: does the answer pass a reasonableness test?',
          ],
          relatedTheory: [],
        },
      },
    ],
  },
  {
    id: 'structured',
    title: 'Structured Exercises',
    subtitle: 'AI feedback on structure, assumptions, and communication.',
    items: [
      {
        id: 'market-sizing',
        icon: '◇',
        title: 'Market Sizing',
        desc: 'Top-down and bottom-up estimates with coach feedback.',
        shell: {
          overview:
            'Practice guesstimates the way firms test them: clear segments, stated assumptions, transparent math, and a defensible range.',
          howItWorks: [
            'Random prompt from the content bank (or local JSON)',
            'Write your full estimate in the response box',
            'Streaming feedback on segmentation, anchors, math, and how you communicated it',
          ],
          tips: [
            'Start with “I’ll estimate X by breaking the market into…”',
            'Anchor on one or two facts you’re confident about',
            'End with a range and what would change your answer',
          ],
          relatedTheory: ['market-sizing'],
        },
      },
      {
        id: 'framework',
        icon: '◈',
        title: 'Framework Builder',
        desc: 'Structure a cold case opening under time pressure.',
        shell: {
          overview:
            'You get a case prompt — you deliver an opening: hypothesis, MECE buckets, and how you’d test the problem.',
          howItWorks: [
            'Random opening paragraph from MBA casebooks / seed bank',
            'Draft your structure before looking up “right” answers',
            'AI evaluates MECE-ness, relevance, hypothesis orientation, and clarity',
          ],
          tips: [
            'Lead with the problem you’re solving, not the framework name',
            '3–4 buckets max for an opening; depth comes later',
            'State what data you’d ask for first',
          ],
          relatedTheory: ['opening', 'profitability', 'market-entry'],
        },
      },
      {
        id: 'case-math',
        icon: '▣',
        title: 'Case Math',
        desc: 'Break-even, payback, share, ROI — show your work.',
        shell: {
          overview:
            'Case math is rarely hard arithmetic — it’s setting up the right equation and talking through it cleanly.',
          howItWorks: [
            'Problem with given data from the case-math bank',
            'Show step-by-step work in the text area',
            'Feedback on accuracy, setup, and communication of the math',
          ],
          tips: [
            'Say the formula before plugging numbers',
            'Label units on every line',
            'Sense-check: order of magnitude right?',
          ],
          relatedTheory: ['profitability', 'pricing'],
        },
      },
      {
        id: 'brainstorming',
        icon: '◎',
        title: 'Brainstorming',
        desc: 'MECE buckets and ideas for open-ended prompts.',
        shell: {
          overview:
            'Brainstorming cases test whether you can generate a complete, structured set of ideas — then prioritize.',
          howItWorks: [
            'Open-ended prompt (growth levers, risks, synergies, etc.)',
            'List buckets and ideas in MECE form',
            'Feedback on structure, creativity, coverage, and prioritization',
          ],
          tips: [
            'Spend 30 seconds silent structuring before listing ideas',
            'Aim for 3–5 buckets with 2–3 ideas each',
            'Close with “I’d prioritize X because…”',
          ],
          relatedTheory: ['growth', 'competitive'],
        },
      },
    ],
  },
  {
    id: 'simulation',
    title: 'Case Simulation',
    subtitle: 'End-to-end practice with official firm cases.',
    items: [
      {
        id: 'full-case',
        icon: '◉',
        title: 'Full Case Prep',
        desc: 'Guided, free practice, and library of firm cases.',
        shell: {
          overview:
            'Run full cases from McKinsey, Bain, and BCG packs — interviewer-led or candidate-led — with structured question banks and exhibits.',
          howItWorks: [
            'Case Library: filter by firm and type, preview questions and exhibits',
            'Guided: coach walks clarifying → structure → analysis → synthesis',
            'Free: AI interviewer stays in character; debrief at the end',
            'Sessions saved with transcript when connected to Supabase',
          ],
          tips: [
            'Read format badge: McKinsey interviewer-led vs Bain/BCG candidate-led',
            'Ask for data before assuming — especially on official cases',
            'Use “End & save” to log the session',
          ],
          relatedTheory: ['opening', 'synthesis', 'mckinsey-style', 'bcg-style', 'bain-style'],
        },
      },
      {
        id: 'written-case',
        icon: '▤',
        title: 'Written Case',
        desc: 'BCG/Bain written format — timed essay (Phase 3).',
        shell: {
          overview:
            'Written cases test synthesis under time: read exhibits, structure a memo-style answer, defend with data.',
          howItWorks: [
            '20-minute countdown after “Begin”',
            'Exhibit text + structured questions',
            'AI grades structure, data use, MECE-ness, and recommendation quality',
          ],
          tips: [
            'First 5 minutes: read exhibits and outline answer',
            'Executive summary upfront in the response',
            'Reference exhibit numbers when citing data',
          ],
          relatedTheory: ['written-cases', 'synthesis'],
          phase: 3,
        },
      },
    ],
  },
];

export const PRACTICE_ITEMS = PRACTICE_SECTIONS.flatMap((s) => s.items);

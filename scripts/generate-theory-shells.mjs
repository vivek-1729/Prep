#!/usr/bin/env node
/** Writes content/theory/*.json outline shells. Run: node scripts/generate-theory-shells.mjs */
import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'content', 'theory');

const shells = {
  'market-sizing': {
    section: 'core',
    tag: 'Core Framework',
    title: 'Market Sizing',
    subtitle: 'Estimate markets top-down or bottom-up — structure beats precision.',
    blocks: [
      {
        type: 'list',
        title: 'Two approaches',
        items: [
          'Top-down: start from a large known number (population, GDP) and narrow with adoption rates',
          'Bottom-up: build from units (stores × sales per store × price) and aggregate',
          'Hybrid: sanity-check one approach against the other',
        ],
      },
      {
        type: 'list',
        title: 'Segmentation',
        items: [
          'Split by customer type, geography, product tier, or channel',
          'Each segment gets its own assumptions — avoid one blended average',
          'State what you are sizing (revenue vs units vs transactions)',
        ],
      },
      {
        type: 'steps',
        title: 'Recommended flow',
        steps: [
          'Clarify scope (geography, time period, definition of market)',
          'Choose top-down or bottom-up and explain why',
          'Build 2–4 segments with explicit assumptions',
          'Multiply through with verbal math',
          'Sanity-check against a comparable or benchmark',
          'Give a range and key sensitivities',
        ],
      },
      {
        type: 'prose',
        title: 'Pro tip',
        body: 'Interviewers reward clear assumptions and communication. A 30% “wrong” answer with clean logic often beats a precise number with a black box.',
      },
    ],
  },
  'market-entry': {
    section: 'core',
    tag: 'Core Framework',
    title: 'Market Entry',
    subtitle: 'Decide whether, how, and when to enter a new market.',
    blocks: [
      {
        type: 'tree',
        title: 'Entry decision tree',
        nodes: [
          { label: 'Market attractiveness', sub: 'Size, growth, profitability, regulation', accent: 'gold' },
          { label: 'Competitive intensity', sub: 'Incumbents, barriers, likely retaliation', accent: 'accent' },
          { label: 'Company capability', sub: 'Assets, brand, distribution, cost position', accent: 'accent' },
          { label: 'Entry mode', sub: 'Build · Buy · Partner', accent: 'gold' },
        ],
      },
      {
        type: 'list',
        title: 'Entry modes',
        items: [
          'Build: greenfield — control and capex, slower time to scale',
          'Buy: acquisition — speed, integration risk, price',
          'Partner: JV / licensing — lower risk, shared economics and control',
        ],
      },
      {
        type: 'prose',
        title: 'Pro tip',
        body: 'Separate “Is the market attractive?” from “Can we win?” — a great market with no right to win is still a no-go.',
      },
    ],
  },
  ma: {
    section: 'core',
    tag: 'Core Framework',
    title: 'M&A / Due Diligence',
    subtitle: 'Evaluate acquisitions from strategic logic through integration risk.',
    blocks: [
      {
        type: 'list',
        title: 'Strategic rationale',
        items: [
          'Why buy vs build? (speed, capabilities, market access)',
          'Fit with corporate strategy — adjacency, consolidation, vertical integration',
          'Alternatives: organic growth, partnership, do nothing',
        ],
      },
      {
        type: 'list',
        title: 'Target assessment',
        items: [
          'Market position and growth of target',
          'Revenue quality, customer concentration, cyclicality',
          'Cost structure and synergy potential (revenue + cost)',
        ],
      },
      {
        type: 'list',
        title: 'Risks & valuation basics',
        items: [
          'Integration: culture, systems, talent retention, customer disruption',
          'Regulatory / antitrust',
          'Valuation: DCF, comps, precedent transactions — synergy-adjusted price',
        ],
      },
    ],
  },
  pricing: {
    section: 'core',
    tag: 'Core Framework',
    title: 'Pricing Strategy',
    subtitle: 'Price is the fastest profit lever — diagnose and set price deliberately.',
    blocks: [
      {
        type: 'list',
        title: 'Pricing approaches',
        items: [
          'Cost-plus: floor on margin — know when costs are misallocated',
          'Value-based: willingness to pay, segmentation, economic value to customer',
          'Competitive: reference competitors, positioning, game theory',
        ],
      },
      {
        type: 'list',
        title: 'Elasticity & tradeoffs',
        items: [
          'Price × volume = revenue — direction depends on elasticity',
          'Promotions, bundling, and channel pricing',
          'Long-term brand vs short-term volume',
        ],
      },
    ],
  },
  growth: {
    section: 'core',
    tag: 'Core Framework',
    title: 'Growth Strategy',
    subtitle: 'Map growth options with the Ansoff matrix and capability fit.',
    blocks: [
      {
        type: 'tree',
        title: 'Ansoff matrix',
        nodes: [
          { label: 'Existing product · Existing market', sub: 'Penetration — share, frequency, retention', accent: 'accent' },
          { label: 'New product · Existing market', sub: 'Product development', accent: 'accent' },
          { label: 'Existing product · New market', sub: 'Market development — geo, segment, channel', accent: 'accent' },
          { label: 'New product · New market', sub: 'Diversification — highest risk', accent: 'gold' },
        ],
      },
      {
        type: 'prose',
        title: 'Pro tip',
        body: 'Prioritize 1–2 levers with the best ROI and strategic fit — not a laundry list of ten ideas.',
      },
    ],
  },
  competitive: {
    section: 'core',
    tag: 'Core Framework',
    title: 'Competitive Response',
    subtitle: 'When competitors move, structure why and how to respond.',
    blocks: [
      {
        type: 'list',
        title: "Porter's Five Forces (quick scan)",
        items: [
          'Rivalry among existing competitors',
          'Threat of new entrants',
          'Substitutes',
          'Supplier power',
          'Buyer power',
        ],
      },
      {
        type: 'list',
        title: 'Response options',
        items: [
          'Match, ignore, or differentiate',
          'Price war vs non-price competition',
          'First-mover vs fast-follower',
        ],
      },
    ],
  },
  operations: {
    section: 'core',
    tag: 'Core Framework',
    title: 'Operations',
    subtitle: 'Improve throughput, cost, and quality across the value chain.',
    blocks: [
      {
        type: 'tree',
        title: 'Value chain lens',
        nodes: [
          { label: 'Inbound logistics', sub: 'Suppliers, inventory', accent: 'accent' },
          { label: 'Operations', sub: 'Process, utilization, yield', accent: 'gold' },
          { label: 'Outbound logistics', sub: 'Distribution, delivery', accent: 'accent' },
          { label: 'Marketing & sales', sub: 'Channel efficiency', accent: 'accent' },
          { label: 'Service', sub: 'Returns, support', accent: 'accent' },
        ],
      },
      {
        type: 'list',
        title: 'Common levers',
        items: [
          'Bottleneck identification (theory of constraints)',
          'Make vs buy / outsource',
          'Capacity planning and fixed-cost absorption',
        ],
      },
    ],
  },
  porter: {
    section: 'core',
    tag: 'Core Framework',
    title: "Porter's Five Forces",
    subtitle: 'Industry profitability lives in structure — apply all five forces.',
    blocks: [
      {
        type: 'list',
        title: 'The five forces',
        items: [
          'Competitive rivalry — concentration, growth, differentiation, exit barriers',
          'Threat of new entrants — economies of scale, capital, regulation',
          'Threat of substitutes — performance/price tradeoff',
          'Bargaining power of suppliers',
          'Bargaining power of buyers',
        ],
      },
      {
        type: 'prose',
        title: 'Consulting application',
        body: 'Use Five Forces for industry attractiveness cases — then drill into the force that matters most for the client’s decision.',
      },
    ],
  },
  'three-cs': {
    section: 'core',
    tag: 'Core Framework',
    title: '3Cs',
    subtitle: 'Company, Customer, Competitor — when to use vs profitability.',
    blocks: [
      {
        type: 'compare',
        title: 'When to use',
        left: '3Cs — strategy / growth / “how do we win?”',
        right: 'Profitability tree — “why are profits down?”',
      },
      {
        type: 'list',
        title: 'Each C',
        items: [
          'Company: capabilities, assets, constraints, financials',
          'Customer: segments, needs, willingness to pay, trends',
          'Competitor: shares, strategies, cost positions, likely moves',
        ],
      },
    ],
  },
  'four-ps': {
    section: 'core',
    tag: 'Core Framework',
    title: '4Ps',
    subtitle: 'Product, Price, Place, Promotion — retail and CPG cases.',
    blocks: [
      {
        type: 'tree',
        title: 'Marketing mix',
        nodes: [
          { label: 'Product', sub: 'Features, quality, portfolio, packaging', accent: 'accent' },
          { label: 'Price', sub: 'List, discount, trade terms', accent: 'accent' },
          { label: 'Place', sub: 'Channels, distribution, availability', accent: 'accent' },
          { label: 'Promotion', sub: 'Advertising, promo, digital', accent: 'accent' },
        ],
      },
      {
        type: 'prose',
        title: 'Pro tip',
        body: 'Best for consumer/retail. Pair with customer segmentation — which P lever moves the needle for which segment?',
      },
    ],
  },
  'new-product': {
    section: 'core',
    tag: 'Core Framework',
    title: 'New Product Launch',
    subtitle: 'Launch decisions span market, competition, GTM, and risk.',
    blocks: [
      {
        type: 'steps',
        title: 'Launch checklist',
        steps: [
          'Market sizing and target segment',
          'Competitive landscape and positioning',
          'Product economics and pricing',
          'Go-to-market: channel, marketing, sales force',
          'Operational readiness and risks',
        ],
      },
    ],
  },
  opening: {
    section: 'meta',
    tag: 'Case Meta-Skill',
    title: 'Case Opening',
    subtitle: 'First two minutes set the tone — structure before analysis.',
    blocks: [
      {
        type: 'steps',
        title: 'Opening sequence',
        steps: [
          'Listen — restate the client situation and objective',
          'Clarify — 2–4 targeted questions (scope, constraints, success metric)',
          'Pause — take 60–90 seconds to structure (say you need time)',
          'Present — hypothesis + 3–4 MECE buckets + “first place I’d look”',
        ],
      },
      {
        type: 'list',
        title: 'Clarifying question themes',
        items: [
          'Revenue vs cost vs external shock?',
          'Time horizon and geography?',
          'Client constraints (capital, regulation, capabilities)?',
        ],
      },
    ],
  },
  communication: {
    section: 'meta',
    tag: 'Case Meta-Skill',
    title: 'Communicating While Thinking',
    subtitle: 'Signpost, hypothesize, and think out loud — silence hurts more than wrong math.',
    blocks: [
      {
        type: 'list',
        title: 'Techniques',
        items: [
          'Signposting: “First I’ll look at X, then Y…”',
          'Hypothesis-driven: “I suspect the issue is on the revenue side because…”',
          'Thinking out loud: narrate setup before calculating',
          'Checkpoint: “Does this direction sound right?” (especially candidate-led)',
        ],
      },
    ],
  },
  curveballs: {
    section: 'meta',
    tag: 'Case Meta-Skill',
    title: 'Handling Curveballs',
    subtitle: 'New data, goal shifts, and pushback — pivot without panic.',
    blocks: [
      {
        type: 'list',
        title: 'Common curveballs',
        items: [
          'Interviewer gives data that contradicts your hypothesis',
          '“Actually the CEO cares about something else now”',
          'Math mistake caught mid-stream',
          '“What if competitors react?”',
        ],
      },
      {
        type: 'prose',
        title: 'Pro tip',
        body: 'Acknowledge → reframe → adjust structure. “That’s helpful — it suggests we should weight X more than Y.”',
      },
    ],
  },
  synthesis: {
    section: 'meta',
    tag: 'Case Meta-Skill',
    title: 'Synthesis & Close',
    subtitle: 'Recommendation, risks, and next steps — answer the question asked.',
    blocks: [
      {
        type: 'steps',
        title: 'Recommendation structure',
        steps: [
          'Answer first: “I recommend we…”',
          'Support with 2–3 pillars tied to analysis',
          'Risks and mitigations',
          'Next steps / what data would increase confidence',
        ],
      },
      {
        type: 'list',
        title: 'Handling pushback',
        items: [
          'Stand by logic if sound; concede if interviewer has a fair point',
          'Quantify tradeoffs when possible',
        ],
      },
    ],
  },
  'interviewer-led': {
    section: 'meta',
    tag: 'Case Meta-Skill',
    title: 'Interviewer vs Candidate-Led',
    subtitle: 'McKinsey vs BCG/Bain — who drives changes everything.',
    blocks: [
      {
        type: 'compare',
        title: 'Formats',
        left: 'Interviewer-led (McKinsey): interviewer steers; you answer focused questions; less rambling',
        right: 'Candidate-led (BCG/Bain): you drive; ask for data; broader structure upfront',
      },
      {
        type: 'list',
        title: 'Adjustments',
        items: [
          'McKinsey: crisp answers, wait for next question, excel at math and synthesis',
          'BCG/Bain: proactive structure, hypothesis updates, manage the whiteboard',
        ],
      },
    ],
  },
  'mckinsey-style': {
    section: 'firm',
    tag: 'Firm Format',
    title: 'McKinsey Case Style',
    subtitle: 'Interviewer-led — focused questions, tight synthesis.',
    blocks: [
      {
        type: 'list',
        title: 'What to expect',
        items: [
          'Interviewer controls flow — you rarely “run the case”',
          'Short answers, then deeper drill on one branch',
          'Strong emphasis on math accuracy and structured communication',
          'Official cases in library: Beautify, Diconsa, Electro-Light, Talbot Trucks',
        ],
      },
      {
        type: 'prose',
        title: 'Practice here',
        body: 'Use Full Case Prep → Case Library → McKinsey cases in Guided mode first, then Free.',
      },
    ],
  },
  'bcg-style': {
    section: 'firm',
    tag: 'Firm Format',
    title: 'BCG Case Style',
    subtitle: 'Candidate-led — you drive; interviewer is a data source.',
    blocks: [
      {
        type: 'list',
        title: 'What to expect',
        items: [
          'You propose structure and lead the investigation',
          'Ask for exhibits and data explicitly',
          'Written case option in some offices (see Written Cases module)',
          'Library: Foods Inc., GenCo Healthcare',
        ],
      },
    ],
  },
  'bain-style': {
    section: 'firm',
    tag: 'Firm Format',
    title: 'Bain Case Style',
    subtitle: 'Candidate-led, conversational — often approachable setups.',
    blocks: [
      {
        type: 'list',
        title: 'What to expect',
        items: [
          'Friendly tone, real-world scenarios (e.g. Coffee Shop)',
          'You own the structure; interviewer nudges',
          'Strong fit with first-principles math',
          'Library: Coffee Shop Co., FashionCo.',
        ],
      },
    ],
  },
  'written-cases': {
    section: 'firm',
    tag: 'Firm Format',
    title: 'Written Cases',
    subtitle: 'BCG/Bain written format — read exhibits, write under time pressure.',
    blocks: [
      {
        type: 'steps',
        title: 'Typical flow',
        steps: [
          '20–30 minutes reading exhibits',
          'Structured written response (often 2–4 pages)',
          'Focus on recommendation, exhibit-backed insights, clear writing',
        ],
      },
      {
        type: 'prose',
        title: 'Practice module',
        body: 'Written Case exercise (Phase 3) will use content/written_cases.json — timed UI coming soon.',
      },
    ],
  },
  'online-assessments': {
    section: 'firm',
    tag: 'Firm Format',
    title: 'Online Assessments',
    subtitle: 'Pre-interview screens — prepare separately from live cases.',
    blocks: [
      {
        type: 'links',
        title: 'Official resources',
        links: [
          { label: 'McKinsey Solve', url: 'https://www.mckinsey.com/careers/interviewing/solve' },
          { label: 'BCG Casey (chatbot assessment)', url: 'https://www.bcg.com/careers/interview-process' },
          { label: 'Bain SOVA / assessments', url: 'https://www.bain.com/careers/hiring-process/' },
        ],
      },
      {
        type: 'list',
        title: 'Prep tips (shell)',
        items: [
          'McKinsey Solve: logic, data interpretation, prioritization under time',
          'BCG Casey: structured communication in chat format',
          'Bain: situational judgment + quantitative screens — practice tests on TestGorilla/SOVA style formats',
        ],
      },
    ],
  },
};

for (const [id, def] of Object.entries(shells)) {
  const out = {
    id,
    placeholder: true,
    ...def,
  };
  writeFileSync(join(root, `${id}.json`), JSON.stringify(out, null, 2) + '\n');
  console.log(`  wrote ${id}.json`);
}

console.log(`Done — ${Object.keys(shells).length} shells (profitability unchanged).`);

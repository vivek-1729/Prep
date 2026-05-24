export const THEORY_SECTIONS = {
  'Core Frameworks': [
    { id: 'profitability', label: 'Profitability' },
    { id: 'market-sizing', label: 'Market Sizing' },
    { id: 'market-entry', label: 'Market Entry' },
    { id: 'ma', label: 'M&A / Due Diligence' },
    { id: 'pricing', label: 'Pricing Strategy' },
    { id: 'growth', label: 'Growth Strategy' },
    { id: 'competitive', label: 'Competitive Response' },
    { id: 'operations', label: 'Operations' },
    { id: 'porter', label: "Porter's Five Forces" },
    { id: 'three-cs', label: '3Cs' },
    { id: 'four-ps', label: '4Ps' },
    { id: 'new-product', label: 'New Product Launch' },
  ],
  'Case Meta-Skills': [
    { id: 'opening', label: 'Case Opening' },
    { id: 'communication', label: 'Communicating While Thinking' },
    { id: 'curveballs', label: 'Handling Curveballs' },
    { id: 'synthesis', label: 'Synthesis & Close' },
    { id: 'interviewer-led', label: 'Interviewer vs Candidate-Led' },
  ],
  'Firm Formats': [
    { id: 'mckinsey-style', label: 'McKinsey Case Style' },
    { id: 'bcg-style', label: 'BCG Case Style' },
    { id: 'bain-style', label: 'Bain Case Style' },
    { id: 'written-cases', label: 'Written Cases' },
    { id: 'online-assessments', label: 'Online Assessments' },
  ],
};

export const FRAMEWORK_IDS = [
  ...THEORY_SECTIONS['Core Frameworks'].map((m) => m.id),
  ...THEORY_SECTIONS['Case Meta-Skills'].map((m) => m.id),
];

export const FRAMEWORK_COUNT = 17;

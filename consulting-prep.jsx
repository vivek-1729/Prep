import { useState, useEffect, useRef } from "react";

// ── Palette & tokens ──────────────────────────────────────────────────────────
const C = {
  bg:      "#080D1A",
  surface: "#0E1525",
  card:    "#131D30",
  border:  "#1E2D45",
  accent:  "#4B8EF1",
  accentDim:"#1E3A6E",
  gold:    "#C9A84C",
  text:    "#E8EDF5",
  muted:   "#5A7090",
  faint:   "#2A3A52",
};

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    background: ${C.bg};
    color: ${C.text};
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    line-height: 1.6;
    min-height: 100vh;
    overflow-x: hidden;
  }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: ${C.bg}; }
  ::-webkit-scrollbar-thumb { background: ${C.faint}; border-radius: 2px; }

  .app {
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
  }

  /* ── Top nav ── */
  .topnav {
    display: flex;
    align-items: center;
    gap: 0;
    padding: 0 32px;
    height: 56px;
    background: ${C.surface};
    border-bottom: 1px solid ${C.border};
    flex-shrink: 0;
    position: relative;
  }

  .logo {
    font-family: 'Syne', sans-serif;
    font-weight: 800;
    font-size: 15px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: ${C.text};
    margin-right: 48px;
  }
  .logo span { color: ${C.accent}; }

  .tabs {
    display: flex;
    height: 100%;
    gap: 0;
  }

  .tab {
    position: relative;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 22px;
    height: 100%;
    background: none;
    border: none;
    color: ${C.muted};
    font-family: 'DM Sans', sans-serif;
    font-size: 13.5px;
    font-weight: 500;
    letter-spacing: 0.02em;
    cursor: pointer;
    transition: color 0.2s;
  }
  .tab:hover { color: ${C.text}; }
  .tab.active { color: ${C.text}; }
  .tab.active::after {
    content: '';
    position: absolute;
    bottom: 0; left: 0; right: 0;
    height: 2px;
    background: ${C.accent};
    border-radius: 2px 2px 0 0;
  }
  .tab-icon { font-size: 14px; opacity: 0.8; }

  /* ── Layout ── */
  .content {
    display: flex;
    flex: 1;
    overflow: hidden;
  }

  /* ── Sidebar ── */
  .sidebar {
    width: 240px;
    background: ${C.surface};
    border-right: 1px solid ${C.border};
    overflow-y: auto;
    flex-shrink: 0;
    padding: 20px 0;
  }

  .sidebar-section {
    margin-bottom: 28px;
  }

  .sidebar-label {
    font-family: 'Syne', sans-serif;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: ${C.muted};
    padding: 0 20px;
    margin-bottom: 6px;
  }

  .sidebar-item {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 9px 20px;
    background: none;
    border: none;
    color: ${C.muted};
    font-family: 'DM Sans', sans-serif;
    font-size: 13.5px;
    font-weight: 400;
    text-align: left;
    cursor: pointer;
    transition: all 0.15s;
    border-left: 2px solid transparent;
  }
  .sidebar-item:hover { color: ${C.text}; background: ${C.faint}22; }
  .sidebar-item.active {
    color: ${C.accent};
    background: ${C.accentDim}33;
    border-left-color: ${C.accent};
  }
  .sidebar-dot {
    width: 5px; height: 5px;
    border-radius: 50%;
    background: currentColor;
    opacity: 0.5;
    flex-shrink: 0;
  }

  /* ── Main panel ── */
  .main {
    flex: 1;
    overflow-y: auto;
    padding: 40px 48px;
  }

  /* ── Module header ── */
  .module-tag {
    font-family: 'Syne', sans-serif;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: ${C.accent};
    margin-bottom: 10px;
  }

  .module-title {
    font-family: 'Syne', sans-serif;
    font-size: 28px;
    font-weight: 800;
    color: ${C.text};
    margin-bottom: 8px;
    line-height: 1.2;
  }

  .module-subtitle {
    color: ${C.muted};
    font-size: 14px;
    font-weight: 300;
    margin-bottom: 36px;
    max-width: 560px;
  }

  /* ── Cards ── */
  .card {
    background: ${C.card};
    border: 1px solid ${C.border};
    border-radius: 10px;
    padding: 24px;
    margin-bottom: 16px;
  }

  .card-title {
    font-family: 'Syne', sans-serif;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: ${C.text};
    margin-bottom: 10px;
  }

  .card-body {
    color: ${C.muted};
    font-size: 14px;
    line-height: 1.7;
  }

  /* ── Framework tree ── */
  .tree {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 16px;
  }

  .tree-node {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 12px 16px;
    background: ${C.surface};
    border: 1px solid ${C.border};
    border-radius: 8px;
  }

  .tree-node-accent {
    width: 3px;
    height: 100%;
    min-height: 20px;
    background: ${C.accent};
    border-radius: 2px;
    flex-shrink: 0;
    align-self: stretch;
  }

  .tree-node-gold { background: ${C.gold}; }

  .tree-node-content { flex: 1; }
  .tree-node-label {
    font-size: 13px;
    font-weight: 500;
    color: ${C.text};
    margin-bottom: 3px;
  }
  .tree-node-sub {
    font-size: 12.5px;
    color: ${C.muted};
  }

  /* ── Practice grid ── */
  .practice-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    margin-top: 8px;
  }

  .practice-card {
    background: ${C.card};
    border: 1px solid ${C.border};
    border-radius: 10px;
    padding: 24px;
    cursor: pointer;
    transition: all 0.2s;
    position: relative;
    overflow: hidden;
  }
  .practice-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 2px;
    background: ${C.accent};
    opacity: 0;
    transition: opacity 0.2s;
  }
  .practice-card:hover { border-color: ${C.accent}55; transform: translateY(-1px); }
  .practice-card:hover::before { opacity: 1; }

  .practice-card-icon {
    font-size: 22px;
    margin-bottom: 12px;
  }
  .practice-card-title {
    font-family: 'Syne', sans-serif;
    font-size: 14px;
    font-weight: 700;
    color: ${C.text};
    margin-bottom: 6px;
  }
  .practice-card-desc {
    font-size: 13px;
    color: ${C.muted};
    line-height: 1.5;
  }

  /* ── AI interaction ── */
  .ai-box {
    background: ${C.card};
    border: 1px solid ${C.border};
    border-radius: 10px;
    overflow: hidden;
    margin-top: 24px;
  }

  .ai-header {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 20px;
    border-bottom: 1px solid ${C.border};
    background: ${C.surface};
  }

  .ai-dot {
    width: 8px; height: 8px;
    border-radius: 50%;
    background: ${C.accent};
    box-shadow: 0 0 8px ${C.accent};
    animation: pulse 2s infinite;
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.4; }
  }

  .ai-label {
    font-family: 'Syne', sans-serif;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: ${C.accent};
  }

  .ai-body { padding: 20px; }

  .ai-prompt {
    font-size: 14px;
    color: ${C.text};
    line-height: 1.7;
    margin-bottom: 16px;
  }

  .ai-textarea {
    width: 100%;
    min-height: 120px;
    background: ${C.surface};
    border: 1px solid ${C.border};
    border-radius: 8px;
    padding: 14px 16px;
    color: ${C.text};
    font-family: 'DM Sans', sans-serif;
    font-size: 14px;
    line-height: 1.6;
    resize: vertical;
    outline: none;
    transition: border-color 0.2s;
  }
  .ai-textarea:focus { border-color: ${C.accent}66; }
  .ai-textarea::placeholder { color: ${C.muted}; }

  .btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    border-radius: 7px;
    border: none;
    font-family: 'DM Sans', sans-serif;
    font-size: 13.5px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
  }

  .btn-primary {
    background: ${C.accent};
    color: #fff;
  }
  .btn-primary:hover { background: #6AA3F8; }
  .btn-primary:disabled { opacity: 0.4; cursor: not-allowed; }

  .btn-ghost {
    background: ${C.faint}44;
    color: ${C.muted};
    border: 1px solid ${C.border};
  }
  .btn-ghost:hover { color: ${C.text}; border-color: ${C.muted}; }

  .btn-row {
    display: flex;
    gap: 10px;
    margin-top: 14px;
  }

  /* ── AI response ── */
  .ai-response {
    margin-top: 20px;
    padding-top: 20px;
    border-top: 1px solid ${C.border};
  }

  .ai-response-label {
    font-size: 11px;
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: ${C.gold};
    margin-bottom: 10px;
  }

  .ai-response-text {
    font-size: 14px;
    color: ${C.text};
    line-height: 1.75;
    white-space: pre-wrap;
  }

  .streaming-cursor {
    display: inline-block;
    width: 2px;
    height: 14px;
    background: ${C.accent};
    margin-left: 2px;
    vertical-align: middle;
    animation: blink 1s infinite;
  }

  @keyframes blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0; }
  }

  /* ── Math drill ── */
  .math-problem {
    font-family: 'Syne', sans-serif;
    font-size: 32px;
    font-weight: 800;
    color: ${C.text};
    text-align: center;
    padding: 40px;
    letter-spacing: -0.01em;
  }

  .math-input {
    width: 100%;
    background: ${C.surface};
    border: 1px solid ${C.border};
    border-radius: 8px;
    padding: 14px 16px;
    color: ${C.text};
    font-family: 'Syne', sans-serif;
    font-size: 22px;
    font-weight: 700;
    text-align: center;
    outline: none;
    transition: border-color 0.2s;
  }
  .math-input:focus { border-color: ${C.accent}66; }

  .math-result {
    text-align: center;
    padding: 16px;
    border-radius: 8px;
    margin-top: 14px;
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    font-size: 14px;
  }
  .math-result.correct { background: #1A3A2A; color: #4CAF82; }
  .math-result.wrong { background: #3A1A1A; color: #F17070; }

  /* ── Firm chips ── */
  .firm-chips {
    display: flex;
    gap: 10px;
    margin-bottom: 28px;
    flex-wrap: wrap;
  }

  .firm-chip {
    padding: 8px 18px;
    border-radius: 6px;
    border: 1px solid ${C.border};
    background: ${C.card};
    color: ${C.muted};
    font-family: 'Syne', sans-serif;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    cursor: pointer;
    transition: all 0.2s;
  }
  .firm-chip:hover { border-color: ${C.accent}55; color: ${C.text}; }
  .firm-chip.active {
    background: ${C.accentDim};
    border-color: ${C.accent};
    color: ${C.accent};
  }

  /* ── Question list ── */
  .q-item {
    padding: 16px 20px;
    background: ${C.card};
    border: 1px solid ${C.border};
    border-radius: 8px;
    margin-bottom: 10px;
    cursor: pointer;
    transition: all 0.2s;
    font-size: 14px;
    color: ${C.muted};
  }
  .q-item:hover { border-color: ${C.accent}44; color: ${C.text}; }
  .q-item.active {
    border-color: ${C.accent}66;
    color: ${C.text};
    background: ${C.accentDim}22;
  }

  /* ── Case prep ── */
  .case-modes {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14px;
    margin-bottom: 32px;
  }

  .case-mode-card {
    padding: 20px;
    background: ${C.card};
    border: 1px solid ${C.border};
    border-radius: 10px;
    cursor: pointer;
    transition: all 0.2s;
    text-align: center;
  }
  .case-mode-card:hover { border-color: ${C.accent}55; }
  .case-mode-card.active {
    border-color: ${C.accent};
    background: ${C.accentDim}33;
  }

  .case-mode-icon { font-size: 24px; margin-bottom: 10px; }
  .case-mode-title {
    font-family: 'Syne', sans-serif;
    font-size: 13px;
    font-weight: 700;
    color: ${C.text};
    margin-bottom: 4px;
  }
  .case-mode-desc { font-size: 12px; color: ${C.muted}; }

  /* ── Chat ── */
  .chat-window {
    background: ${C.card};
    border: 1px solid ${C.border};
    border-radius: 10px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    height: 420px;
  }

  .chat-messages {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .chat-msg {
    display: flex;
    gap: 12px;
    align-items: flex-start;
  }

  .chat-msg.user { flex-direction: row-reverse; }

  .chat-avatar {
    width: 28px; height: 28px;
    border-radius: 50%;
    background: ${C.accentDim};
    border: 1px solid ${C.accent}55;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    color: ${C.accent};
    flex-shrink: 0;
  }
  .chat-msg.user .chat-avatar {
    background: ${C.faint};
    border-color: ${C.border};
    color: ${C.muted};
  }

  .chat-bubble {
    max-width: 75%;
    padding: 12px 16px;
    border-radius: 10px;
    font-size: 13.5px;
    line-height: 1.6;
    background: ${C.surface};
    border: 1px solid ${C.border};
    color: ${C.text};
    white-space: pre-wrap;
  }
  .chat-msg.user .chat-bubble {
    background: ${C.accentDim};
    border-color: ${C.accent}44;
  }

  .chat-input-row {
    display: flex;
    gap: 10px;
    padding: 14px;
    border-top: 1px solid ${C.border};
    background: ${C.surface};
  }

  .chat-input {
    flex: 1;
    background: ${C.card};
    border: 1px solid ${C.border};
    border-radius: 7px;
    padding: 10px 14px;
    color: ${C.text};
    font-family: 'DM Sans', sans-serif;
    font-size: 13.5px;
    outline: none;
    transition: border-color 0.2s;
  }
  .chat-input:focus { border-color: ${C.accent}55; }
  .chat-input::placeholder { color: ${C.muted}; }

  /* ── Progress pill ── */
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 11.5px;
    font-weight: 500;
    background: ${C.accentDim}44;
    border: 1px solid ${C.accent}33;
    color: ${C.accent};
    margin-bottom: 24px;
  }

  /* ── Divider ── */
  .divider {
    height: 1px;
    background: ${C.border};
    margin: 28px 0;
  }

  /* ── Loading ── */
  .loading-dots {
    display: inline-flex;
    gap: 4px;
    align-items: center;
  }
  .loading-dots span {
    width: 4px; height: 4px;
    border-radius: 50%;
    background: ${C.accent};
    animation: dotpulse 1.2s infinite;
  }
  .loading-dots span:nth-child(2) { animation-delay: 0.2s; }
  .loading-dots span:nth-child(3) { animation-delay: 0.4s; }
  @keyframes dotpulse {
    0%, 100% { opacity: 0.3; transform: scale(0.8); }
    50% { opacity: 1; transform: scale(1); }
  }
`;

// ── Data ─────────────────────────────────────────────────────────────────────

const THEORY_MODULES = {
  "Core Frameworks": [
    { id: "profitability", label: "Profitability" },
    { id: "market-sizing", label: "Market Sizing" },
    { id: "market-entry", label: "Market Entry" },
    { id: "ma", label: "M&A / Due Diligence" },
    { id: "pricing", label: "Pricing Strategy" },
    { id: "growth", label: "Growth Strategy" },
    { id: "competitive", label: "Competitive Response" },
    { id: "operations", label: "Operations" },
  ],
  "Case Meta-Skills": [
    { id: "opening", label: "Opening a Case" },
    { id: "communication", label: "Communicating While Thinking" },
    { id: "curveballs", label: "Handling Curveballs" },
    { id: "synthesis", label: "Synthesis & Close" },
    { id: "styles", label: "Interviewer vs. Candidate-Led" },
  ],
};

const PRACTICE_ITEMS = [
  { id: "math", icon: "⚡", title: "Mental Math Drills", desc: "Percentages, large numbers, CAGR — timed and randomized" },
  { id: "market-sizing", icon: "🌍", title: "Market Sizing", desc: "Structure estimates from scratch with AI feedback" },
  { id: "framework", icon: "🧩", title: "Framework Builder", desc: "Structure a case prompt cold under time pressure" },
  { id: "case-math", icon: "📐", title: "Case Math", desc: "Break-even, payback period, profitability calculations" },
  { id: "brainstorming", icon: "💡", title: "Brainstorming", desc: "Generate MECE buckets for any problem" },
  { id: "full-case", icon: "🎯", title: "Full Case Prep", desc: "End-to-end case simulation with AI interviewer" },
];

const FIT_DATA = {
  McKinsey: [
    "Tell me about a time you led a team through a significant challenge.",
    "Describe a situation where you had to influence without authority.",
    "Give me an example of when you drove a significant change or initiative.",
    "Tell me about a time you faced an ethical dilemma and how you handled it.",
    "Describe your most entrepreneurial experience.",
  ],
  BCG: [
    "Why consulting, and why BCG specifically?",
    "Tell me about a time you had to make a decision with incomplete information.",
    "Describe a project where you had to work across functions or teams.",
    "What's the most complex problem you've ever solved?",
    "Tell me about a time you received critical feedback and how you responded.",
  ],
  Bain: [
    "Why Bain over other consulting firms?",
    "Tell me about a time you exceeded expectations on a project.",
    "Describe a situation where you had to manage conflict within a team.",
    "Give me an example of a time you showed leadership outside of a formal role.",
    "What's the most significant impact you've had in a professional setting?",
  ],
  General: [
    "Walk me through your resume — what's the through-line?",
    "Why do you want to leave your current role?",
    "What's your greatest professional achievement?",
    "Tell me about a failure and what you learned from it.",
    "Where do you see yourself in five years?",
  ],
};

const FRAMEWORK_CONTENT = {
  profitability: {
    tag: "Core Framework",
    title: "Profitability Framework",
    subtitle: "Diagnose any profit problem by decomposing revenue and cost drivers systematically.",
    tree: [
      { label: "Profit", sub: "Revenue − Cost", accent: "gold", children: [] },
      { label: "Revenue", sub: "Price × Volume", accent: "blue" },
      { label: "Price", sub: "List price, discounts, mix", accent: "blue" },
      { label: "Volume", sub: "Units sold, market share, churn", accent: "blue" },
      { label: "Cost", sub: "Fixed + Variable", accent: "gold" },
      { label: "Fixed Costs", sub: "Rent, salaries, depreciation", accent: "gold" },
      { label: "Variable Costs", sub: "COGS, commissions, logistics", accent: "gold" },
    ],
    tip: "Always clarify whether the issue is revenue-side or cost-side before diving deep. Ask 'Is this a new problem or has it been declining over time?' to understand trajectory.",
  },
};

// ── Math drill generator ──────────────────────────────────────────────────────
function generateMathProblem() {
  const types = ["pct-of", "pct-change", "multiply", "divide", "cagr"];
  const type = types[Math.floor(Math.random() * types.length)];
  if (type === "pct-of") {
    const pcts = [5, 10, 15, 20, 25, 30, 40, 50, 75];
    const bases = [120, 240, 360, 480, 800, 1200, 1600, 2400];
    const p = pcts[Math.floor(Math.random() * pcts.length)];
    const b = bases[Math.floor(Math.random() * bases.length)];
    return { question: `${p}% of ${b.toLocaleString()}`, answer: (p * b) / 100 };
  }
  if (type === "pct-change") {
    const from = [80, 120, 150, 200, 250, 400, 500][Math.floor(Math.random() * 7)];
    const to = [from * 1.1, from * 1.2, from * 1.25, from * 0.8, from * 0.9][Math.floor(Math.random() * 5)];
    const toR = Math.round(to);
    return { question: `${from} → ${toR}\n% change?`, answer: Math.round(((toR - from) / from) * 100) };
  }
  if (type === "multiply") {
    const a = [12, 14, 16, 18, 22, 24, 36][Math.floor(Math.random() * 7)];
    const b = [15, 25, 35, 45, 55, 75][Math.floor(Math.random() * 6)];
    return { question: `${a} × ${b}`, answer: a * b };
  }
  if (type === "divide") {
    const divisors = [4, 5, 8, 10, 12, 15, 20, 25];
    const d = divisors[Math.floor(Math.random() * divisors.length)];
    const result = [15, 20, 25, 30, 36, 40, 48, 60][Math.floor(Math.random() * 8)];
    return { question: `${d * result} ÷ ${d}`, answer: result };
  }
  // CAGR approx
  const rates = [5, 7, 10, 12, 15, 20];
  const years = [3, 4, 5];
  const r = rates[Math.floor(Math.random() * rates.length)];
  const y = years[Math.floor(Math.random() * years.length)];
  const start = [100, 200, 400][Math.floor(Math.random() * 3)];
  const end = Math.round(start * Math.pow(1 + r / 100, y));
  return { question: `${start} → ${end} in ${y}yr\nApprox CAGR?`, answer: r, tolerance: 3 };
}

// ── Streaming AI call ─────────────────────────────────────────────────────────
async function streamAI(prompt, onChunk, systemPrompt) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      stream: true,
      system: systemPrompt || "You are an expert MBB consulting coach. Be concise, structured, and direct. Use brief headers where helpful.",
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop();
    for (const line of lines) {
      if (line.startsWith("data: ")) {
        try {
          const data = JSON.parse(line.slice(6));
          if (data.type === "content_block_delta" && data.delta?.text) {
            onChunk(data.delta.text);
          }
        } catch {}
      }
    }
  }
}

// ── Components ────────────────────────────────────────────────────────────────

function TheoryModule({ id }) {
  const content = FRAMEWORK_CONTENT[id];
  const [aiText, setAiText] = useState("");
  const [loading, setLoading] = useState(false);
  const [question, setQuestion] = useState("");

  if (!content) {
    return (
      <div>
        <div className="module-tag">Theory</div>
        <div className="module-title">Coming Soon</div>
        <div className="module-subtitle">This module is being built out. Check back soon.</div>
      </div>
    );
  }

  const askAI = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setAiText("");
    await streamAI(
      `I'm studying the ${content.title} for MBB consulting interviews. My question: ${question}`,
      (chunk) => setAiText((p) => p + chunk)
    );
    setLoading(false);
  };

  return (
    <div>
      <div className="module-tag">{content.tag}</div>
      <div className="module-title">{content.title}</div>
      <div className="module-subtitle">{content.subtitle}</div>

      <div className="card">
        <div className="card-title">FRAMEWORK STRUCTURE</div>
        <div className="tree">
          {content.tree.map((node, i) => (
            <div className="tree-node" key={i}>
              <div className={`tree-node-accent${node.accent === "gold" ? " tree-node-gold" : ""}`} />
              <div className="tree-node-content">
                <div className="tree-node-label">{node.label}</div>
                <div className="tree-node-sub">{node.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-title">PRO TIP</div>
        <div className="card-body">{content.tip}</div>
      </div>

      <div className="ai-box">
        <div className="ai-header">
          <div className="ai-dot" />
          <div className="ai-label">Ask the Coach</div>
        </div>
        <div className="ai-body">
          <div className="ai-prompt">Have a question about this framework? Ask away.</div>
          <textarea
            className="ai-textarea"
            placeholder="e.g. How do I differentiate between fixed and variable costs in a service business?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <div className="btn-row">
            <button className="btn btn-primary" onClick={askAI} disabled={loading || !question.trim()}>
              {loading ? <span className="loading-dots"><span/><span/><span/></span> : "Ask"}
            </button>
          </div>
          {(aiText || loading) && (
            <div className="ai-response">
              <div className="ai-response-label">Coach Response</div>
              <div className="ai-response-text">
                {aiText}
                {loading && !aiText && <span className="loading-dots"><span/><span/><span/></span>}
                {loading && aiText && <span className="streaming-cursor" />}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MathDrills() {
  const [problem, setProblem] = useState(() => generateMathProblem());
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const inputRef = useRef(null);

  const check = () => {
    const val = parseFloat(answer.replace(/,/g, ""));
    const tol = problem.tolerance || 0.5;
    const correct = Math.abs(val - problem.answer) <= tol;
    setResult(correct);
    setScore((s) => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }));
  };

  const next = () => {
    setProblem(generateMathProblem());
    setAnswer("");
    setResult(null);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleKey = (e) => {
    if (e.key === "Enter") result !== null ? next() : check();
  };

  return (
    <div>
      <div className="module-tag">Practice</div>
      <div className="module-title">Mental Math Drills</div>
      <div className="module-subtitle">Fast, timed arithmetic — the kind that shows up mid-case.</div>

      <div className="pill">
        ✓ {score.correct} / {score.total} correct
      </div>

      <div className="card">
        <div className="math-problem">{problem.question}</div>
        <input
          ref={inputRef}
          className="math-input"
          placeholder="Your answer"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          onKeyDown={handleKey}
          autoFocus
        />
        {result !== null && (
          <div className={`math-result ${result ? "correct" : "wrong"}`}>
            {result ? "✓ Correct" : `✗ The answer was ${problem.answer.toLocaleString()}`}
          </div>
        )}
        <div className="btn-row" style={{ justifyContent: "center", marginTop: 16 }}>
          {result === null ? (
            <button className="btn btn-primary" onClick={check} disabled={!answer.trim()}>Check</button>
          ) : (
            <button className="btn btn-primary" onClick={next}>Next Problem →</button>
          )}
        </div>
      </div>
    </div>
  );
}

function AIExercise({ title, tag, placeholder, systemPrompt, buildPrompt }) {
  const [input, setInput] = useState("");
  const [aiText, setAiText] = useState("");
  const [loading, setLoading] = useState(false);
  const [prompt, setPrompt] = useState(null);
  const [promptLoading, setPromptLoading] = useState(false);

  const getPrompt = async () => {
    setPromptLoading(true);
    setPrompt(null);
    let text = "";
    await streamAI(
      buildPrompt,
      (c) => { text += c; setPrompt(text); },
      "You are generating consulting interview practice prompts. Be specific and realistic. Output only the prompt, no meta-commentary."
    );
    setPromptLoading(false);
  };

  const submit = async () => {
    if (!input.trim() || !prompt) return;
    setLoading(true);
    setAiText("");
    await streamAI(
      `Practice prompt: "${prompt}"\n\nCandidate's response: "${input}"\n\nProvide structured feedback on: structure, completeness, clarity, and what to improve.`,
      (chunk) => setAiText((p) => p + chunk),
      systemPrompt
    );
    setLoading(false);
  };

  useEffect(() => { getPrompt(); }, []);

  return (
    <div>
      <div className="module-tag">{tag}</div>
      <div className="module-title">{title}</div>

      <div className="ai-box" style={{ marginBottom: 20 }}>
        <div className="ai-header">
          <div className="ai-dot" />
          <div className="ai-label">Your Prompt</div>
          <button className="btn btn-ghost" style={{ marginLeft: "auto", padding: "4px 12px", fontSize: 12 }} onClick={getPrompt}>
            New prompt
          </button>
        </div>
        <div className="ai-body">
          <div className="ai-prompt">
            {promptLoading
              ? <span className="loading-dots"><span/><span/><span/></span>
              : (prompt || "Loading prompt...")}
          </div>
        </div>
      </div>

      <div className="ai-box">
        <div className="ai-header">
          <div className="ai-dot" />
          <div className="ai-label">Your Response</div>
        </div>
        <div className="ai-body">
          <textarea
            className="ai-textarea"
            placeholder={placeholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            style={{ minHeight: 160 }}
          />
          <div className="btn-row">
            <button className="btn btn-primary" onClick={submit} disabled={loading || !input.trim() || !prompt}>
              {loading ? <span className="loading-dots"><span/><span/><span/></span> : "Get AI Feedback"}
            </button>
          </div>
          {(aiText || loading) && (
            <div className="ai-response">
              <div className="ai-response-label">Coach Feedback</div>
              <div className="ai-response-text">
                {aiText}
                {loading && !aiText && <span className="loading-dots"><span/><span/><span/></span>}
                {loading && aiText && <span className="streaming-cursor" />}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FullCasePrep() {
  const [mode, setMode] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [casePrompt, setCasePrompt] = useState(null);
  const messagesEndRef = useRef(null);

  const MODES = [
    { id: "guided", icon: "🧭", title: "Guided Case", desc: "Step-by-step with prompts at each stage" },
    { id: "free", icon: "🎙️", title: "Free Practice", desc: "Full simulation — you drive, AI responds as interviewer" },
    { id: "library", icon: "📚", title: "Case Library", desc: "Browse cases by type and difficulty" },
  ];

  const startCase = async (selectedMode) => {
    setMode(selectedMode);
    setMessages([]);
    setLoading(true);
    setCasePrompt(null);

    const systemMsg = selectedMode === "guided"
      ? "You are an MBB case interviewer running a guided case. Start by presenting a realistic case prompt (profitability, market entry, or growth strategy). After presenting it, wait for the candidate to ask clarifying questions. Guide them step by step through: clarifying questions, structuring, analysis, synthesis. Give coaching nudges after each step."
      : "You are a senior McKinsey interviewer conducting a case interview. Present a realistic case prompt and then respond naturally as an interviewer — give data when asked, push back when appropriate, stay in character. At the end, break character and give structured debrief feedback.";

    let intro = "";
    await streamAI(
      "Begin the case interview now. Present the opening case prompt.",
      (chunk) => { intro += chunk; },
      systemMsg
    );
    setMessages([{ role: "interviewer", text: intro, system: systemMsg }]);
    setCasePrompt(systemMsg);
    setLoading(false);
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");

    const newMessages = [...messages, { role: "user", text: userMsg }];
    setMessages(newMessages);
    setLoading(true);

    const conversationHistory = newMessages.map((m) => ({
      role: m.role === "user" ? "user" : "assistant",
      content: m.text,
    }));

    let response = "";
    const resp = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: casePrompt,
        messages: conversationHistory,
      }),
    });
    const data = await resp.json();
    response = data.content?.[0]?.text || "";
    setMessages((prev) => [...prev, { role: "interviewer", text: response }]);
    setLoading(false);

    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  if (!mode) {
    return (
      <div>
        <div className="module-tag">Practice</div>
        <div className="module-title">Full Case Prep</div>
        <div className="module-subtitle">End-to-end case simulation with an AI interviewer. Choose your mode to begin.</div>
        <div className="case-modes">
          {MODES.map((m) => (
            <div key={m.id} className="case-mode-card" onClick={() => startCase(m.id)}>
              <div className="case-mode-icon">{m.icon}</div>
              <div className="case-mode-title">{m.title}</div>
              <div className="case-mode-desc">{m.desc}</div>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="card-title">WHAT TO EXPECT</div>
          <div className="card-body">
            Guided mode walks you through each stage with structured prompts. Free Practice simulates a real interview with a dynamic AI interviewer who responds to what you say. Case Library (coming soon) will let you pick specific case types to practice.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <button className="btn btn-ghost" onClick={() => { setMode(null); setMessages([]); }}>← Back</button>
        <div className="module-tag" style={{ margin: 0 }}>
          {MODES.find((m) => m.id === mode)?.title}
        </div>
      </div>

      <div className="chat-window">
        <div className="chat-messages">
          {messages.length === 0 && loading && (
            <div style={{ color: C.muted, fontSize: 13, textAlign: "center", margin: "auto" }}>
              <span className="loading-dots"><span/><span/><span/></span>
              <div style={{ marginTop: 8 }}>Setting up your case...</div>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`chat-msg ${msg.role === "user" ? "user" : ""}`}>
              <div className="chat-avatar">{msg.role === "user" ? "YOU" : "AI"}</div>
              <div className="chat-bubble">{msg.text}</div>
            </div>
          ))}
          {loading && messages.length > 0 && (
            <div className="chat-msg">
              <div className="chat-avatar">AI</div>
              <div className="chat-bubble"><span className="loading-dots"><span/><span/><span/></span></div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <div className="chat-input-row">
          <input
            className="chat-input"
            placeholder="Your response..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            disabled={loading || messages.length === 0}
          />
          <button className="btn btn-primary" onClick={sendMessage} disabled={loading || !input.trim() || messages.length === 0}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

function FitSection() {
  const [firm, setFirm] = useState("McKinsey");
  const [activeQ, setActiveQ] = useState(null);
  const [draft, setDraft] = useState("");
  const [aiText, setAiText] = useState("");
  const [loading, setLoading] = useState(false);

  const selectQ = (q) => { setActiveQ(q); setDraft(""); setAiText(""); };

  const getFeedback = async () => {
    if (!draft.trim()) return;
    setLoading(true);
    setAiText("");
    await streamAI(
      `Consulting firm: ${firm}\nFit question: "${activeQ}"\nCandidate's response: "${draft}"\n\nEvaluate this fit response. Assess: structure (STAR format), specificity, quantified impact, authenticity, and alignment with what ${firm} looks for. Give direct, actionable feedback.`,
      (chunk) => setAiText((p) => p + chunk),
      "You are an MBB recruiting coach with deep knowledge of each firm's culture and what they look for in fit interviews. Be direct and specific."
    );
    setLoading(false);
  };

  return (
    <div>
      <div className="module-tag">Fit & Story</div>
      <div className="module-title">Firm Question Banks</div>
      <div className="module-subtitle">Practice fit questions by firm and get AI feedback on your responses.</div>

      <div className="firm-chips">
        {Object.keys(FIT_DATA).map((f) => (
          <button key={f} className={`firm-chip ${firm === f ? "active" : ""}`} onClick={() => { setFirm(f); setActiveQ(null); setDraft(""); setAiText(""); }}>
            {f}
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 20 }}>
        <div>
          <div className="sidebar-label" style={{ marginBottom: 10 }}>Questions</div>
          {FIT_DATA[firm].map((q, i) => (
            <div key={i} className={`q-item ${activeQ === q ? "active" : ""}`} onClick={() => selectQ(q)}>
              {q}
            </div>
          ))}
        </div>

        <div>
          {!activeQ ? (
            <div className="card" style={{ textAlign: "center", padding: 40 }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>←</div>
              <div style={{ color: C.muted, fontSize: 14 }}>Select a question to start drafting your response</div>
            </div>
          ) : (
            <div className="ai-box">
              <div className="ai-header">
                <div className="ai-dot" />
                <div className="ai-label">Your Response</div>
              </div>
              <div className="ai-body">
                <div className="ai-prompt" style={{ marginBottom: 12, fontSize: 13, color: C.accent }}>
                  {activeQ}
                </div>
                <textarea
                  className="ai-textarea"
                  placeholder="Draft your response here using STAR format — Situation, Task, Action, Result..."
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  style={{ minHeight: 160 }}
                />
                <div className="btn-row">
                  <button className="btn btn-primary" onClick={getFeedback} disabled={loading || !draft.trim()}>
                    {loading ? <span className="loading-dots"><span/><span/><span/></span> : "Get Feedback"}
                  </button>
                </div>
                {(aiText || loading) && (
                  <div className="ai-response">
                    <div className="ai-response-label">Coach Feedback</div>
                    <div className="ai-response-text">
                      {aiText}
                      {loading && !aiText && <span className="loading-dots"><span/><span/><span/></span>}
                      {loading && aiText && <span className="streaming-cursor" />}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PracticeSection() {
  const [active, setActive] = useState(null);

  if (active === "math") return <div><button className="btn btn-ghost" style={{marginBottom:24}} onClick={()=>setActive(null)}>← Back</button><MathDrills /></div>;
  if (active === "full-case") return <div><button className="btn btn-ghost" style={{marginBottom:24}} onClick={()=>setActive(null)}>← Back</button><FullCasePrep /></div>;
  if (active === "market-sizing") return (
    <div>
      <button className="btn btn-ghost" style={{marginBottom:24}} onClick={()=>setActive(null)}>← Back</button>
      <AIExercise
        title="Market Sizing"
        tag="Practice"
        placeholder="Walk through your estimate step by step — start with segmentation, state your assumptions clearly..."
        systemPrompt="You are an MBB consulting coach evaluating market sizing responses. Assess structure, assumption quality, arithmetic, and communication."
        buildPrompt="Generate one specific market sizing question for an MBB consulting interview. Example style: 'Estimate the annual market size for electric scooter rentals in London.' Be specific and interesting."
      />
    </div>
  );
  if (active === "framework") return (
    <div>
      <button className="btn btn-ghost" style={{marginBottom:24}} onClick={()=>setActive(null)}>← Back</button>
      <AIExercise
        title="Framework Builder"
        tag="Practice"
        placeholder="Walk through your opening structure — state your framework, label the buckets, explain your logic..."
        systemPrompt="You are an MBB consulting coach evaluating how candidates structure case prompts. Assess MECE-ness, relevance, hypothesis orientation, and communication clarity."
        buildPrompt="Generate one case prompt for an MBB consulting interview that would require the candidate to build a structured framework. Pick randomly from: profitability decline, market entry, growth strategy, competitive response. Be specific with the client and situation."
      />
    </div>
  );
  if (active === "brainstorming") return (
    <div>
      <button className="btn btn-ghost" style={{marginBottom:24}} onClick={()=>setActive(null)}>← Back</button>
      <AIExercise
        title="Brainstorming"
        tag="Practice"
        placeholder="List your MECE buckets and the ideas within each — be exhaustive but organized..."
        systemPrompt="You are an MBB consulting coach evaluating brainstorming responses. Assess MECE structure, creativity, comprehensiveness, and prioritization instincts."
        buildPrompt="Generate one brainstorming prompt for an MBB consulting interview. Example: 'What are all the ways a retail bank could increase non-interest revenue?' Be specific."
      />
    </div>
  );
  if (active === "case-math") return (
    <div>
      <button className="btn btn-ghost" style={{marginBottom:24}} onClick={()=>setActive(null)}>← Back</button>
      <AIExercise
        title="Case Math"
        tag="Practice"
        placeholder="Show your work step by step — state the formula, plug in numbers, sanity check your answer..."
        systemPrompt="You are an MBB consulting coach evaluating case math responses. Assess accuracy, structured approach, and ability to communicate math clearly."
        buildPrompt="Generate one case math problem for an MBB consulting interview. Could be break-even analysis, payback period, market share calculation, or profitability math. Include specific numbers. Keep it solvable in ~3 minutes."
      />
    </div>
  );

  return (
    <div>
      <div className="module-tag">Practice</div>
      <div className="module-title">Practice Modules</div>
      <div className="module-subtitle">Choose what to work on. Each module is AI-powered with real-time feedback.</div>
      <div className="practice-grid">
        {PRACTICE_ITEMS.map((item) => (
          <div key={item.id} className="practice-card" onClick={() => setActive(item.id)}>
            <div className="practice-card-icon">{item.icon}</div>
            <div className="practice-card-title">{item.title}</div>
            <div className="practice-card-desc">{item.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("theory");
  const [theoryModule, setTheoryModule] = useState("profitability");

  const TABS = [
    { id: "theory", label: "Theory", icon: "◈" },
    { id: "practice", label: "Practice", icon: "◎" },
    { id: "fit", label: "Fit & Story", icon: "◇" },
  ];

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <nav className="topnav">
          <div className="logo">CASE<span>PREP</span></div>
          <div className="tabs">
            {TABS.map((t) => (
              <button key={t.id} className={`tab ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
                <span className="tab-icon">{t.icon}</span>
                {t.label}
              </button>
            ))}
          </div>
        </nav>

        <div className="content">
          {tab === "theory" && (
            <>
              <aside className="sidebar">
                {Object.entries(THEORY_MODULES).map(([section, items]) => (
                  <div className="sidebar-section" key={section}>
                    <div className="sidebar-label">{section}</div>
                    {items.map((item) => (
                      <button
                        key={item.id}
                        className={`sidebar-item ${theoryModule === item.id ? "active" : ""}`}
                        onClick={() => setTheoryModule(item.id)}
                      >
                        <span className="sidebar-dot" />
                        {item.label}
                      </button>
                    ))}
                  </div>
                ))}
              </aside>
              <main className="main">
                <TheoryModule id={theoryModule} />
              </main>
            </>
          )}

          {tab === "practice" && (
            <main className="main">
              <PracticeSection />
            </main>
          )}

          {tab === "fit" && (
            <main className="main">
              <FitSection />
            </main>
          )}
        </div>
      </div>
    </>
  );
}

export function generateMathProblem() {
  const types = ['pct-of', 'pct-change', 'multiply', 'divide', 'cagr', 'breakeven'];
  const type = types[Math.floor(Math.random() * types.length)];

  if (type === 'pct-of') {
    const pcts = [5, 10, 15, 20, 25, 30, 40, 50, 75];
    const bases = [120, 240, 360, 480, 800, 1200, 1600, 2400];
    const p = pcts[Math.floor(Math.random() * pcts.length)];
    const b = bases[Math.floor(Math.random() * bases.length)];
    return { question: `${p}% of ${b.toLocaleString()}`, answer: (p * b) / 100, type: 'percentage' };
  }
  if (type === 'pct-change') {
    const from = [80, 120, 150, 200, 250, 400, 500][Math.floor(Math.random() * 7)];
    const toR = Math.round(from * [1.1, 1.2, 1.25, 0.8, 0.9][Math.floor(Math.random() * 5)]);
    return {
      question: `${from} → ${toR}\n% change?`,
      answer: Math.round(((toR - from) / from) * 100),
      type: 'percentage',
    };
  }
  if (type === 'multiply') {
    const a = [12, 14, 16, 18, 22, 24, 36][Math.floor(Math.random() * 7)];
    const b = [15, 25, 35, 45, 55, 75][Math.floor(Math.random() * 6)];
    return { question: `${a} × ${b}`, answer: a * b, type: 'multiplication' };
  }
  if (type === 'divide') {
    const divisors = [4, 5, 8, 10, 12, 15, 20, 25];
    const d = divisors[Math.floor(Math.random() * divisors.length)];
    const result = [15, 20, 25, 30, 36, 40, 48, 60][Math.floor(Math.random() * 8)];
    return { question: `${d * result} ÷ ${d}`, answer: result, type: 'division' };
  }
  if (type === 'breakeven') {
    const fixed = [1.2, 2.4, 3.6][Math.floor(Math.random() * 3)];
    const contrib = [40, 50, 60, 80][Math.floor(Math.random() * 4)];
    const units = Math.round((fixed * 1e6) / contrib);
    return {
      question: `Fixed costs $${fixed}M, contribution $${contrib}/unit.\nBreak-even units?`,
      answer: units,
      tolerance: Math.max(50, units * 0.02),
      type: 'break-even',
    };
  }
  const rates = [5, 7, 10, 12, 15, 20];
  const years = [3, 4, 5];
  const r = rates[Math.floor(Math.random() * rates.length)];
  const y = years[Math.floor(Math.random() * years.length)];
  const start = [100, 200, 400][Math.floor(Math.random() * 3)];
  const end = Math.round(start * Math.pow(1 + r / 100, y));
  return {
    question: `${start} → ${end} in ${y}yr\nApprox CAGR?`,
    answer: r,
    tolerance: 3,
    type: 'cagr',
  };
}

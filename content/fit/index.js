const mckPillar = (id, label, count) => ({
  id,
  label,
  questions: Array.from({ length: count }, (_, i) => ({
    id: `${id}-${i + 1}`,
    text: null,
  })),
});

export const FIT_FIRMS = ['McKinsey', 'BCG', 'Bain', 'General'];

const patchSamples = (questions, samples) =>
  questions.map((q, i) => (samples[i] ? { ...q, text: samples[i] } : q));

export const FIT_DATA = {
  McKinsey: {
    pillars: [
      {
        ...mckPillar('leadership', 'Leadership', 6),
        questions: patchSamples(mckPillar('leadership', 'Leadership', 6).questions, [
          'Tell me about a time you led a team through a significant challenge.',
          'Describe a situation where you had to influence without authority.',
        ]),
      },
      mckPillar('connection', 'Connection (Personal Impact)', 6),
      mckPillar('drive', 'Entrepreneurial Drive', 6),
      mckPillar('growth', 'Growth', 6),
    ],
    flat: null,
  },
  BCG: {
    pillars: null,
    flat: patchSamples(
      Array.from({ length: 15 }, (_, i) => ({ id: `bcg-${i + 1}`, text: null })),
      ['Why consulting, and why BCG specifically?']
    ),
  },
  Bain: {
    pillars: null,
    flat: patchSamples(
      Array.from({ length: 15 }, (_, i) => ({ id: `bain-${i + 1}`, text: null })),
      ['Why Bain over other consulting firms?']
    ),
  },
  General: {
    pillars: null,
    flat: patchSamples(
      Array.from({ length: 10 }, (_, i) => ({ id: `gen-${i + 1}`, text: null })),
      ['Why consulting?']
    ),
  },
};

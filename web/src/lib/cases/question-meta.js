/** @param {object} question */
export function hasGivenData(question) {
  if (question?.has_given_data != null) return Boolean(question.has_given_data);
  return Boolean(question?.given_data);
}

/** @param {object} question */
export function hasOfficialSolution(question) {
  if (question?.has_official_solution != null) return Boolean(question.has_official_solution);
  return Boolean(
    question?.worked_solution?.trim?.() ||
      question?.worked_solution ||
      question?.good_answer ||
      question?.better_answer
  );
}

/** @returns {'official' | 'outline'} */
export function gradingMode(question) {
  return hasOfficialSolution(question) ? 'official' : 'outline';
}

/** @param {object} question */
export function questionBadges(question) {
  const badges = [];
  const type = question.type?.replace(/_/g, ' ') ?? 'question';
  badges.push(type);
  if (hasGivenData(question)) badges.push('Data available');
  if (hasOfficialSolution(question)) badges.push('Official solution');
  else badges.push('Outline grading');
  return badges;
}

/** @param {object[]} questions */
export function caseQuestionStats(questions) {
  const total = questions.length;
  const withSolution = questions.filter((q) => hasOfficialSolution(q)).length;
  const withData = questions.filter((q) => hasGivenData(q)).length;
  return { total, withSolution, withData, outlineOnly: total - withSolution };
}

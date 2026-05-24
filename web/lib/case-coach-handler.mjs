import {
  buildAskQuestionPrompt,
  buildGradeAnswerPrompt,
  formatGivenData,
  gradingCoachSystem,
} from '../../content/lib/case-grading.js';
import { streamOpenAIToResponse } from './chat-handler.mjs';
import { getCaseById, getQuestion } from './case-store.mjs';

/**
 * @param {Record<string, unknown>} body
 * @param {import('http').ServerResponse} res
 */
export async function handleCaseCoachPost(body, res) {
  const { action, caseId, questionNumber, candidateAnswer, userQuestion, dataReleased } = body ?? {};

  if (!caseId || questionNumber == null) {
    res.status(400).json({ error: 'caseId and questionNumber required' });
    return;
  }

  let caseData;
  let question;
  try {
    caseData = getCaseById(String(caseId));
    question = getQuestion(caseData, questionNumber);
  } catch (e) {
    res.status(404).json({ error: e.message });
    return;
  }

  if (action === 'release-data') {
    res.status(200).json({
      givenData: question.given_data ?? null,
      formatted: formatGivenData(question.given_data),
    });
    return;
  }

  if (action === 'reveal') {
    res.status(200).json({
      worked_solution: question.worked_solution ?? null,
      good_answer: question.good_answer ?? null,
      better_answer: question.better_answer ?? null,
    });
    return;
  }

  let prompt;
  if (action === 'grade') {
    if (!candidateAnswer?.trim()) {
      res.status(400).json({ error: 'candidateAnswer required' });
      return;
    }
    prompt = buildGradeAnswerPrompt(caseData, question, String(candidateAnswer).trim());
  } else if (action === 'ask') {
    if (!userQuestion?.trim()) {
      res.status(400).json({ error: 'userQuestion required' });
      return;
    }
    prompt = buildAskQuestionPrompt(caseData, question, String(userQuestion).trim(), {
      dataReleased: Boolean(dataReleased),
    });
  } else if (action === 'hint') {
    prompt = buildAskQuestionPrompt(caseData, question, 'I need a hint.', {
      hintOnly: true,
      dataReleased: Boolean(dataReleased),
    });
  } else {
    res.status(400).json({ error: 'action must be grade, ask, hint, release-data, or reveal' });
    return;
  }

  await streamOpenAIToResponse(
    [{ role: 'user', content: prompt }],
    gradingCoachSystem(),
    900,
    res
  );
}

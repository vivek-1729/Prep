import { dbRowToQuestion } from '@content/lib/theory-quiz-schema.js';
import { getDeviceId } from './device-id.js';
import { CASE_GOAL, isSupabaseConfigured, supabase } from './supabase';
import { FRAMEWORK_COUNT } from './theory';

export { CASE_GOAL };

export async function fetchContentTable(table) {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase.from(table).select('*');
  if (error) throw error;
  return data ?? [];
}

export async function recordFrameworkVisit(frameworkId) {
  if (!isSupabaseConfigured) return;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from('frameworks_progress').upsert(
    {
      user_id: user.id,
      framework_id: frameworkId,
      last_visited_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,framework_id' }
  );
}

export async function fetchFrameworkProgress(frameworkId) {
  if (!isSupabaseConfigured) return null;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from('frameworks_progress')
    .select('marked_learned, last_visited_at')
    .eq('user_id', user.id)
    .eq('framework_id', frameworkId)
    .maybeSingle();
  return data;
}

export async function setFrameworkLearned(frameworkId, learned) {
  if (!isSupabaseConfigured) return;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const { error } = await supabase.from('frameworks_progress').upsert(
    {
      user_id: user.id,
      framework_id: frameworkId,
      marked_learned: learned,
      last_visited_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,framework_id' }
  );
  if (error) throw error;
}

export async function saveMathScore({ problemType, correct, timeTakenSeconds }) {
  if (!isSupabaseConfigured) return;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const { error } = await supabase.from('math_scores').insert({
    user_id: user.id,
    problem_type: problemType,
    correct,
    time_taken_seconds: timeTakenSeconds,
  });
  if (error) throw error;
}

export async function fetchTheoryQuizQuestions(moduleId) {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('theory_quiz_questions')
    .select('*')
    .eq('module_id', moduleId)
    .eq('active', true)
    .order('id');
  if (error) throw error;
  return (data ?? []).map(dbRowToQuestion);
}

export async function saveFrameworkQuizAttempt({
  moduleId,
  questionId,
  questionSource,
  questionSnapshot,
  responseText,
  selectedIndex,
  correct,
  aiFeedback,
}) {
  if (!isSupabaseConfigured) return;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const { error } = await supabase.from('framework_quiz_attempts').insert({
    user_id: user.id,
    module_id: moduleId,
    question_id: questionId ?? null,
    question_source: questionSource,
    question_snapshot: questionSnapshot ?? null,
    response_text: responseText ?? null,
    selected_index: selectedIndex ?? null,
    correct,
    ai_feedback: aiFeedback ?? null,
  });
  if (error) throw error;
}

export async function savePracticeSession({
  exerciseType,
  sourceId,
  promptUsed,
  responseText,
  aiFeedback,
}) {
  if (!isSupabaseConfigured) return;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const { error } = await supabase.from('practice_sessions').insert({
    user_id: user.id,
    exercise_type: exerciseType,
    source_id: sourceId ?? null,
    prompt_used: promptUsed ?? null,
    response_text: responseText,
    ai_feedback: aiFeedback ?? null,
  });
  if (error) throw error;
}

export async function saveFitResponse({ firm, question, responseText, aiFeedback }) {
  if (!isSupabaseConfigured) return;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  const { error } = await supabase.from('fit_responses').insert({
    user_id: user.id,
    firm,
    question,
    response_text: responseText,
    ai_feedback: aiFeedback ?? null,
  });
  if (error) throw error;
}

export async function upsertCaseQuestionAttempt({ caseId, questionNumber, mode }) {
  if (!isSupabaseConfigured) return;
  const deviceId = getDeviceId();
  const now = new Date().toISOString();
  const { error } = await supabase.from('case_question_attempts').upsert(
    {
      device_id: deviceId,
      case_id: caseId,
      question_number: questionNumber,
      last_mode: mode,
      updated_at: now,
    },
    { onConflict: 'device_id,case_id,question_number' }
  );
  if (error) throw error;
}

export async function fetchCaseQuestionAttempts(caseId) {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('case_question_attempts')
    .select('case_id, question_number, last_mode, updated_at, created_at')
    .eq('device_id', getDeviceId())
    .eq('case_id', caseId)
    .order('question_number');
  if (error) throw error;
  return data ?? [];
}

export async function fetchAllCaseQuestionAttempts() {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('case_question_attempts')
    .select('case_id, question_number, last_mode, updated_at, created_at')
    .eq('device_id', getDeviceId())
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

/** @returns {Promise<{ casesTouched: number, questionsAttempted: number, byCase: Record<string, number> }>} */
export async function fetchCaseQuestionProgressSummary() {
  const rows = await fetchAllCaseQuestionAttempts();
  const byCase = {};
  for (const row of rows) {
    byCase[row.case_id] = (byCase[row.case_id] ?? 0) + 1;
  }
  return {
    casesTouched: Object.keys(byCase).length,
    questionsAttempted: rows.length,
    byCase,
  };
}

export async function saveCaseSession({
  mode,
  caseId,
  transcript,
  feedback,
  durationSeconds,
}) {
  if (!isSupabaseConfigured) return null;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase
    .from('case_sessions')
    .insert({
      user_id: user.id,
      mode,
      case_id: caseId ?? null,
      transcript: transcript ?? [],
      feedback: feedback ?? null,
      duration_seconds: durationSeconds ?? null,
    })
    .select('id')
    .single();
  if (error) throw error;
  return data?.id;
}

function emptyMathSparkline() {
  const sparkline = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    sparkline.push({ date: d.toISOString().slice(0, 10), accuracy: null });
  }
  return sparkline;
}

export async function fetchProgressStats() {
  const caseQuestion = isSupabaseConfigured
    ? await fetchCaseQuestionProgressSummary().catch(() => ({
        casesTouched: 0,
        questionsAttempted: 0,
        byCase: {},
      }))
    : { casesTouched: 0, questionsAttempted: 0, byCase: {} };

  if (!isSupabaseConfigured) {
    return {
      casesCompleted: 0,
      casesGoal: CASE_GOAL,
      casesThisWeek: 0,
      casesAllTime: 0,
      frameworksLearned: 0,
      frameworksTotal: FRAMEWORK_COUNT,
      fitByFirm: {},
      mathSparkline: emptyMathSparkline(),
      caseQuestion,
    };
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return {
      casesCompleted: 0,
      casesGoal: CASE_GOAL,
      casesThisWeek: 0,
      casesAllTime: 0,
      frameworksLearned: 0,
      frameworksTotal: FRAMEWORK_COUNT,
      fitByFirm: {},
      mathSparkline: emptyMathSparkline(),
      caseQuestion,
    };
  }

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekIso = weekAgo.toISOString();

  const [
    casesRes,
    casesWeekRes,
    mathRes,
    frameworksRes,
    fitRes,
    caseCountRes,
  ] = await Promise.all([
    supabase
      .from('case_sessions')
      .select('id, case_id, created_at')
      .eq('user_id', user.id)
      .in('mode', ['guided', 'free']),
    supabase
      .from('case_sessions')
      .select('id')
      .eq('user_id', user.id)
      .in('mode', ['guided', 'free'])
      .gte('created_at', weekIso),
    supabase
      .from('math_scores')
      .select('correct, created_at')
      .eq('user_id', user.id)
      .gte('created_at', weekIso)
      .order('created_at', { ascending: true }),
    supabase
      .from('frameworks_progress')
      .select('framework_id, marked_learned')
      .eq('user_id', user.id)
      .eq('marked_learned', true),
    supabase.from('fit_responses').select('firm').eq('user_id', user.id),
    supabase
      .from('case_sessions')
      .select('case_id')
      .eq('user_id', user.id)
      .in('mode', ['guided', 'free'])
      .not('case_id', 'is', null),
  ]);

  const distinctCases = new Set(
    (caseCountRes.data ?? []).map((r) => r.case_id).filter(Boolean)
  );

  const fitByFirm = {};
  for (const row of fitRes.data ?? []) {
    fitByFirm[row.firm] = (fitByFirm[row.firm] ?? 0) + 1;
  }

  const mathByDay = {};
  for (const row of mathRes.data ?? []) {
    const day = row.created_at.slice(0, 10);
    if (!mathByDay[day]) mathByDay[day] = { correct: 0, total: 0 };
    mathByDay[day].total += 1;
    if (row.correct) mathByDay[day].correct += 1;
  }

  const sparkline = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const bucket = mathByDay[key];
    sparkline.push({
      date: key,
      accuracy: bucket ? Math.round((bucket.correct / bucket.total) * 100) : null,
    });
  }

  return {
    casesCompleted: distinctCases.size,
    casesGoal: CASE_GOAL,
    casesAllTime: casesRes.data?.length ?? 0,
    casesThisWeek: casesWeekRes.data?.length ?? 0,
    frameworksLearned: frameworksRes.data?.length ?? 0,
    frameworksTotal: FRAMEWORK_COUNT,
    fitByFirm,
    mathSparkline: sparkline,
    caseQuestion,
  };
}

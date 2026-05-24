import { useCallback, useEffect, useState } from 'react';
import {
  fetchAllCaseAttemptsGrouped,
  fetchCaseAttemptsMap,
  recordQuestionAttempt,
} from '../lib/cases/question-attempts';

/**
 * @param {string | null | undefined} caseId
 */
export function useCaseQuestionAttempts(caseId) {
  const [attempts, setAttempts] = useState({});
  const [loading, setLoading] = useState(Boolean(caseId));

  const refresh = useCallback(async () => {
    if (!caseId) {
      setAttempts({});
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const map = await fetchCaseAttemptsMap(caseId);
      setAttempts(map);
    } catch (e) {
      console.error('Failed to load question attempts', e);
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const record = useCallback(
    async (questionNumber, meta) => {
      if (!caseId) return;
      await recordQuestionAttempt(caseId, questionNumber, meta);
      await refresh();
    },
    [caseId, refresh]
  );

  return { attempts, loading, refresh, record };
}

/** @returns {{ byCase: Record<string, Record<string, { mode: string, at: string }>>, loading: boolean, refresh: () => Promise<void> }} */
export function useAllCaseQuestionAttempts() {
  const [byCase, setByCase] = useState({});
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setByCase(await fetchAllCaseAttemptsGrouped());
    } catch (e) {
      console.error('Failed to load all question attempts', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { byCase, loading, refresh };
}

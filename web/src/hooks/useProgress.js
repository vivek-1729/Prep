import { useCallback, useEffect, useState } from 'react';
import { fetchProgressStats } from '../lib/db';
import { isSupabaseConfigured } from '../lib/supabase';

export function useProgress() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setStats(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await fetchProgressStats();
      setStats(data);
    } catch (e) {
      console.error('Progress fetch failed', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { stats, loading, refresh };
}

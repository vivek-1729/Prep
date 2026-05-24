import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

/** Load cases and content banks from Supabase when env is set; else local JSON. */
export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey)
  : null;

export const CASE_GOAL = Number(import.meta.env.VITE_CASE_GOAL) || 25;

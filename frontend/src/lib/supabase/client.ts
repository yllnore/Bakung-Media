import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Validate if environment variables are missing or are default placeholders
const isUrlPlaceholder = !supabaseUrl || supabaseUrl.includes('your-project-id') || supabaseUrl === '';
const isKeyPlaceholder = !supabaseAnonKey || supabaseAnonKey.includes('your-anon-key') || supabaseAnonKey === '';

export const isSupabaseConfigured = Boolean(!isUrlPlaceholder && !isKeyPlaceholder);

if (!isSupabaseConfigured) {
  console.error('[supabase-client] Supabase environment variables are missing or misconfigured!');
  if (isUrlPlaceholder) {
    console.error(`[supabase-client] Invalid NEXT_PUBLIC_SUPABASE_URL: "${supabaseUrl || 'MISSING'}"`);
  }
  if (isKeyPlaceholder) {
    console.error(`[supabase-client] Invalid NEXT_PUBLIC_SUPABASE_ANON_KEY: "${supabaseAnonKey ? 'PLACEHOLDER' : 'MISSING'}"`);
  }
}

export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null as any;


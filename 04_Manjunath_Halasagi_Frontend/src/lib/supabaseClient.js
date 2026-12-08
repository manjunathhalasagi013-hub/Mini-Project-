import { createClient } from '@supabase/supabase-js';

// Read public Supabase configuration from Vite environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Validate configuration
const missingVars = [];
if (!supabaseUrl) missingVars.push('VITE_SUPABASE_URL');
if (!supabasePublishableKey) missingVars.push('VITE_SUPABASE_PUBLISHABLE_KEY');

export const isSupabaseConfigured = missingVars.length === 0;

if (!isSupabaseConfigured) {
  console.error(
    `[FraudShield AI] Supabase configuration error: Missing required environment variable(s): ${missingVars.join(', ')}.\n` +
    'Please define VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your 04_Manjunath_Halasagi_Frontend/.env file.'
  );
}

// Initialize and export reusable Supabase client
// When environment variables are missing, a Proxy provides a helpful error on invocation without crashing module evaluation.
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : new Proxy({}, {
      get(_target, prop) {
        throw new Error(
          `[FraudShield AI] Cannot access Supabase client property '${String(prop)}' because ` +
          `required environment variable(s) (${missingVars.join(', ')}) are missing in .env.`
        );
      },
    });

export default supabase;


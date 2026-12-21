import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabasePublishableKey &&
    !supabasePublishableKey.includes('PASTE_YOUR')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey)
  : null;

const allowedEmailsRaw = import.meta.env.VITE_ALLOWED_EMAILS?.trim() || '';
const allowedEmails = allowedEmailsRaw
  ? allowedEmailsRaw
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  : [];

/**
 * Optional frontend email allowlist.
 * Leave VITE_ALLOWED_EMAILS blank to rely on Google OAuth "Test Users" mode.
 * Always enforce access control on the backend / RLS for sensitive data.
 */
export function isEmailAllowed(email) {
  if (allowedEmails.length === 0) return true;
  if (!email) return false;
  return allowedEmails.includes(email.trim().toLowerCase());
}

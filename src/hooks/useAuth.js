import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, jyosDb, supabase } from '../lib/supabase';

export function useAuth(onNotify) {
  const [user, setUser] = useState(null);
  const [allowedProfile, setAllowedProfile] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [authMessage, setAuthMessage] = useState('');

  useEffect(() => {
    if (!supabase || !jyosDb) {
      setLoading(false);
      return undefined;
    }

    let active = true;

    async function handleSession(session) {
      if (!active) return;

      if (!session?.user) {
        setUser(null);
        setAllowedProfile(null);
        setLoading(false);
        return;
      }

      const email = (session.user.email?.trim() || '').toLowerCase();
      const { data, error } = await jyosDb
        .from('allowed_users')
        .select('email, display_name, role')
        .eq('email', email)
        .maybeSingle();

      if (!active) return;

      if (error) {
        console.warn('Allowlist check failed:', error.message);
        await supabase.auth.signOut();
        if (!active) return;
        const msg =
          'Could not verify your access right now. Please try again later.';
        setUser(null);
        setAllowedProfile(null);
        setAuthMessage(msg);
        onNotify?.(msg);
        setLoading(false);
        return;
      }

      if (!data) {
        await supabase.auth.signOut();
        if (!active) return;
        const msg = `Access denied: ${email} is not on the authorized family list.`;
        setUser(null);
        setAllowedProfile(null);
        setAuthMessage(msg);
        onNotify?.(msg);
        setLoading(false);
        return;
      }

      setAuthMessage('');
      setUser(session.user);
      setAllowedProfile(data);
      setLoading(false);
    }

    supabase.auth.getSession().then(({ data, error }) => {
      if (error && active) {
        setAuthMessage('Could not check your sign-in session.');
        setLoading(false);
        return;
      }
      handleSession(data?.session ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      handleSession(session);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [onNotify]);

  const signInWithGoogle = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      const msg =
        'Sign-in is currently unavailable. Please contact the site administrator.';
      setAuthMessage(msg);
      onNotify?.(msg);
      return;
    }

    setAuthMessage('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}${window.location.pathname}`,
      },
    });

    if (error) {
      setAuthMessage(error.message);
      onNotify?.(error.message);
    }
  }, [onNotify]);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      setAuthMessage(error.message);
      onNotify?.(error.message);
      return;
    }
    setUser(null);
    setAllowedProfile(null);
    setAuthMessage('');
    onNotify?.('Signed out.');
  }, [onNotify]);

  const displayName =
    allowedProfile?.display_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    '';

  return {
    user,
    allowedProfile,
    displayName,
    loading,
    authMessage,
    isSupabaseConfigured,
    signInWithGoogle,
    signOut,
  };
}

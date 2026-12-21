import { useCallback, useEffect, useState } from 'react';
import { isEmailAllowed, isSupabaseConfigured, supabase } from '../lib/supabase';

export function useAuth(onNotify) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [authMessage, setAuthMessage] = useState('');

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return undefined;
    }

    let active = true;

    async function handleSession(session) {
      if (!active) return;

      if (!session?.user) {
        setUser(null);
        setLoading(false);
        return;
      }

      if (!isEmailAllowed(session.user.email)) {
        await supabase.auth.signOut();
        if (!active) return;
        const msg = 'Access is restricted to authorized family accounts.';
        setUser(null);
        setAuthMessage(msg);
        onNotify?.(msg);
        setLoading(false);
        return;
      }

      setAuthMessage('');
      setUser(session.user);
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
        'Add your full sb_publishable_... key to VITE_SUPABASE_PUBLISHABLE_KEY in .env (and Cloudflare env vars) to enable Google sign-in.';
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
    setAuthMessage('');
    onNotify?.('Signed out.');
  }, [onNotify]);

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    '';

  return {
    user,
    displayName,
    loading,
    authMessage,
    isSupabaseConfigured,
    signInWithGoogle,
    signOut,
  };
}

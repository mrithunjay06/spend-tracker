import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

const NAME_CACHE_PREFIX = 'spendpulse_display_name_';

function getCachedDisplayName(userId?: string): string {
  if (!userId) return '';
  try {
    return (localStorage.getItem(`${NAME_CACHE_PREFIX}${userId}`) ?? '').trim();
  } catch {
    return '';
  }
}

function setCachedDisplayName(userId: string | undefined, name: string) {
  if (!userId || !name.trim()) return;
  try {
    localStorage.setItem(`${NAME_CACHE_PREFIX}${userId}`, name.trim());
  } catch {
    // Ignore storage errors
  }
}

export function extractDisplayName(user: User | null): string {
  if (!user) return '';
  const meta = user.user_metadata ?? {};
  const raw =
    meta.display_name ?? meta.full_name ?? meta.name ?? meta.preferred_username;
  const fromMeta = typeof raw === 'string' ? raw.trim() : '';
  if (fromMeta) {
    setCachedDisplayName(user.id, fromMeta);
    return fromMeta;
  }
  return getCachedDisplayName(user.id);
}

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  displayName: string;
  loading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (
    email: string,
    password: string,
    displayName: string
  ) => Promise<{ error: string | null; needsConfirmation: boolean }>;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  updateDisplayName: (name: string) => Promise<{ error: string | null }>;
  updatePassword: (password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const currentSession = data.session ?? null;
      setSession(currentSession);
      setUser(currentSession?.user ?? null);

      if (currentSession && supabase) {
        const { data: userData } = await supabase.auth.getUser();
        if (mounted && userData.user) {
          setUser(userData.user);
        }
      }

      if (mounted) {
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      if (nextSession?.user) {
        setUser(nextSession.user);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) return { error: error.message };
    if (data.session) setSession(data.session);
    if (data.user) {
      setUser(data.user);
      extractDisplayName(data.user);
    }
    return { error: null };
  };

  const signUp = async (
    email: string,
    password: string,
    displayName: string
  ) => {
    if (!supabase) {
      return { error: 'Supabase is not configured.', needsConfirmation: false };
    }
    const cleanName = displayName.trim();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: cleanName,
          full_name: cleanName,
        },
      },
    });
    if (error) {
      return { error: error.message, needsConfirmation: false };
    }
    if (data.user?.id && cleanName) {
      setCachedDisplayName(data.user.id, cleanName);
    }
    const needsConfirmation = Boolean(data.user && !data.session);
    return { error: null, needsConfirmation };
  };

  const signInWithGoogle = async () => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    });
    return { error: error ? error.message : null };
  };

  const updateDisplayName = async (name: string) => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const cleanName = name.trim();
    if (!cleanName) return { error: 'Please enter a username.' };

    const { data, error } = await supabase.auth.updateUser({
      data: {
        display_name: cleanName,
        full_name: cleanName,
      },
    });
    if (error) return { error: error.message };

    const updatedUser = data.user ?? user;
    if (updatedUser) {
      setCachedDisplayName(updatedUser.id, cleanName);
      setUser(updatedUser);
    }

    const { data: refreshed } = await supabase.auth.refreshSession();
    if (refreshed.session) setSession(refreshed.session);
    if (refreshed.user) setUser(refreshed.user);

    return { error: null };
  };

  const updatePassword = async (password: string) => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.updateUser({ password });
    return { error: error ? error.message : null };
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        displayName: extractDisplayName(user),
        loading,
        isConfigured: isSupabaseConfigured,
        signIn,
        signUp,
        signInWithGoogle,
        updateDisplayName,
        updatePassword,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

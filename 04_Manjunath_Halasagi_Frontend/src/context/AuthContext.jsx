import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const AuthContext = createContext({
  user: null,
  session: null,
  isAuthenticated: false,
  isLoading: true,
  isConfigured: false,
  login: async () => ({ success: false, error: new Error('Auth not initialized') }),
  logout: async () => ({ success: false }),
  register: async () => ({ success: false, error: new Error('Auth not initialized') }),
});

/**
 * Format raw Supabase user object with convenient display attributes
 * while preserving complete raw user metadata and identity properties.
 */
const formatUser = (supabaseUser) => {
  if (!supabaseUser) return null;
  const meta = supabaseUser.user_metadata || {};
  const email = supabaseUser.email || '';
  const name =
    meta.full_name ||
    meta.name ||
    (email.includes('@')
      ? email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
      : 'SecOps Analyst');
  const role = meta.role || 'SecOps Analyst';
  const org = meta.org || meta.institution || 'Citadel Risk Operations';

  return {
    ...supabaseUser,
    id: supabaseUser.id,
    email: supabaseUser.email,
    name,
    role,
    org,
    avatar: meta.avatar_url || null,
    user_metadata: meta,
  };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Derived authentication status strictly tied to active cryptographic session & user
  const isAuthenticated = Boolean(session && user);

  useEffect(() => {
    // Fail-closed mode when Supabase credentials have not been configured
    if (!isSupabaseConfigured) {
      console.warn(
        '[FraudShield AI Auth] Supabase is not configured. Running in unauthenticated fail-closed mode.'
      );
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    // 1. Check existing session on provider initialization
    const initializeAuth = async () => {
      try {
        const { data: { session: existingSession }, error } = await supabase.auth.getSession();
        if (error) {
          console.error('[FraudShield AI Auth] Session retrieval error:', error.message);
        }
        if (isMounted) {
          if (existingSession?.user) {
            setSession(existingSession);
            setUser(formatUser(existingSession.user));
          } else {
            setSession(null);
            setUser(null);
          }
        }
      } catch (err) {
        console.error('[FraudShield AI Auth] Unexpected error during session check:', err);
        if (isMounted) {
          setSession(null);
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    initializeAuth();

    // 2. Subscribe to Supabase auth state change stream (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        if (!isMounted) return;
        if (currentSession?.user) {
          setSession(currentSession);
          setUser(formatUser(currentSession.user));
        } else {
          setSession(null);
          setUser(null);
        }
        setIsLoading(false);
      }
    );

    // 3. Clean up subscription on unmount
    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  /**
   * Real Supabase password-based authentication.
   * Does NOT store credentials in React state or localStorage.
   */
  const login = async (email, password) => {
    if (!isSupabaseConfigured) {
      const err = new Error(
        'Supabase client is not configured. Please define VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.'
      );
      console.error('[FraudShield AI Auth]', err.message);
      return { success: false, error: err };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { success: false, error };
      }

      if (data?.session?.user) {
        setSession(data.session);
        setUser(formatUser(data.session.user));
      }

      return { success: true, data };
    } catch (err) {
      console.error('[FraudShield AI Auth] Sign in error:', err);
      return { success: false, error: err };
    }
  };

  /**
   * Real Supabase user enrollment.
   * Supports both object-based details (formData) and standard parameters.
   */
  const register = async (detailsOrEmail, maybePassword, maybeOptions) => {
    if (!isSupabaseConfigured) {
      const err = new Error(
        'Supabase client is not configured. Please define VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.'
      );
      console.error('[FraudShield AI Auth]', err.message);
      return { success: false, error: err };
    }

    try {
      let email, password, options;
      if (typeof detailsOrEmail === 'object' && detailsOrEmail !== null) {
        email = detailsOrEmail.email;
        password = detailsOrEmail.password;
        options = {
          data: {
            full_name: detailsOrEmail.name,
            name: detailsOrEmail.name,
            role: detailsOrEmail.role || 'SecOps Tier 3',
            org: detailsOrEmail.org || 'Citadel Risk Operations',
          },
        };
      } else {
        email = detailsOrEmail;
        password = maybePassword;
        options = maybeOptions;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options,
      });

      if (error) {
        return { success: false, error };
      }

      if (data?.session?.user) {
        setSession(data.session);
        setUser(formatUser(data.session.user));
      }

      return { success: true, data };
    } catch (err) {
      console.error('[FraudShield AI Auth] Registration error:', err);
      return { success: false, error: err };
    }
  };

  /**
   * Real Supabase session termination.
   * Revokes remote session and clears all active credentials.
   */
  const logout = async () => {
    if (!isSupabaseConfigured) {
      setSession(null);
      setUser(null);
      return { success: true };
    }

    try {
      const { error } = await supabase.auth.signOut();
      setSession(null);
      setUser(null);
      if (error) {
        console.error('[FraudShield AI Auth] Sign out error:', error.message);
        return { success: false, error };
      }
      return { success: true };
    } catch (err) {
      setSession(null);
      setUser(null);
      return { success: false, error: err };
    }
  };

  /**
   * Dispatches genuine Supabase password recovery email.
   */
  const resetPasswordForEmail = async (email, redirectTo) => {
    if (!isSupabaseConfigured) {
      return { success: false, error: new Error('Supabase client is not configured.') };
    }
    try {
      const options = {};
      if (redirectTo) {
        options.redirectTo = redirectTo;
      }
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, options);
      if (error) return { success: false, error };
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err };
    }
  };

  /**
   * Updates user passphrase using active Supabase recovery session.
   */
  const updateUserPassword = async (newPassword) => {
    if (!isSupabaseConfigured) {
      return { success: false, error: new Error('Supabase client is not configured.') };
    }
    try {
      const { data, error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) return { success: false, error };
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err };
    }
  };

  /**
   * Verifies an email OTP code or cryptographic email token.
   */
  const verifyOtp = async (email, token, type = 'signup') => {
    if (!isSupabaseConfigured) {
      return { success: false, error: new Error('Supabase client is not configured.') };
    }
    try {
      const { data, error } = await supabase.auth.verifyOtp({ email, token, type });
      if (error) return { success: false, error };
      if (data?.session?.user) {
        setSession(data.session);
        setUser(formatUser(data.session.user));
      }
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err };
    }
  };

  /**
   * Resends confirmation email for unverified user accounts.
   */
  const resendVerificationEmail = async (email) => {
    if (!isSupabaseConfigured) {
      return { success: false, error: new Error('Supabase client is not configured.') };
    }
    try {
      const { data, error } = await supabase.auth.resend({ type: 'signup', email });
      if (error) return { success: false, error };
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isAuthenticated,
        isLoading,
        isConfigured: isSupabaseConfigured,
        login,
        logout,
        register,
        resetPasswordForEmail,
        updateUserPassword,
        verifyOtp,
        resendVerificationEmail,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

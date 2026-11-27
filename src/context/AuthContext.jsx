import React, { createContext, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { getCurrentUser, setCurrentUser as persistCurrentUser } from '../utils/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [role, setRole] = useState('citizen');
  const [approvalStatus, setApprovalStatus] = useState('approved');
  const [loading, setLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  // Helper to fetch user profile from public.profiles table
  const fetchProfile = async (userId, userMetadata = {}, userEmail = '') => {
    if (!isSupabaseConfigured) {
      const local = getCurrentUser();
      setRole(local.role || 'citizen');
      setApprovalStatus(local.approval_status || 'approved');
      setProfile(local);
      return local;
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error || !data) {
        // Fallback to user metadata if profiles table row has not been created yet
        const fallbackRole = userMetadata?.role === 'responder' ? 'responder' : 'citizen';
        const fallbackStatus = fallbackRole === 'responder' ? 'pending' : 'approved';
        const constructed = {
          id: userId,
          full_name: userMetadata?.full_name || userEmail.split('@')[0] || 'Citizen User',
          email: userEmail,
          phone_number: userMetadata?.phone_number || '',
          role: fallbackRole,
          approval_status: fallbackStatus,
          organization: userMetadata?.organization || '',
          badge_number: userMetadata?.badge_number || '',
          district: userMetadata?.district || 'Guwahati',
          state: userMetadata?.state || 'Assam',
          created_at: new Date().toISOString(),
        };
        setProfile(constructed);
        setRole(constructed.role);
        setApprovalStatus(constructed.approval_status);
        return constructed;
      }

      setProfile(data);
      setRole(data.role || 'citizen');
      setApprovalStatus(data.approval_status || 'approved');
      return data;
    } catch (err) {
      console.warn('[NER FLOODS] Error fetching profile from Supabase:', err);
      return null;
    }
  };

  // Subscribe to auth state changes and initial session check
  useEffect(() => {
    let mounted = true;

    async function initializeAuth() {
      try {
        if (!isSupabaseConfigured) {
          const localUser = getCurrentUser();
          if (mounted) {
            setProfile(localUser);
            setRole(localUser.role || 'citizen');
            setApprovalStatus(localUser.approval_status || 'approved');
            setLoading(false);
          }
          return;
        }

        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          console.warn('[NER FLOODS] Get session error:', error);
        }

        if (session?.user && mounted) {
          setUser(session.user);
          await fetchProfile(session.user.id, session.user.user_metadata, session.user.email);
        } else if (mounted) {
          setUser(null);
          setProfile(null);
          setRole('citizen');
          setApprovalStatus('approved');
        }
      } catch (err) {
        console.error('[NER FLOODS] Auth initialization error:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    initializeAuth();

    // Listen for auth events (SIGNED_IN, SIGNED_OUT, PASSWORD_RECOVERY, USER_UPDATED, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return;

        if (event === 'PASSWORD_RECOVERY') {
          setIsPasswordRecovery(true);
        }

        if (session?.user) {
          setUser(session.user);
          await fetchProfile(session.user.id, session.user.user_metadata, session.user.email);
        } else {
          setUser(null);
          setProfile(null);
          setRole('citizen');
          setApprovalStatus('approved');
        }
        setLoading(false);
      }
    );

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  // Login with email and password
  const login = async (email, password) => {
    if (!isSupabaseConfigured) {
      throw new Error(
        'Supabase is not configured yet. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file to enable live authentication.'
      );
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      if (error.message?.includes('Invalid login credentials')) {
        throw new Error('Invalid email or password. Please verify your credentials or register a new account.');
      }
      if (error.message?.includes('Email not confirmed')) {
        throw new Error('Email address not verified yet. Please check your inbox for the confirmation link.');
      }
      throw error;
    }

    setUser(data.user);
    const userProf = await fetchProfile(data.user.id, data.user.user_metadata, data.user.email);
    return { user: data.user, profile: userProf };
  };

  // Register new account (enforcing security rules: NEVER admin from client)
  const register = async (email, password, {
    fullName,
    phone,
    role: requestedRole,
    organization,
    badgeNumber,
    district,
    state,
  }) => {
    if (!isSupabaseConfigured) {
      throw new Error(
        'Supabase is not configured yet. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file to enable live registration.'
      );
    }

    // STRICT DEFENSE: Never allow client to register as 'admin'
    const safeRole = requestedRole === 'responder' ? 'responder' : 'citizen';
    const initialStatus = safeRole === 'responder' ? 'pending' : 'approved';

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          phone_number: phone.trim(),
          role: safeRole,
          approval_status: initialStatus,
          organization: safeRole === 'responder' ? organization : null,
          badge_number: safeRole === 'responder' ? badgeNumber : null,
          district: district || 'Guwahati',
          state: state || 'Assam',
        },
      },
    });

    if (error) {
      if (error.message?.includes('User already registered') || error.message?.includes('already been registered')) {
        throw new Error('An account with this email address already exists. Please sign in instead.');
      }
      if (error.message?.includes('Password should be at least')) {
        throw new Error('Password must be at least 8 characters long and contain letters and numbers.');
      }
      throw error;
    }

    // If user is returned and session is active (e.g. email confirm disabled), populate profile
    if (data?.user) {
      // Also attempt an upsert directly to public.profiles in case the database trigger isn't applied yet
      try {
        await supabase.from('profiles').upsert({
          id: data.user.id,
          full_name: fullName.trim(),
          email: email.trim(),
          phone_number: phone.trim(),
          role: safeRole,
          approval_status: initialStatus,
          organization: safeRole === 'responder' ? organization : null,
          badge_number: safeRole === 'responder' ? badgeNumber : null,
          district: district || 'Guwahati',
          state: state || 'Assam',
        });
      } catch (upsertErr) {
        // Trigger will handle or profile will be fetched on login
        console.debug('[NER FLOODS] Client profile provisioning notice:', upsertErr);
      }
    }

    return data;
  };

  // Logout
  const logout = async () => {
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.warn('[NER FLOODS] SignOut warning:', err);
      }
    }
    setUser(null);
    setProfile(null);
    setRole('citizen');
    setApprovalStatus('approved');

    // Reset local fallback to clean guest citizen
    const defaultCitizen = {
      id: 'CIT-8921',
      name: 'Guest Citizen',
      role: 'citizen',
      approval_status: 'approved',
      phone: '',
      district: 'Kamrup Metropolitan (Guwahati)',
      state: 'Assam',
    };
    persistCurrentUser(defaultCitizen);
  };

  // Request password reset email
  const resetPassword = async (email) => {
    if (!isSupabaseConfigured) {
      throw new Error(
        'Supabase is not configured yet. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file to enable password recovery.'
      );
    }

    const redirectUrl = `${window.location.origin}${window.location.pathname}`;

    const { data, error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: redirectUrl,
    });

    if (error) {
      throw error;
    }

    return data;
  };

  // Update password (used during password recovery or from user settings)
  const updateUserPassword = async (newPassword) => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase is not configured yet.');
    }

    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      throw error;
    }

    setIsPasswordRecovery(false);
    return data;
  };

  // Update user profile in public.profiles table (RLS protected)
  const updateProfile = async (updates) => {
    if (!isSupabaseConfigured) {
      // Local fallback
      const updated = { ...profile, ...updates };
      setProfile(updated);
      persistCurrentUser(updated);
      return updated;
    }

    if (!user) {
      throw new Error('No authenticated user session found.');
    }

    // Prevent client-side self-escalation to admin
    const sanitized = { ...updates };
    delete sanitized.role;
    delete sanitized.approval_status;
    delete sanitized.id;

    const { data, error } = await supabase
      .from('profiles')
      .update(sanitized)
      .eq('id', user.id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    setProfile(data);
    return data;
  };

  // Fast preset demo role switcher (for Evaluator showcase when testing without Supabase or mock)
  const switchDemoRole = (targetRole) => {
    let demoObj;
    if (targetRole === 'responder') {
      demoObj = {
        id: 'RESP-04',
        name: 'Insp. Bikash Sonowal',
        role: 'responder',
        approval_status: 'approved',
        badgeId: 'SDRF-BN-01-GUW',
        department: 'Assam SDRF Riverine Battalion',
        phone: '+91 94350 44222',
        district: 'Kamrup Metro',
        state: 'Assam',
        created_at: new Date(Date.now() - 86400000 * 45).toISOString(),
      };
    } else if (targetRole === 'admin') {
      demoObj = {
        id: 'ADM-99',
        name: 'Dr. R. Goswami',
        role: 'admin',
        approval_status: 'approved',
        department: 'ASDMA Emergency Operations Centre (EOC)',
        phone: '+91 361 223 7221',
        district: 'Dispur, Guwahati',
        state: 'Assam',
        created_at: new Date(Date.now() - 86400000 * 120).toISOString(),
      };
    } else {
      demoObj = {
        id: 'CIT-8921',
        name: 'Bhaben Kalita',
        role: 'citizen',
        approval_status: 'approved',
        district: 'Kamrup Metropolitan (Guwahati)',
        state: 'Assam',
        phone: '+91 94350 12890',
        created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
      };
    }

    setProfile(demoObj);
    setRole(demoObj.role);
    setApprovalStatus(demoObj.approval_status);
    persistCurrentUser(demoObj);
    return demoObj;
  };

  const value = {
    user,
    profile,
    role,
    approvalStatus,
    loading,
    isConfigured: isSupabaseConfigured,
    isPasswordRecovery,
    setIsPasswordRecovery,
    login,
    register,
    logout,
    resetPassword,
    updateUserPassword,
    updateProfile,
    switchDemoRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { AdminUser } from '../types/builder';

const DEMO_ADMIN_KEY = 'bsb_demo_admin_session';

export const authService = {
  async getCurrentAdmin(): Promise<AdminUser | null> {
    if (!isSupabaseConfigured || !supabase) {
      const raw = sessionStorage.getItem(DEMO_ADMIN_KEY);
      if (!raw) return null;
      try {
        return JSON.parse(raw) as AdminUser;
      } catch {
        return null;
      }
    }

    const { data: sessionData } = await supabase.auth.getSession();
    const user = sessionData.session?.user;
    if (!user) return null;

    const { data: profile, error } = await supabase
      .from('admin_profiles')
      .select('id, email, full_name, role')
      .eq('id', user.id)
      .maybeSingle();

    if (error || !profile) {
      return null;
    }

    return {
      id: profile.id,
      email: profile.email,
      fullName: profile.full_name,
      role: profile.role,
      isDemo: false,
    };
  },

  async signIn(email: string, password: string): Promise<{ user: AdminUser | null; error: string | null }> {
    if (!isSupabaseConfigured || !supabase) {
      return { user: null, error: 'Supabase is not configured. Use Demo Admin access below.' };
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user) {
      return { user: null, error: error?.message || 'Invalid credentials' };
    }

    const { error: rpcError } = await supabase.rpc('bootstrap_first_admin', {
      p_full_name: data.user.email?.split('@')[0] || 'Site Owner',
    });

    const { data: profile, error: profileError } = await supabase
      .from('admin_profiles')
      .select('id, email, full_name, role')
      .eq('id', data.user.id)
      .maybeSingle();

    if (profileError) {
      await supabase.auth.signOut();
      return { user: null, error: `Admin lookup failed: ${profileError.message}` };
    }

    if (!profile) {
      await supabase.auth.signOut();
      return {
        user: null,
        error: rpcError
          ? `Setup incomplete (${rpcError.message}). Ensure 002_rls_policies_and_rpc.sql was executed.`
          : 'This account is authenticated, but not authorized in admin_profiles.',
      };
    }

    return {
      user: {
        id: profile.id,
        email: profile.email,
        fullName: profile.full_name,
        role: profile.role,
        isDemo: false,
      },
      error: null,
    };
  },

  async signUpFirstAdmin(
    email: string,
    password: string,
    fullName: string
  ): Promise<{ user: AdminUser | null; needsConfirmation?: boolean; error: string | null }> {
    if (!isSupabaseConfigured || !supabase) {
      return { user: null, error: 'Supabase is not configured.' };
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim() || 'Site Owner' },
      },
    });

    if (error) {
      return { user: null, error: error.message };
    }

    if (!data.session) {
      return {
        user: null,
        needsConfirmation: true,
        error: null,
      };
    }

    const { error: rpcError } = await supabase.rpc('bootstrap_first_admin', {
      p_full_name: fullName.trim() || 'Site Owner',
    });

    const { data: profile, error: profileError } = await supabase
      .from('admin_profiles')
      .select('id, email, full_name, role')
      .eq('id', data.session.user.id)
      .maybeSingle();

    if (profileError) {
      return { user: null, error: `Admin profile error: ${profileError.message}` };
    }

    if (!profile) {
      return {
        user: null,
        error: rpcError
          ? `Setup incomplete (${rpcError.message}). Ensure 002_rls_policies_and_rpc.sql was executed.`
          : 'An admin already exists. Ask the site owner to add your user to admin_profiles.',
      };
    }

    return {
      user: {
        id: profile.id,
        email: profile.email,
        fullName: profile.full_name,
        role: profile.role,
        isDemo: false,
      },
      error: null,
    };
  },

  enterDemoMode(): AdminUser {
    const demoUser: AdminUser = {
      id: 'demo-admin',
      email: 'demo@birthday-studio.local',
      fullName: 'Studio Owner (Demo)',
      role: 'super_admin',
      isDemo: true,
    };
    sessionStorage.setItem(DEMO_ADMIN_KEY, JSON.stringify(demoUser));
    return demoUser;
  },

  async signOut(): Promise<void> {
    sessionStorage.removeItem(DEMO_ADMIN_KEY);
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
  },
};

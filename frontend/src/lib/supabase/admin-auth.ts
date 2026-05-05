import { supabase, isSupabaseConfigured } from './client';

export const VALID_ADMIN_ROLES = [
  'super_admin',
  'admin',
  'editor',
  'author',
  'seo_manager',
  'moderator',
] as const;

export type AdminRole = (typeof VALID_ADMIN_ROLES)[number];

export interface AdminProfile {
  id: string;
  email: string;
  role: AdminRole;
  displayName: string;
  username: string | null;
  isActive: boolean;
}

/**
 * Sign in with email/password via Supabase Auth.
 * After auth, validates against the `users` table (active + valid role).
 */
export async function adminSignIn(
  email: string,
  password: string
): Promise<{ user: AdminProfile; error: null } | { user: null; error: string }> {
  if (!isSupabaseConfigured) {
    return { user: null, error: 'Supabase belum dikonfigurasi. Hubungi administrator.' };
  }

  // 1. Supabase Auth sign-in
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError || !authData.user) {
    // Map common Supabase error messages to Bahasa Indonesia
    const msg =
      authError?.message === 'Invalid login credentials'
        ? 'Email atau password salah.'
        : (authError?.message ?? 'Login gagal. Silakan coba lagi.');
    return { user: null, error: msg };
  }

  // 2. Fetch profile from `users` table
  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('id, email, role, display_name, username, is_active')
    .eq('email', authData.user.email!)
    .single();

  if (profileError || !profile) {
    await supabase.auth.signOut();
    return {
      user: null,
      error: 'Akun tidak ditemukan dalam sistem. Hubungi administrator.',
    };
  }

  // 3. Check is_active
  if (!profile.is_active) {
    await supabase.auth.signOut();
    return { user: null, error: 'Akun Anda dinonaktifkan. Hubungi administrator.' };
  }

  // 4. Check role
  if (!VALID_ADMIN_ROLES.includes(profile.role as AdminRole)) {
    await supabase.auth.signOut();
    return { user: null, error: 'Anda tidak memiliki akses ke workspace admin.' };
  }

  return {
    user: {
      id: profile.id,
      email: profile.email,
      role: profile.role as AdminRole,
      displayName: profile.display_name,
      username: profile.username,
      isActive: profile.is_active,
    },
    error: null,
  };
}

/**
 * Get current admin session + validate profile from `users` table.
 * Returns null if no session or if user is no longer valid.
 */
export async function getAdminSession(): Promise<AdminProfile | null> {
  if (!isSupabaseConfigured) return null;

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.user) return null;

  const { data: profile, error } = await supabase
    .from('users')
    .select('id, email, role, display_name, username, is_active')
    .eq('email', session.user.email!)
    .single();

  if (error || !profile) return null;
  if (!profile.is_active) return null;
  if (!VALID_ADMIN_ROLES.includes(profile.role as AdminRole)) return null;

  return {
    id: profile.id,
    email: profile.email,
    role: profile.role as AdminRole,
    displayName: profile.display_name,
    username: profile.username,
    isActive: profile.is_active,
  };
}

/**
 * Sign out from Supabase Auth.
 */
export async function adminSignOut(): Promise<void> {
  if (!isSupabaseConfigured) return;
  await supabase.auth.signOut();
}

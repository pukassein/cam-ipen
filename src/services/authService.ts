import { isSupabaseConfigured, supabase } from '../lib/supabase';

export interface SignUpInput {
  email: string;
  password: string;
  full_name: string;
  phone?: string;
  institution: string;
  department?: string;
  academic_category: string;
  supervisor_name?: string;
}

function client() {
  if (!supabase) throw new Error('Supabase não está configurado neste ambiente.');
  return supabase;
}

async function getOrCreateProfile(userId: string) {
  const { data: profile, error } = await client()
    .from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw new Error(error.message);
  if (profile) return profile;

  const { data: repairedProfiles, error: repairError } = await client().rpc('ensure_my_profile');
  if (repairError) {
    throw new Error(
      `A autenticação funcionou, mas o perfil não pôde ser carregado: ${repairError.message}. ` +
      'Execute novamente o arquivo supabase/schema.sql no SQL Editor.'
    );
  }
  const repairedProfile = repairedProfiles?.[0];
  if (!repairedProfile) throw new Error('A conta existe, mas não foi possível criar o perfil associado.');
  return repairedProfile;
}

export const authService = {
  isConfigured: isSupabaseConfigured,

  async signUp(input: SignUpInput) {
    const { data, error } = await client().auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        emailRedirectTo: `${window.location.origin}/login?confirmed=1`,
        data: {
          full_name: input.full_name,
          phone: input.phone || null,
          institution: input.institution,
          department: input.department || null,
          academic_category: input.academic_category,
          supervisor_name: input.supervisor_name || null,
        },
      },
    });
    if (error) throw error;
    return data;
  },

  async signIn(email: string, password: string) {
    const { data, error } = await client().auth.signInWithPassword({ email, password });
    if (error) throw error;
    const profile = await getOrCreateProfile(data.user.id);
    return { ...data, profile };
  },

  getOrCreateProfile,

  async resetPassword(email: string) {
    const { error } = await client().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/redefinir-senha`,
    });
    if (error) throw error;
  },

  async updatePassword(password: string) {
    const { error } = await client().auth.updateUser({ password });
    if (error) throw error;
  },
};
